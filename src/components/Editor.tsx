import { useState, type DragEvent } from 'react'
import { renderParts } from '../lib/render'
import { SCENARIOS } from '../lib/sample'
import { segmentCopy } from '../lib/i18n'
import { useLang } from '../lib/lang-context'
import { DEFS_BY_KIND, GROUPS, GROUP_KEYS, SEGMENT_DEFS, isLineBreak } from '../lib/segments'
import type { Config, Segment, SegmentKind } from '../lib/types'
import { Button, Panel, cx } from './ui'

export function Palette({
  cfg,
  onAdd,
}: {
  cfg: Config
  onAdd: (kind: SegmentKind) => void
}) {
  const { lang, t } = useLang()
  const [query, setQuery] = useState('')
  const counts = cfg.segments.reduce<Record<string, number>>((acc, s) => {
    acc[s.kind] = (acc[s.kind] ?? 0) + 1
    return acc
  }, {})

  // Search both languages' copy so a Korean query still finds English labels.
  const q = query.trim().toLowerCase()
  const copyOf = (d: (typeof SEGMENT_DEFS)[number]) => segmentCopy(lang, d.kind, d)
  const matches = SEGMENT_DEFS.filter((d) => {
    if (!q) return true
    const local = copyOf(d)
    return [d.label, d.desc, local.label, local.desc].some((s) =>
      s.toLowerCase().includes(q),
    )
  })

  return (
    <Panel title={t('palette.title')} subtitle={t('palette.subtitle')}>
      <div className="px-3 pt-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('palette.search')}
          className="w-full h-8 rounded-lg bg-ink-950 border border-ink-700 px-2.5 text-sm text-ink-50 outline-none focus:border-brand"
        />
      </div>
      <div className="overflow-y-auto p-3 flex flex-col gap-4 min-h-0">
        {GROUPS.map((group) => {
          const defs = matches.filter((d) => d.group === group)
          if (!defs.length) return null
          return (
            <div key={group}>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-600 mb-1.5">
                {t(GROUP_KEYS[group])}
              </h3>
              <div className="flex flex-col gap-1">
                {defs.map((d) => (
                  <button
                    key={d.kind}
                    type="button"
                    onClick={() => onAdd(d.kind)}
                    title={copyOf(d).desc}
                    className="group flex items-start gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-ink-850 transition-colors"
                  >
                    {d.isBreak ? (
                      <span className="mt-1 shrink-0 text-ink-500 text-sm leading-none">↵</span>
                    ) : (
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ background: d.fg }}
                      />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="text-sm text-ink-200 group-hover:text-ink-50">
                          {copyOf(d).label}
                        </span>
                        {counts[d.kind] ? (
                          <span className="rounded bg-ink-800 px-1 text-[10px] text-ink-400">
                            {counts[d.kind]}
                          </span>
                        ) : null}
                        {d.optionalField && (
                          <span
                            className="text-[10px] text-ink-600"
                            title={t('palette.optionalTitle')}
                          >
                            {t('palette.optional')}
                          </span>
                        )}
                      </span>
                      <span className="block text-[11px] leading-snug text-ink-600">
                        {copyOf(d).desc}
                      </span>
                    </span>
                    <span className="text-ink-600 opacity-0 group-hover:opacity-100 text-sm">+</span>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
        {!matches.length && (
          <p className="text-sm text-ink-600 px-2">{t('palette.noMatch', { query })}</p>
        )}
      </div>
    </Panel>
  )
}

export function SegmentList({
  cfg,
  scenarioId,
  selectedId,
  onSelect,
  onChange,
}: {
  cfg: Config
  scenarioId: string
  selectedId: string | null
  onSelect: (id: string | null) => void
  onChange: (segments: Segment[]) => void
}) {
  const { lang, t } = useLang()
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [overIndex, setOverIndex] = useState<number | null>(null)

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0]
  const visible = new Set(renderParts(cfg, scenario.data, scenario.env).map((p) => p.id))

  const breakCount = cfg.segments.filter((s) => isLineBreak(s.kind)).length
  const lineCount = breakCount + 1
  const contentCount = cfg.segments.length - breakCount

  const move = (from: number, to: number) => {
    if (to < 0 || to >= cfg.segments.length || from === to) return
    const next = [...cfg.segments]
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    onChange(next)
  }

  const remove = (id: string) => {
    onChange(cfg.segments.filter((s) => s.id !== id))
    if (selectedId === id) onSelect(null)
  }

  const duplicate = (index: number) => {
    const next = [...cfg.segments]
    next.splice(index + 1, 0, { ...next[index], id: `${next[index].id}-${Date.now()}` })
    onChange(next)
  }

  const dragHandlers = (i: number) => ({
    draggable: true,
    onDragStart: () => setDragIndex(i),
    onDragEnd: () => {
      setDragIndex(null)
      setOverIndex(null)
    },
    onDragOver: (e: DragEvent) => {
      e.preventDefault()
      setOverIndex(i)
    },
    onDrop: (e: DragEvent) => {
      e.preventDefault()
      if (dragIndex !== null) move(dragIndex, i)
      setDragIndex(null)
      setOverIndex(null)
    },
  })

  const rowState = (i: number, id: string) =>
    cx(
      selectedId === id ? 'border-brand/60 bg-ink-850' : 'border-transparent hover:bg-ink-850',
      overIndex === i && dragIndex !== null && dragIndex !== i && 'border-t-brand',
      dragIndex === i && 'opacity-40',
    )

  let lineNo = 1

  return (
    <Panel
      title={t('order.title')}
      subtitle={[
        contentCount === 1 ? t('order.segment') : t('order.segments', { count: contentCount }),
        ...(lineCount > 1 ? [t('order.lines', { count: lineCount })] : []),
        t('order.dragToReorder'),
      ].join(' · ')}
      right={
        cfg.segments.length > 0 ? (
          <Button size="sm" onClick={() => onChange([])}>
            {t('order.clear')}
          </Button>
        ) : undefined
      }
    >
      <div className="overflow-y-auto p-2 flex flex-col gap-1 min-h-0">
        {cfg.segments.length === 0 && (
          <p className="px-2 py-6 text-center text-sm text-ink-600">
            {t('order.empty')}
          </p>
        )}
        {cfg.segments.map((s, i) => {
          if (isLineBreak(s.kind)) {
            const row = (
              <div
                key={s.id}
                {...dragHandlers(i)}
                onClick={() => onSelect(s.id)}
                className={cx(
                  'group my-0.5 flex items-center gap-2 rounded-lg border border-dashed px-2 py-1 cursor-grab active:cursor-grabbing transition-colors',
                  selectedId === s.id ? 'border-brand/60 bg-ink-850' : 'border-ink-700',
                  rowState(i, s.id),
                )}
              >
                <span className="text-ink-700 text-xs select-none">⠿</span>
                <span className="flex-1 text-center text-[10px] font-medium uppercase tracking-wider text-ink-600">
                  {t('order.newLine', { n: lineNo + 1 })}
                </span>
                <span className="flex items-center opacity-0 group-hover:opacity-100">
                  <Button size="sm" title={t('order.moveUp')} onClick={() => move(i, i - 1)}>
                    ↑
                  </Button>
                  <Button size="sm" title={t('order.moveDown')} onClick={() => move(i, i + 1)}>
                    ↓
                  </Button>
                  <Button size="sm" title={t('order.remove')} onClick={() => remove(s.id)}>
                    ✕
                  </Button>
                </span>
              </div>
            )
            lineNo += 1
            return row
          }

          const def = DEFS_BY_KIND[s.kind]
          const hidden = !visible.has(s.id)
          return (
            <div
              key={s.id}
              {...dragHandlers(i)}
              onClick={() => onSelect(s.id)}
              className={cx(
                'group flex items-center gap-2 rounded-lg border px-2 py-1.5 cursor-grab active:cursor-grabbing transition-colors',
                rowState(i, s.id),
              )}
            >
              <span className="text-ink-700 text-xs select-none">⠿</span>
              {lineCount > 1 && (
                <span
                  title={t('order.lineTitle', { n: lineNo })}
                  className="grid h-4 w-4 shrink-0 place-items-center rounded bg-ink-800 text-[9px] font-medium text-ink-500"
                >
                  {lineNo}
                </span>
              )}
              <span
                className="h-4 w-1 shrink-0 rounded-full"
                style={{ background: cfg.separator === 'powerline' ? s.bg : s.fg }}
              />
              <span className="min-w-0 flex-1">
                <span
                  className={cx(
                    'block text-sm truncate',
                    hidden ? 'text-ink-600 line-through' : 'text-ink-200',
                  )}
                >
                  {s.icon ? `${s.icon} ` : ''}
                  {segmentCopy(lang, s.kind, def).label}
                </span>
                {hidden && (
                  <span className="block text-[10px] text-ink-600">
                    {t('order.hidden')}
                  </span>
                )}
              </span>
              <span className="flex items-center opacity-0 group-hover:opacity-100">
                <Button size="sm" title={t('order.moveUp')} onClick={() => move(i, i - 1)}>
                  ↑
                </Button>
                <Button size="sm" title={t('order.moveDown')} onClick={() => move(i, i + 1)}>
                  ↓
                </Button>
                <Button size="sm" title={t('order.duplicate')} onClick={() => duplicate(i)}>
                  ⧉
                </Button>
                <Button size="sm" title={t('order.remove')} onClick={() => remove(s.id)}>
                  ✕
                </Button>
              </span>
            </div>
          )
        })}
      </div>
    </Panel>
  )
}

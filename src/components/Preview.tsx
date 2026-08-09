import { Fragment } from 'react'
import { POWERLINE_GLYPH, renderLines, type RenderedPart, separatorText } from '../lib/render'
import { SCENARIOS } from '../lib/sample'
import { useLang } from '../lib/lang-context'
import type { Config } from '../lib/types'
import { cx } from './ui'

function Row({
  cfg,
  parts,
  selectedId,
  onSelect,
}: {
  cfg: Config
  parts: RenderedPart[]
  selectedId?: string | null
  onSelect?: (id: string) => void
}) {
  const ring = (id: string) =>
    selectedId === id ? 'outline outline-2 outline-offset-1 outline-brand/70 rounded-[3px]' : ''

  if (cfg.separator === 'powerline') {
    return (
      <div className="whitespace-pre">
        {parts.map((p, i) => (
          <Fragment key={p.id}>
            {i > 0 && (
              <span style={{ color: parts[i - 1].bg, background: p.bg }}>{POWERLINE_GLYPH}</span>
            )}
            <span
              onClick={() => onSelect?.(p.id)}
              className={cx(onSelect && 'cursor-pointer', ring(p.id))}
              style={{ color: p.fg, background: p.bg, fontWeight: cfg.bold ? 700 : 400 }}
            >{` ${p.text} `}</span>
          </Fragment>
        ))}
        <span style={{ color: parts[parts.length - 1].bg }}>{POWERLINE_GLYPH}</span>
      </div>
    )
  }

  const sep = separatorText(cfg)
  return (
    <div className="whitespace-pre">
      {parts.map((p, i) => (
        <Fragment key={p.id}>
          {i > 0 && <span style={{ color: cfg.separatorColor }}>{sep}</span>}
          <span
            onClick={() => onSelect?.(p.id)}
            className={cx(onSelect && 'cursor-pointer', ring(p.id))}
            style={{ color: p.fg, fontWeight: cfg.bold ? 700 : 400 }}
          >
            {p.text}
          </span>
        </Fragment>
      ))}
    </div>
  )
}

export function StatusLine({
  cfg,
  scenarioId,
  onSelect,
  selectedId,
}: {
  cfg: Config
  scenarioId: string
  onSelect?: (id: string) => void
  selectedId?: string | null
}) {
  const { t } = useLang()
  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0]
  const lines = renderLines(cfg, scenario.data, scenario.env).filter((parts) => parts.length > 0)

  if (lines.length === 0)
    return <span className="text-ink-600 italic">{t('preview.empty')}</span>

  return (
    <div className="flex flex-col gap-1">
      {lines.map((parts, li) => (
        <Row key={li} cfg={cfg} parts={parts} selectedId={selectedId} onSelect={onSelect} />
      ))}
    </div>
  )
}

export function Preview({
  cfg,
  scenarioId,
  setScenarioId,
  selectedId,
  onSelect,
  pinned,
  onTogglePin,
}: {
  cfg: Config
  scenarioId: string
  setScenarioId: (id: string) => void
  selectedId: string | null
  onSelect: (id: string) => void
  pinned: boolean
  onTogglePin: () => void
}) {
  const { t } = useLang()
  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0]

  return (
    <div className="rounded-xl border border-ink-800 bg-ink-900 overflow-hidden">
      <div className="flex flex-wrap items-center gap-1 px-3 py-2 border-b border-ink-800">
        <div className="flex gap-1.5 mr-3">
          <i className="h-3 w-3 rounded-full bg-[#ff5f57]" />
          <i className="h-3 w-3 rounded-full bg-[#febc2e]" />
          <i className="h-3 w-3 rounded-full bg-[#28c840]" />
        </div>
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            title={t(s.hintKey)}
            onClick={() => setScenarioId(s.id)}
            className={cx(
              'h-7 rounded-md px-2.5 text-xs font-medium transition-colors',
              s.id === scenarioId
                ? 'bg-ink-800 text-ink-50'
                : 'text-ink-400 hover:text-ink-200 hover:bg-ink-850',
            )}
          >
            {t(s.labelKey)}
          </button>
        ))}

        <button
          type="button"
          onClick={onTogglePin}
          title={t('preview.pinHint')}
          aria-pressed={pinned}
          className={cx(
            'ml-auto inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors',
            pinned
              ? 'bg-ink-800 text-ink-50'
              : 'text-ink-400 hover:text-ink-200 hover:bg-ink-850',
          )}
        >
          <span aria-hidden>{pinned ? '📌' : '📍'}</span>
          {pinned ? t('preview.unpin') : t('preview.pin')}
        </button>
      </div>

      <div
        className="px-4 py-5 font-mono text-[13px] leading-relaxed overflow-x-auto"
        style={{ background: cfg.terminalBg }}
      >
        <div className="text-ink-600">
          <span className="text-[#98c379]">❯</span> claude
        </div>
        <div className="mt-3 mb-1" style={{ paddingLeft: `${cfg.padding}ch` }}>
          <StatusLine
            cfg={cfg}
            scenarioId={scenarioId}
            selectedId={selectedId}
            onSelect={onSelect}
          />
        </div>
        <div className="mt-2 text-ink-600">
          <span className="text-ink-700">│</span> <span className="text-ink-600">&gt; </span>
          <span className="inline-block w-[7px] h-[15px] align-middle bg-ink-400 animate-pulse" />
        </div>
      </div>

      <p className="px-4 py-2 text-[11px] text-ink-600 border-t border-ink-800">
        {t(scenario.hintKey)}
        {cfg.separator === 'powerline' && ` · ${t('preview.nerdFont')}`}
      </p>
    </div>
  )
}

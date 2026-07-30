import { segmentCopy } from '../lib/i18n'
import { useLang } from '../lib/lang-context'
import { BAR_STYLES, DEFS_BY_KIND, contextText, progressBar } from '../lib/segments'
import type {
  BarStyle,
  Config,
  PathStyle,
  RateShow,
  Segment,
  SegmentOptions,
  SeparatorStyle,
  JsonParser,
  TimeStyle,
} from '../lib/types'
import { Button, ColorInput, Field, Panel, Select, TextInput, Toggle, cx } from './ui'

const SWATCHES = [
  '#d97757', '#e06c75', '#e5c07b', '#98c379',
  '#56b6c2', '#61afef', '#c678dd', '#f0a184',
  '#eef1f6', '#c3c9d4', '#7c8494', '#414857',
]

// Deliberately no Nerd Font glyphs: they render as empty boxes unless the
// viewer has a patched font, which made most of the old picker unusable.
// These 29 are plain Unicode and emoji that any terminal font covers. With
// the "no icon" button they fill two rows of 15.
const ICONS = [
  '✳', '🤖', '📁', '🌿', '💰', '⏱', '🧠', '📝', '🔀', '⚡', '🔥', '🚀', '🐳', '📦',
  '🔒', '🌐', '💡', '⏳', '🎯', '🧪', '🔔', '⚠', '✓', '✗', '★', '◆', '●', '▸', '❯',
]

function SwatchRow({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1 mt-1.5">
      {SWATCHES.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onChange(c)}
          title={c}
          className={cx(
            'h-5 w-5 rounded transition-transform hover:scale-110',
            value.toLowerCase() === c && 'ring-2 ring-offset-2 ring-offset-ink-900 ring-ink-50',
          )}
          style={{ background: c }}
        />
      ))}
    </div>
  )
}

function BarStylePicker({
  value,
  width,
  onChange,
}: {
  value: BarStyle | undefined
  width: number
  onChange: (v: BarStyle) => void
}) {
  const { t } = useLang()
  const sample = Math.min(width, 8)
  return (
    <Field label={t('inspect.barStyle')} hint={t('inspect.barStyleHint')}>
      <div className="flex flex-col gap-1">
        {BAR_STYLES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onChange(s.id)}
            className={cx(
              'flex items-center gap-2.5 rounded-lg border px-2.5 h-8 transition-colors',
              (value ?? 'shaded') === s.id
                ? 'border-brand bg-ink-850 text-ink-50'
                : 'border-ink-700 text-ink-400 hover:text-ink-50 hover:border-ink-600',
            )}
          >
            <span className="font-mono text-[13px] leading-none tracking-tight">
              {progressBar(38, sample, s.id)}
            </span>
            <span className="text-xs">{s.label}</span>
          </button>
        ))}
      </div>
    </Field>
  )
}

function ContextOptions({
  options,
  setOpt,
}: {
  options: SegmentOptions
  setOpt: (patch: Partial<SegmentOptions>) => void
}) {
  const { t } = useLang()
  const preview = contextText(42, 84_500, 200_000, options)

  return (
    <>
      <Field
        label={t('inspect.show')}
        hint={preview ? t('inspect.rendersAs', { value: preview }) : t('inspect.pickOne')}
      >
        <div className="flex flex-col gap-2.5">
          <Toggle
            label={t('inspect.usageBar')}
            checked={options.showBar === true}
            onChange={(showBar) => setOpt({ showBar })}
          />
          <Toggle
            label={t('inspect.percentage')}
            checked={options.showPct === true}
            onChange={(showPct) => setOpt({ showPct })}
          />
          <Toggle
            label={t('inspect.tokenCounts')}
            hint={t('inspect.tokenCountsHint')}
            checked={options.showTokens === true}
            onChange={(showTokens) => setOpt({ showTokens })}
          />
        </div>
      </Field>

      {options.showBar && (
        <>
          <Field label={t('inspect.barWidth', { n: options.width ?? 10 })}>
            <input
              type="range"
              min={4}
              max={24}
              value={options.width ?? 10}
              onChange={(e) => setOpt({ width: Number(e.target.value) })}
              className="w-full accent-[#d97757]"
            />
          </Field>
          <BarStylePicker
            value={options.barStyle}
            width={options.width ?? 10}
            onChange={(barStyle) => setOpt({ barStyle })}
          />
        </>
      )}
    </>
  )
}

function RateLimitOptions({
  label,
  options,
  setOpt,
}: {
  label: string
  options: SegmentOptions
  setOpt: (patch: Partial<SegmentOptions>) => void
}) {
  const { t } = useLang()
  const show = options.rateShow ?? 'both'
  const clock = options.timeStyle === 'clock'
  const reset = clock ? 'resets 18:30' : '2h 14m left'
  const bar = options.showBar
    ? `${progressBar(24, options.width ?? 10, options.barStyle)} `
    : ''

  return (
    <>
      <Field label={t('inspect.show')}>
        <Select<RateShow>
          value={show}
          onChange={(rateShow) => setOpt({ rateShow })}
          options={[
            {
              value: 'both',
              label: t('inspect.rate.both', { value: `${label} ${bar}24% (${reset})` }),
            },
            {
              value: 'percent',
              label: t('inspect.rate.percent', { value: `${label} ${bar}24%` }),
            },
            {
              value: 'reset',
              label: t('inspect.rate.reset', {
                value: `${label} ${bar}${clock ? 'at 18:30' : 'in 2h 14m'}`,
              }),
            },
          ]}
        />
      </Field>

      <Toggle
        label={t('inspect.usageBar')}
        hint={t('inspect.rateBarHint')}
        checked={options.showBar === true}
        onChange={(showBar) => setOpt({ showBar })}
      />

      {options.showBar && (
        <>
          <Field label={`Bar width — ${options.width ?? 10} characters`}>
            <input
              type="range"
              min={4}
              max={24}
              value={options.width ?? 10}
              onChange={(e) => setOpt({ width: Number(e.target.value) })}
              className="w-full accent-[#d97757]"
            />
          </Field>
          <BarStylePicker
            value={options.barStyle}
            width={options.width ?? 10}
            onChange={(barStyle) => setOpt({ barStyle })}
          />
        </>
      )}

      {show !== 'percent' && (
        <Field
          label={t('inspect.resetDisplay')}
          hint={t('inspect.resetDisplayHint')}
        >
          <Select<TimeStyle>
            value={options.timeStyle ?? 'countdown'}
            onChange={(timeStyle) => setOpt({ timeStyle })}
            options={[
              { value: 'countdown', label: t('inspect.reset.countdown') },
              { value: 'clock', label: t('inspect.reset.clock') },
            ]}
          />
        </Field>
      )}

    </>
  )
}

export function Inspector({
  cfg,
  segment,
  onSegmentChange,
  onConfigChange,
}: {
  cfg: Config
  segment: Segment | null
  onSegmentChange: (s: Segment) => void
  onConfigChange: (c: Partial<Config>) => void
}) {
  const { t } = useLang()
  return (
    <div className="flex flex-col gap-4 min-h-0">
      {segment ? (
        <SegmentInspector cfg={cfg} segment={segment} onChange={onSegmentChange} />
      ) : (
        <Panel title={t('inspect.title')} subtitle={t('inspect.subtitle')}>
          <p className="px-4 py-6 text-sm text-ink-600">{t('inspect.placeholder')}</p>
        </Panel>
      )}
      <GlobalInspector cfg={cfg} onChange={onConfigChange} />
    </div>
  )
}

function SegmentInspector({
  cfg,
  segment,
  onChange,
}: {
  cfg: Config
  segment: Segment
  onChange: (s: Segment) => void
}) {
  const { lang, t } = useLang()
  const def = DEFS_BY_KIND[segment.kind]
  const copy = segmentCopy(lang, segment.kind, def)
  const set = (patch: Partial<Segment>) => onChange({ ...segment, ...patch })
  const setOpt = (patch: Partial<Segment['options']>) =>
    onChange({ ...segment, options: { ...segment.options, ...patch } })
  const powerline = cfg.separator === 'powerline'

  if (def.isBreak) {
    return (
      <Panel title={copy.label} subtitle={copy.desc}>
        <p className="px-4 py-4 text-sm text-ink-400">{t('inspect.lineBreakBody')}</p>
      </Panel>
    )
  }

  return (
    <Panel title={copy.label} subtitle={copy.desc}>
      <div className="p-4 flex flex-col gap-4">
        <Field
          label={t('inspect.icon')}
          hint={t('inspect.iconHint')}
        >
          <TextInput value={segment.icon} onChange={(icon) => set({ icon })} mono />
          {/* 15 per row, so the 29 icons plus "no icon" fill exactly two rows. */}
          <div className="grid grid-cols-[repeat(15,minmax(0,1fr))] gap-0.5 mt-1.5">
            {['', ...ICONS].map((ic) => (
              <button
                key={ic || 'none'}
                type="button"
                title={ic ? undefined : t('inspect.noIcon')}
                onClick={() => set({ icon: ic })}
                className={cx(
                  'grid aspect-square place-items-center rounded font-mono text-[13px] leading-none border transition-colors',
                  segment.icon === ic
                    ? 'border-brand text-ink-50'
                    : 'border-ink-700 text-ink-400 hover:text-ink-50 hover:border-ink-600',
                )}
              >
                {ic || '∅'}
              </button>
            ))}
          </div>
        </Field>

        <Field
          label={t('inspect.suffix')}
          hint={t('inspect.suffixHint')}
        >
          <TextInput
            value={segment.suffix}
            onChange={(suffix) => set({ suffix })}
            placeholder={t('inspect.suffixPlaceholder')}
            mono
          />
        </Field>

        <div>
          <ColorInput
            label={powerline ? t('inspect.textColour') : t('inspect.colour')}
            value={segment.fg}
            onChange={(fg) => set({ fg })}
          />
          <SwatchRow value={segment.fg} onChange={(fg) => set({ fg })} />
        </div>

        {powerline && (
          <div>
            <ColorInput
              label={t('inspect.blockColour')}
              value={segment.bg}
              onChange={(bg) => set({ bg })}
            />
            <SwatchRow value={segment.bg} onChange={(bg) => set({ bg })} />
          </div>
        )}

        {def.opts?.includes('pathStyle') && (
          <Field label={t('inspect.pathStyle')}>
            <Select<PathStyle>
              value={segment.options.pathStyle ?? 'basename'}
              onChange={(pathStyle) => setOpt({ pathStyle })}
              options={[
                { value: 'basename', label: t('inspect.pathStyle.basename') },
                { value: 'short', label: t('inspect.pathStyle.short') },
                { value: 'tilde', label: t('inspect.pathStyle.tilde') },
                { value: 'full', label: t('inspect.pathStyle.full') },
              ]}
            />
          </Field>
        )}

        {def.opts?.includes('context') && (
          <ContextOptions options={segment.options} setOpt={setOpt} />
        )}

        {def.opts?.includes('rateLimit') && (
          <RateLimitOptions
            label={segment.kind === 'rate_limit_7d' ? '7d' : '5h'}
            options={segment.options}
            setOpt={setOpt}
          />
        )}

        {def.opts?.includes('decimals') && (
          <Field label={t('inspect.decimals')}>
            <Select
              value={String(segment.options.decimals ?? 2)}
              onChange={(v) => setOpt({ decimals: Number(v) })}
              options={[
                { value: '0', label: '$1' },
                { value: '2', label: '$1.27' },
                { value: '3', label: '$1.273' },
                { value: '4', label: '$1.2734' },
              ]}
            />
          </Field>
        )}

        {def.opts?.includes('width') && (
          <Field label={t('inspect.barWidth', { n: segment.options.width ?? 10 })}>
            <input
              type="range"
              min={4}
              max={24}
              value={segment.options.width ?? 10}
              onChange={(e) => setOpt({ width: Number(e.target.value) })}
              className="w-full accent-[#d97757]"
            />
          </Field>
        )}

        {def.opts?.includes('barStyle') && (
          <BarStylePicker
            value={segment.options.barStyle}
            width={segment.options.width ?? 10}
            onChange={(barStyle) => setOpt({ barStyle })}
          />
        )}

        {def.opts?.includes('value') && (
          <Field
            label={
              segment.kind === 'clock'
                ? t('inspect.dateFormat')
                : segment.kind === 'command'
                  ? t('inspect.command')
                  : t('inspect.text')
            }
            hint={
              segment.kind === 'command'
                ? t('inspect.commandHint')
                : segment.kind === 'clock'
                  ? t('inspect.dateFormatHint')
                  : undefined
            }
          >
            <TextInput
              value={segment.options.value ?? ''}
              onChange={(value) => setOpt({ value })}
              mono
            />
          </Field>
        )}

        <Toggle
          label={t('inspect.hideWhenEmpty')}
          hint={t('inspect.hideWhenEmptyHint')}
          checked={segment.options.hideWhenEmpty !== false}
          onChange={(v) => setOpt({ hideWhenEmpty: v })}
        />
      </div>
    </Panel>
  )
}

function GlobalInspector({
  cfg,
  onChange,
}: {
  cfg: Config
  onChange: (c: Partial<Config>) => void
}) {
  const { t } = useLang()
  return (
    <Panel title={t('style.title')} subtitle={t('style.subtitle')}>
      <div className="p-4 flex flex-col gap-4">
        <Field label={t('style.separator')}>
          <div className="grid grid-cols-4 gap-1">
            {(
              [
                ['powerline', t('style.sep.powerline')],
                ['plain', t('style.sep.plain')],
                ['space', t('style.sep.space')],
                ['custom', t('style.sep.custom')],
              ] as [SeparatorStyle, string][]
            ).map(([v, label]) => (
              <Button
                key={v}
                size="sm"
                variant={cfg.separator === v ? 'solid' : 'outline'}
                onClick={() => onChange({ separator: v })}
              >
                {label}
              </Button>
            ))}
          </div>
        </Field>

        {cfg.separator === 'custom' && (
          <Field label={t('style.customSeparator')}>
            <TextInput
              value={cfg.customSeparator}
              onChange={(customSeparator) => onChange({ customSeparator })}
              mono
            />
          </Field>
        )}

        {cfg.separator !== 'powerline' && (
          <ColorInput
            label={t('style.separatorColour')}
            value={cfg.separatorColor}
            onChange={(separatorColor) => onChange({ separatorColor })}
          />
        )}

        <Toggle
          label={t('style.bold')}
          checked={cfg.bold}
          onChange={(bold) => onChange({ bold })}
        />

        <Field label={t('style.padding', { n: cfg.padding })} hint={t('style.paddingHint')}>
          <input
            type="range"
            min={0}
            max={8}
            value={cfg.padding}
            onChange={(e) => onChange({ padding: Number(e.target.value) })}
            className="w-full accent-[#d97757]"
          />
        </Field>

        <Field
          label={t('style.refresh')}
          hint={t('style.refreshHint')}
        >
          <Select
            value={String(cfg.refreshInterval ?? 0)}
            onChange={(v) => onChange({ refreshInterval: Number(v) || null })}
            options={[
              { value: '0', label: t('style.refresh.off') },
              { value: '1', label: t('style.refresh.1') },
              { value: '5', label: t('style.refresh.5') },
              { value: '30', label: t('style.refresh.30') },
            ]}
          />
        </Field>

        <Field
          label={t('style.parser')}
          hint={t('style.parserHint')}
        >
          <Select<JsonParser>
            value={cfg.parser}
            onChange={(parser) => onChange({ parser })}
            options={[
              { value: 'auto', label: t('style.parser.auto') },
              { value: 'jq', label: t('style.parser.jq') },
              { value: 'python3', label: t('style.parser.python3') },
            ]}
          />
        </Field>

        <Toggle
          label={t('style.cacheGit')}
          hint={t('style.cacheGitHint')}
          checked={cfg.cacheGit}
          onChange={(cacheGit) => onChange({ cacheGit })}
        />

        <ColorInput
          label={t('style.previewBg')}
          value={cfg.terminalBg}
          onChange={(terminalBg) => onChange({ terminalBg })}
        />
      </div>
    </Panel>
  )
}

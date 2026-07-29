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
  const sample = Math.min(width, 8)
  return (
    <Field label="Bar style" hint="All five render without a Nerd Font. ASCII avoids Unicode entirely.">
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
  const preview = contextText(42, 84_500, 200_000, options)

  return (
    <>
      <Field label="Show" hint={preview ? `Renders as ${preview}` : 'Pick at least one part.'}>
        <div className="flex flex-col gap-2.5">
          <Toggle
            label="Usage bar"
            checked={options.showBar === true}
            onChange={(showBar) => setOpt({ showBar })}
          />
          <Toggle
            label="Percentage"
            checked={options.showPct === true}
            onChange={(showPct) => setOpt({ showPct })}
          />
          <Toggle
            label="Token counts"
            hint="Tokens in context against the window size."
            checked={options.showTokens === true}
            onChange={(showTokens) => setOpt({ showTokens })}
          />
        </div>
      </Field>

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
  const show = options.rateShow ?? 'both'
  const clock = options.timeStyle === 'clock'
  const reset = clock ? 'resets 18:30' : '2h 14m left'
  const bar = options.showBar
    ? `${progressBar(24, options.width ?? 10, options.barStyle)} `
    : ''

  return (
    <>
      <Field label="Show">
        <Select<RateShow>
          value={show}
          onChange={(rateShow) => setOpt({ rateShow })}
          options={[
            { value: 'both', label: `Both — ${label} ${bar}24% (${reset})` },
            { value: 'percent', label: `Used only — ${label} ${bar}24%` },
            {
              value: 'reset',
              label: `Reset only — ${label} ${bar}${clock ? 'at 18:30' : 'in 2h 14m'}`,
            },
          ]}
        />
      </Field>

      <Toggle
        label="Usage bar"
        hint="Drawn ahead of the text. Tracks the used percentage even when only the reset is shown."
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
          label="Reset display"
          hint="A countdown needs a refresh interval below to stay accurate."
        >
          <Select<TimeStyle>
            value={options.timeStyle ?? 'countdown'}
            onChange={(timeStyle) => setOpt({ timeStyle })}
            options={[
              { value: 'countdown', label: 'Time remaining — 2h 14m' },
              { value: 'clock', label: 'Clock time — 18:30' },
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
  return (
    <div className="flex flex-col gap-4 min-h-0">
      {segment ? (
        <SegmentInspector cfg={cfg} segment={segment} onChange={onSegmentChange} />
      ) : (
        <Panel title="Segment" subtitle="Select a segment to style it">
          <p className="px-4 py-6 text-sm text-ink-600">
            Click a segment in the order list — or in the preview — to change its icon, colours and
            formatting.
          </p>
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
  const def = DEFS_BY_KIND[segment.kind]
  const set = (patch: Partial<Segment>) => onChange({ ...segment, ...patch })
  const setOpt = (patch: Partial<Segment['options']>) =>
    onChange({ ...segment, options: { ...segment.options, ...patch } })
  const powerline = cfg.separator === 'powerline'

  if (def.isBreak) {
    return (
      <Panel title={def.label} subtitle={def.desc}>
        <p className="px-4 py-4 text-sm text-ink-400">
          Segments after this point render on the next row, with their own separators and
          powerline chain. Drag it in the order list to move where the line splits.
        </p>
      </Panel>
    )
  }

  return (
    <Panel title={def.label} subtitle={def.desc}>
      <div className="p-4 flex flex-col gap-4">
        <Field
          label="Icon or prefix"
          hint="Rendered before the value, separated by a space. Any text works, not just these."
        >
          <TextInput value={segment.icon} onChange={(icon) => set({ icon })} mono />
          {/* 15 per row, so the 29 icons plus "no icon" fill exactly two rows. */}
          <div className="grid grid-cols-[repeat(15,minmax(0,1fr))] gap-0.5 mt-1.5">
            {['', ...ICONS].map((ic) => (
              <button
                key={ic || 'none'}
                type="button"
                title={ic ? undefined : 'No icon'}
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
          label="Suffix"
          hint="Appended straight after the value, with no space — units, a trailing glyph."
        >
          <TextInput
            value={segment.suffix}
            onChange={(suffix) => set({ suffix })}
            placeholder="e.g. % or  ago"
            mono
          />
        </Field>

        <div>
          <ColorInput
            label={powerline ? 'Text colour' : 'Colour'}
            value={segment.fg}
            onChange={(fg) => set({ fg })}
          />
          <SwatchRow value={segment.fg} onChange={(fg) => set({ fg })} />
        </div>

        {powerline && (
          <div>
            <ColorInput label="Block colour" value={segment.bg} onChange={(bg) => set({ bg })} />
            <SwatchRow value={segment.bg} onChange={(bg) => set({ bg })} />
          </div>
        )}

        {def.opts?.includes('pathStyle') && (
          <Field label="Path style">
            <Select<PathStyle>
              value={segment.options.pathStyle ?? 'basename'}
              onChange={(pathStyle) => setOpt({ pathStyle })}
              options={[
                { value: 'basename', label: 'Folder name — web-app' },
                { value: 'short', label: 'Shortened — ~/w/a/web-app' },
                { value: 'tilde', label: 'Home-relative — ~/work/acme/web-app' },
                { value: 'full', label: 'Full path' },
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
          <Field label="Decimal places">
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
          <Field label={`Bar width — ${segment.options.width ?? 10} characters`}>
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
                ? 'date format'
                : segment.kind === 'command'
                  ? 'Shell command'
                  : 'Text'
            }
            hint={
              segment.kind === 'command'
                ? 'Runs on every status line update — keep it under a few milliseconds.'
                : segment.kind === 'clock'
                  ? 'Passed to date(1). Set a refresh interval below so it keeps ticking.'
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
          label="Hide when empty"
          hint="Drops the segment and its separator when the value is blank."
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
  return (
    <Panel title="Style & output" subtitle="Applies to the whole status line">
      <div className="p-4 flex flex-col gap-4">
        <Field label="Separator">
          <div className="grid grid-cols-4 gap-1">
            {(
              [
                ['powerline', 'Powerline'],
                ['plain', 'Pipe'],
                ['space', 'Spaces'],
                ['custom', 'Custom'],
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
          <Field label="Custom separator">
            <TextInput
              value={cfg.customSeparator}
              onChange={(customSeparator) => onChange({ customSeparator })}
              mono
            />
          </Field>
        )}

        {cfg.separator !== 'powerline' && (
          <ColorInput
            label="Separator colour"
            value={cfg.separatorColor}
            onChange={(separatorColor) => onChange({ separatorColor })}
          />
        )}

        <Toggle
          label="Bold text"
          checked={cfg.bold}
          onChange={(bold) => onChange({ bold })}
        />

        <Field label={`Left padding — ${cfg.padding} characters`} hint="Written to settings.json.">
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
          label="Refresh interval"
          hint="Re-runs the script on a timer. Needed for clocks and background git changes."
        >
          <Select
            value={String(cfg.refreshInterval ?? 0)}
            onChange={(v) => onChange({ refreshInterval: Number(v) || null })}
            options={[
              { value: '0', label: 'Event-driven only' },
              { value: '1', label: 'Every second' },
              { value: '5', label: 'Every 5 seconds' },
              { value: '30', label: 'Every 30 seconds' },
            ]}
          />
        </Field>

        <Field
          label="JSON parser"
          hint="Auto uses jq when installed and falls back to python3."
        >
          <Select<JsonParser>
            value={cfg.parser}
            onChange={(parser) => onChange({ parser })}
            options={[
              { value: 'auto', label: 'Auto — jq, then python3' },
              { value: 'jq', label: 'jq only' },
              { value: 'python3', label: 'python3 only' },
            ]}
          />
        </Field>

        <Toggle
          label="Cache git lookups"
          hint="Reuses branch and status for 3 seconds, keyed by session id. Recommended for large repos."
          checked={cfg.cacheGit}
          onChange={(cacheGit) => onChange({ cacheGit })}
        />

        <ColorInput
          label="Preview background"
          value={cfg.terminalBg}
          onChange={(terminalBg) => onChange({ terminalBg })}
        />
      </div>
    </Panel>
  )
}

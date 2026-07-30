import type { StringKey } from './i18n'
import type { BarStyle, PreviewEnv, SegmentKind, SegmentOptions, StatusLineInput } from './types'

export type HelperName = 'tilde' | 'short' | 'dur' | 'bar' | 'kilo' | 'until' | 'clockat'
export type OptionKey =
  | 'pathStyle'
  | 'decimals'
  | 'value'
  | 'width'
  | 'barStyle'
  | 'rateLimit'
  | 'context'

export type SegmentGroup =
  | 'Model & Session'
  | 'Directory & Git'
  | 'Context & Limits'
  | 'Cost & Activity'
  | 'Layout'
  | 'Custom'

export interface SegmentDef {
  kind: SegmentKind
  label: string
  group: SegmentGroup
  desc: string
  icon: string
  fg: string
  bg: string
  defaults?: SegmentOptions
  /** jq paths this segment needs: shell var name -> jq expression */
  vars?: Record<string, string>
  /** A function when the set depends on options, so unused helpers stay out of the script. */
  helpers?: HelperName[] | ((o: SegmentOptions) => HelperName[])
  needsGit?: boolean
  /** which option controls to render in the inspector */
  opts?: OptionKey[]
  /** Raw bash lines that must set `v`. Used when `expr` is absent. */
  pre?: (o: SegmentOptions) => string
  /** Bash expression placed inside `v="…"`. */
  expr?: (o: SegmentOptions) => string
  /** Preview value; `null` hides the segment. */
  preview: (d: StatusLineInput, env: PreviewEnv, o: SegmentOptions) => string | null
  /** Only shown when the payload actually carries it (optional schema fields). */
  optionalField?: boolean
  /** Structural marker, not a value: starts a new row instead of rendering text. */
  isBreak?: boolean
}

export const isLineBreak = (kind: SegmentKind) => kind === 'line_break'

const shortenPath = (p: string, home: string) => {
  const t = p.startsWith(home) ? '~' + p.slice(home.length) : p
  const parts = t.split('/')
  return parts
    .map((s, i) => {
      if (i === parts.length - 1 || s.length <= 1) return s
      return s.startsWith('.') ? s.slice(0, 2) : s[0]
    })
    .join('/')
}

const applyPathStyle = (p: string, home: string, style: SegmentOptions['pathStyle']) => {
  switch (style) {
    case 'basename':
      return p.split('/').pop() || p
    case 'tilde':
      return p.startsWith(home) ? '~' + p.slice(home.length) : p
    case 'short':
      return shortenPath(p, home)
    default:
      return p
  }
}

const bashPathStyle = (v: string, style: SegmentOptions['pathStyle']) => {
  switch (style) {
    case 'basename':
      return `\${${v}##*/}`
    case 'tilde':
      return `$(sl_tilde "$${v}")`
    case 'short':
      return `$(sl_short "$${v}")`
    default:
      return `$${v}`
  }
}

const pathHelpers = (style: SegmentOptions['pathStyle']): HelperName[] =>
  style === 'short' ? ['tilde', 'short'] : style === 'tilde' ? ['tilde'] : []

export const humanDuration = (ms: number) => {
  const s = Math.floor((ms || 0) / 1000)
  if (s < 60) return `${s}s`
  if (s < 3600) return `${Math.floor(s / 60)}m ${s % 60}s`
  return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`
}

export const kilo = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(Math.round(n || 0))
}

/**
 * Time from now until an epoch, e.g. "45m", "2h 14m", "2d 13h". Never counts
 * below zero. The 7-day window needs the day tier — without it a fresh weekly
 * limit reads "168h 0m".
 */
export const humanUntil = (epoch: number, now: number) => {
  const d = Math.max(0, (epoch || 0) - now)
  if (d < 3600) return `${Math.floor(d / 60)}m`
  if (d < 86400) return `${Math.floor(d / 3600)}h ${Math.floor((d % 3600) / 60)}m`
  return `${Math.floor(d / 86400)}d ${Math.floor((d % 86400) / 3600)}h`
}

/** Local wall-clock time of an epoch, matching what `date` prints in the shell. */
export const clockAt = (epoch: number) =>
  new Date((epoch || 0) * 1000).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

/**
 * A rate-limit window renders the used percentage, its reset time, or both,
 * optionally led by a usage bar. Combined, the reset goes in parentheses —
 * "5h ▓▓░░░░░░░░ 24% (2h 14m left)" — which is how these windows are usually
 * read. The "5h"/"7d" label always leads: it is what tells the two windows
 * apart, and it appears once now that the reset lives in this segment.
 */
export const rateLimitText = (
  label: string,
  pct: number | undefined,
  resetsAt: number | undefined,
  now: number,
  o: SegmentOptions,
): string | null => {
  const show = o.rateShow ?? 'both'
  const clock = o.timeStyle === 'clock'
  // The bar tracks the percentage even when the text shows only the reset.
  const bar =
    o.showBar && pct !== undefined ? `${progressBar(pct, o.width ?? 10, o.barStyle)} ` : ''

  if (show === 'reset') {
    if (!resetsAt) return null
    const value = clock ? clockAt(resetsAt) : humanUntil(resetsAt, now)
    return `${label} ${bar}${clock ? 'at' : 'in'} ${value}`
  }

  if (pct === undefined) return null
  const percent = `${Math.round(pct)}%`
  if (show === 'percent' || !resetsAt) return `${label} ${bar}${percent}`

  const inner = clock ? `resets ${clockAt(resetsAt)}` : `${humanUntil(resetsAt, now)} left`
  return `${label} ${bar}${percent} (${inner})`
}

/** The bash equivalent of `rateLimitText`, assembled from the two shell vars. */
export const rateLimitBash = (
  label: string,
  pctVar: string,
  resetVar: string,
  o: SegmentOptions,
): string => {
  const show = o.rateShow ?? 'both'
  const clock = o.timeStyle === 'clock'
  const reset = clock ? `$(sl_clockat "$${resetVar}")` : `$(sl_until "$${resetVar}")`
  const percent = `$(printf '%.0f%%' "$${pctVar}")`
  const bar = o.showBar ? `${barBash(pctVar, o)} ` : ''

  if (show === 'reset') {
    const connector = clock ? 'at' : 'in'
    // The bar needs the percentage, which can be absent while the reset is not.
    return o.showBar
      ? `v=""
if [ -n "$${resetVar}" ]; then
  rb=""
  [ -n "$${pctVar}" ] && rb="${bar}"
  v="${label} \${rb}${connector} ${reset}"
fi`
      : `v=""
[ -n "$${resetVar}" ] && v="${label} ${connector} ${reset}"`
  }

  if (show === 'percent')
    return `v=""
[ -n "$${pctVar}" ] && v="${label} ${bar}${percent}"`

  return `v=""
if [ -n "$${pctVar}" ]; then
  v="${label} ${bar}${percent}"
  [ -n "$${resetVar}" ] && v="$v (${clock ? `resets ${reset}` : `${reset} left`})"
fi`
}

/**
 * Every style is a plain fill/empty glyph pair, so one code path draws them
 * all. None need a Nerd Font; `ascii` needs no Unicode at all, for terminals
 * or fonts that mangle box drawing.
 */
export const BAR_STYLES: { id: BarStyle; label: string; fill: string; empty: string }[] = [
  { id: 'shaded', label: 'Shaded', fill: '▓', empty: '░' },
  { id: 'solid', label: 'Solid', fill: '█', empty: '░' },
  { id: 'dots', label: 'Dots', fill: '●', empty: '○' },
  { id: 'line', label: 'Line', fill: '━', empty: '─' },
  { id: 'ascii', label: 'ASCII', fill: '=', empty: '-' },
]

export const barGlyphs = (style: BarStyle | undefined) =>
  BAR_STYLES.find((s) => s.id === style) ?? BAR_STYLES[0]

/**
 * Context usage: a bar, the percentage, and token counts, in that order.
 * Any subset can be switched off. Token counts go in parentheses behind the
 * percentage, the same shape a rate limit uses for its reset — the numbers are
 * the detail behind the headline figure.
 *
 * These are parts of one measurement, so they live in one segment: as separate
 * segments the configured separator landed between them ("▓▓▓░░ | 42%"), which
 * read as unrelated values. Adding the segment twice still splits them across
 * lines or colours when that is what you want.
 */
export const contextText = (
  pct: number,
  inTokens: number,
  size: number,
  o: SegmentOptions,
): string | null => {
  const parts: string[] = []
  if (o.showBar) parts.push(progressBar(pct, o.width ?? 10, o.barStyle))
  if (o.showPct) parts.push(`${Math.round(pct)}%`)
  if (o.showTokens) {
    const tokens = `${kilo(inTokens)}/${kilo(size)}`
    parts.push(o.showPct ? `(${tokens})` : tokens)
  }
  return parts.length ? parts.join(' ') : null
}

/** The bash equivalent of `contextText`. */
export const contextBash = (o: SegmentOptions): string => {
  const parts: string[] = []
  if (o.showBar) parts.push(barBash('{SL_CTX_PCT}', o))
  if (o.showPct) parts.push(`$(printf '%.0f%%' "\${SL_CTX_PCT:-0}")`)
  if (o.showTokens) {
    const tokens = '$(sl_kilo "$SL_CTX_IN")/$(sl_kilo "$SL_CTX_SIZE")'
    parts.push(o.showPct ? `(${tokens})` : tokens)
  }
  return parts.join(' ')
}

/** `sl_bar <pct> <width> <fill> <empty>` — the glyphs travel as arguments. */
export const barBash = (pctVar: string, o: SegmentOptions) => {
  const { fill, empty } = barGlyphs(o.barStyle)
  return `$(sl_bar "$${pctVar}" ${o.width ?? 10} "${fill}" "${empty}")`
}

export const progressBar = (pct: number, width: number, style?: BarStyle) => {
  const { fill, empty } = barGlyphs(style)
  const filled = Math.min(width, Math.max(0, Math.floor(((pct || 0) * width) / 100)))
  return fill.repeat(filled) + empty.repeat(width - filled)
}

const C = {
  coral: '#d97757',
  blue: '#61afef',
  green: '#98c379',
  yellow: '#e5c07b',
  purple: '#c678dd',
  cyan: '#56b6c2',
  red: '#e06c75',
  gray: '#7f848e',
  ink: '#1c1f26',
}

export const SEGMENT_DEFS: SegmentDef[] = [
  // ── Model & Session ───────────────────────────────────────────────
  {
    kind: 'model',
    label: 'Model',
    group: 'Model & Session',
    desc: 'Display name of the active model, e.g. "Opus".',
    icon: '✳',
    fg: C.coral,
    bg: C.coral,
    vars: { SL_MODEL: '.model.display_name' },
    expr: () => '${SL_MODEL}',
    preview: (d) => d.model.display_name,
  },
  {
    kind: 'model_id',
    label: 'Model ID',
    group: 'Model & Session',
    desc: 'Full model identifier, e.g. "claude-opus-5".',
    icon: '',
    fg: C.gray,
    bg: C.gray,
    vars: { SL_MODEL_ID: '.model.id' },
    expr: () => '${SL_MODEL_ID}',
    preview: (d) => d.model.id,
  },
  {
    kind: 'session_name',
    label: 'Session name',
    group: 'Model & Session',
    desc: 'Custom or AI-generated session title. Absent unless named.',
    icon: '❯',
    fg: C.purple,
    bg: C.purple,
    optionalField: true,
    vars: { SL_SESSION_NAME: '.session_name // ""' },
    expr: () => '${SL_SESSION_NAME}',
    preview: (d) => d.session_name || null,
  },
  {
    kind: 'session_id',
    label: 'Session ID',
    group: 'Model & Session',
    desc: 'First 8 characters of the session identifier.',
    icon: '#',
    fg: C.gray,
    bg: C.gray,
    vars: { SL_SESSION_ID: '.session_id' },
    expr: () => '${SL_SESSION_ID:0:8}',
    preview: (d) => d.session_id.slice(0, 8),
  },
  {
    kind: 'version',
    label: 'CC version',
    group: 'Model & Session',
    desc: 'Claude Code version string.',
    icon: '',
    fg: C.gray,
    bg: C.gray,
    vars: { SL_VERSION: '.version' },
    expr: () => 'v${SL_VERSION}',
    preview: (d) => `v${d.version}`,
  },
  {
    kind: 'output_style',
    label: 'Output style',
    group: 'Model & Session',
    desc: 'Active output style name.',
    icon: '',
    fg: C.cyan,
    bg: C.cyan,
    vars: { SL_OUTPUT_STYLE: '.output_style.name' },
    expr: () => '${SL_OUTPUT_STYLE}',
    preview: (d) => d.output_style.name,
  },
  {
    kind: 'agent',
    label: 'Agent',
    group: 'Model & Session',
    desc: 'Named agent for the session. Absent without --agent.',
    icon: '',
    fg: C.purple,
    bg: C.purple,
    optionalField: true,
    vars: { SL_AGENT: '.agent.name // ""' },
    expr: () => '${SL_AGENT}',
    preview: (d) => d.agent?.name || null,
  },
  {
    kind: 'effort',
    label: 'Effort',
    group: 'Model & Session',
    desc: 'Reasoning effort level. Absent on models without effort control.',
    icon: '',
    fg: C.yellow,
    bg: C.yellow,
    optionalField: true,
    vars: { SL_EFFORT: '.effort.level // ""' },
    expr: () => '${SL_EFFORT}',
    preview: (d) => d.effort?.level || null,
  },
  {
    kind: 'thinking',
    label: 'Thinking',
    group: 'Model & Session',
    desc: 'Shown only while extended thinking is enabled.',
    icon: '',
    fg: C.purple,
    bg: C.purple,
    vars: { SL_THINKING: '.thinking.enabled' },
    pre: () => `if [ "$SL_THINKING" = "true" ]; then v="think"; else v=""; fi`,
    preview: (d) => (d.thinking.enabled ? 'think' : null),
  },
  {
    kind: 'fast_mode',
    label: 'Fast mode',
    group: 'Model & Session',
    desc: 'Shown only while fast mode is on.',
    icon: '',
    fg: C.yellow,
    bg: C.yellow,
    vars: { SL_FAST: '.fast_mode' },
    pre: () => `if [ "$SL_FAST" = "true" ]; then v="fast"; else v=""; fi`,
    preview: (d) => (d.fast_mode ? 'fast' : null),
  },
  {
    kind: 'vim_mode',
    label: 'Vim mode',
    group: 'Model & Session',
    desc: 'NORMAL / INSERT / VISUAL. Set hideVimModeIndicator to avoid duplicates.',
    icon: '',
    fg: C.green,
    bg: C.green,
    optionalField: true,
    vars: { SL_VIM: '.vim.mode // ""' },
    expr: () => '${SL_VIM}',
    preview: (d) => d.vim?.mode || null,
  },

  // ── Directory & Git ───────────────────────────────────────────────
  {
    kind: 'cwd',
    label: 'Current dir',
    group: 'Directory & Git',
    desc: 'workspace.current_dir — the directory Claude is working in.',
    icon: '',
    fg: C.blue,
    bg: C.blue,
    defaults: { pathStyle: 'basename' },
    opts: ['pathStyle'],
    vars: { SL_CUR_DIR: '.workspace.current_dir' },
    helpers: undefined,
    expr: (o) => bashPathStyle('SL_CUR_DIR', o.pathStyle),
    preview: (d, env, o) => applyPathStyle(d.workspace.current_dir, env.home, o.pathStyle),
  },
  {
    kind: 'project_dir',
    label: 'Project dir',
    group: 'Directory & Git',
    desc: 'workspace.project_dir — where Claude Code was launched. Worktree sessions show the original project.',
    icon: '',
    fg: C.blue,
    bg: C.blue,
    defaults: { pathStyle: 'basename' },
    opts: ['pathStyle'],
    vars: { SL_PROJ_DIR: '.workspace.project_dir' },
    // A session launched inside a Claude Code worktree reports the worktree
    // path (…/<project>/.claude/worktrees/<name>) as project_dir; stripping
    // the suffix restores the original project root. A no-op everywhere else,
    // and the worktree segment still shows the worktree name.
    pre: (o) => `d="\${SL_PROJ_DIR%%/.claude/worktrees/*}"
v="${bashPathStyle('d', o.pathStyle)}"`,
    preview: (d, env, o) =>
      applyPathStyle(
        d.workspace.project_dir.split('/.claude/worktrees/')[0],
        env.home,
        o.pathStyle,
      ),
  },
  {
    kind: 'repo',
    label: 'Repository',
    group: 'Directory & Git',
    desc: 'owner/name parsed from the origin remote.',
    icon: '',
    fg: C.gray,
    bg: C.gray,
    optionalField: true,
    vars: {
      SL_REPO_OWNER: '.workspace.repo.owner // ""',
      SL_REPO_NAME: '.workspace.repo.name // ""',
    },
    pre: () =>
      `if [ -n "$SL_REPO_NAME" ]; then v="$SL_REPO_OWNER/$SL_REPO_NAME"; else v=""; fi`,
    preview: (d) => (d.workspace.repo ? `${d.workspace.repo.owner}/${d.workspace.repo.name}` : null),
  },
  {
    kind: 'git_branch',
    label: 'Git branch',
    group: 'Directory & Git',
    desc: 'Current branch, read with `git branch --show-current`.',
    icon: '',
    fg: C.green,
    bg: C.green,
    needsGit: true,
    expr: () => '${SL_GIT_BRANCH}',
    preview: (_d, env) => env.gitBranch || null,
  },
  {
    kind: 'git_status',
    label: 'Git status',
    group: 'Directory & Git',
    desc: 'Staged (+) and modified (~) file counts.',
    icon: '',
    fg: C.yellow,
    bg: C.yellow,
    needsGit: true,
    pre: () => `v=""
[ "\${SL_GIT_STAGED:-0}" -gt 0 ] && v="+$SL_GIT_STAGED"
[ "\${SL_GIT_MODIFIED:-0}" -gt 0 ] && v="\${v:+$v }~$SL_GIT_MODIFIED"`,
    preview: (_d, env) => {
      const parts: string[] = []
      if (env.gitStaged > 0) parts.push(`+${env.gitStaged}`)
      if (env.gitModified > 0) parts.push(`~${env.gitModified}`)
      return parts.length ? parts.join(' ') : null
    },
  },
  {
    kind: 'worktree',
    label: 'Worktree',
    group: 'Directory & Git',
    desc: 'Linked worktree name. Absent in the main worktree.',
    icon: '',
    fg: C.cyan,
    bg: C.cyan,
    optionalField: true,
    vars: { SL_WORKTREE: '.worktree.name // .workspace.git_worktree // ""' },
    expr: () => '${SL_WORKTREE}',
    preview: (d) => d.worktree?.name || d.workspace.git_worktree || null,
  },
  {
    kind: 'pr',
    label: 'Pull request',
    group: 'Directory & Git',
    desc: 'Open PR number for the branch, with review state.',
    icon: '',
    fg: C.purple,
    bg: C.purple,
    optionalField: true,
    vars: { SL_PR_NUM: '.pr.number // ""', SL_PR_STATE: '.pr.review_state // ""' },
    pre: () => `v=""
if [ -n "$SL_PR_NUM" ]; then
  v="#$SL_PR_NUM"
  case "$SL_PR_STATE" in
    approved) v="$v ✓" ;;
    changes_requested) v="$v ✗" ;;
    pending) v="$v …" ;;
    draft) v="$v ○" ;;
  esac
fi`,
    preview: (d) => {
      if (!d.pr) return null
      const mark: Record<string, string> = {
        approved: ' ✓',
        changes_requested: ' ✗',
        pending: ' …',
        draft: ' ○',
      }
      return `#${d.pr.number}${d.pr.review_state ? mark[d.pr.review_state] ?? '' : ''}`
    },
  },

  // ── Context & Limits ──────────────────────────────────────────────
  {
    kind: 'context',
    label: 'Context window',
    group: 'Context & Limits',
    desc: 'Context window usage: a bar, the percentage, and token counts.',
    icon: '',
    fg: C.cyan,
    bg: C.cyan,
    defaults: { showBar: true, showPct: true, showTokens: false, width: 10, barStyle: 'shaded' },
    opts: ['context'],
    helpers: (o) => [
      ...(o.showBar ? [('bar' as const)] : []),
      ...(o.showTokens ? [('kilo' as const)] : []),
    ],
    vars: {
      SL_CTX_PCT: '.context_window.used_percentage // 0',
      SL_CTX_IN: '.context_window.total_input_tokens // 0',
      SL_CTX_SIZE: '.context_window.context_window_size // 0',
    },
    expr: (o) => contextBash(o),
    preview: (d, _e, o) =>
      contextText(
        d.context_window.used_percentage ?? 0,
        d.context_window.total_input_tokens,
        d.context_window.context_window_size,
        o,
      ),
  },
  {
    kind: 'rate_limit_5h',
    label: '5h rate limit',
    group: 'Context & Limits',
    desc: '5-hour usage window: percentage used, when it resets, or both. Pro/Max plans only.',
    icon: '',
    fg: C.yellow,
    bg: C.yellow,
    optionalField: true,
    defaults: { rateShow: 'both', timeStyle: 'countdown', width: 10 },
    opts: ['rateLimit'],
    helpers: (o) => [
      ...((o.rateShow ?? 'both') !== 'percent'
        ? [o.timeStyle === 'clock' ? ('clockat' as const) : ('until' as const)]
        : []),
      ...(o.showBar ? [('bar' as const)] : []),
    ],
    vars: {
      SL_RL_5H: '.rate_limits.five_hour.used_percentage // ""',
      SL_RL_5H_RESET: '.rate_limits.five_hour.resets_at // ""',
    },
    pre: (o) => rateLimitBash('5h', 'SL_RL_5H', 'SL_RL_5H_RESET', o),
    preview: (d, env, o) =>
      rateLimitText(
        '5h',
        d.rate_limits?.five_hour?.used_percentage,
        d.rate_limits?.five_hour?.resets_at,
        env.now,
        o,
      ),
  },
  {
    kind: 'rate_limit_7d',
    label: '7d rate limit',
    group: 'Context & Limits',
    desc: '7-day usage window: percentage used, when it resets, or both. Pro/Max plans only.',
    icon: '',
    fg: C.yellow,
    bg: C.yellow,
    optionalField: true,
    defaults: { rateShow: 'both', timeStyle: 'countdown', width: 10 },
    opts: ['rateLimit'],
    helpers: (o) => [
      ...((o.rateShow ?? 'both') !== 'percent'
        ? [o.timeStyle === 'clock' ? ('clockat' as const) : ('until' as const)]
        : []),
      ...(o.showBar ? [('bar' as const)] : []),
    ],
    vars: {
      SL_RL_7D: '.rate_limits.seven_day.used_percentage // ""',
      SL_RL_7D_RESET: '.rate_limits.seven_day.resets_at // ""',
    },
    pre: (o) => rateLimitBash('7d', 'SL_RL_7D', 'SL_RL_7D_RESET', o),
    preview: (d, env, o) =>
      rateLimitText(
        '7d',
        d.rate_limits?.seven_day?.used_percentage,
        d.rate_limits?.seven_day?.resets_at,
        env.now,
        o,
      ),
  },

  // ── Cost & Activity ───────────────────────────────────────────────
  {
    kind: 'cost',
    label: 'Session cost',
    group: 'Cost & Activity',
    desc: 'Estimated session cost in USD. Resets on /clear.',
    icon: '',
    fg: C.green,
    bg: C.green,
    defaults: { decimals: 2 },
    opts: ['decimals'],
    vars: { SL_COST: '.cost.total_cost_usd // 0' },
    pre: (o) => `v="$(printf '$%.${o.decimals ?? 2}f' "\${SL_COST:-0}")"`,
    preview: (d, _e, o) => `$${(d.cost.total_cost_usd ?? 0).toFixed(o.decimals ?? 2)}`,
  },
  {
    kind: 'lines_changed',
    label: 'Lines changed',
    group: 'Cost & Activity',
    desc: 'Lines added and removed during the session.',
    icon: '',
    fg: C.green,
    bg: C.green,
    vars: {
      SL_LINES_ADD: '.cost.total_lines_added // 0',
      SL_LINES_DEL: '.cost.total_lines_removed // 0',
    },
    expr: () => '+${SL_LINES_ADD} -${SL_LINES_DEL}',
    preview: (d) => `+${d.cost.total_lines_added} -${d.cost.total_lines_removed}`,
  },
  {
    kind: 'duration',
    label: 'Session time',
    group: 'Cost & Activity',
    desc: 'Wall-clock time since the session started.',
    icon: '',
    fg: C.gray,
    bg: C.gray,
    helpers: ['dur'],
    vars: { SL_DUR: '.cost.total_duration_ms // 0' },
    expr: () => '$(sl_dur "$SL_DUR")',
    preview: (d) => humanDuration(d.cost.total_duration_ms),
  },
  {
    kind: 'api_duration',
    label: 'API time',
    group: 'Cost & Activity',
    desc: 'Time spent waiting on API responses.',
    icon: '',
    fg: C.gray,
    bg: C.gray,
    helpers: ['dur'],
    vars: { SL_API_DUR: '.cost.total_api_duration_ms // 0' },
    expr: () => '$(sl_dur "$SL_API_DUR")',
    preview: (d) => humanDuration(d.cost.total_api_duration_ms),
  },

  // ── Layout ────────────────────────────────────────────────────────
  {
    kind: 'line_break',
    label: 'Line break',
    group: 'Layout',
    desc: 'Starts a new row. Claude Code prints each line of output separately, with its own separators.',
    icon: '',
    fg: C.gray,
    bg: C.gray,
    isBreak: true,
    preview: () => null,
  },

  // ── Custom ────────────────────────────────────────────────────────
  {
    kind: 'clock',
    label: 'Clock',
    group: 'Custom',
    desc: 'Current time. Pair with refreshInterval so it keeps ticking.',
    icon: '',
    fg: C.gray,
    bg: C.gray,
    defaults: { value: '%H:%M' },
    opts: ['value'],
    expr: (o) => `$(date +'${(o.value || '%H:%M').replace(/'/g, "'\\''")}')`,
    preview: (_d, env) => env.clock,
  },
  {
    kind: 'user_host',
    label: 'User @ host',
    group: 'Custom',
    desc: 'Shell user and short hostname.',
    icon: '',
    fg: C.gray,
    bg: C.gray,
    expr: () => '${USER}@$(hostname -s)',
    preview: (_d, env) => `${env.user}@${env.host}`,
  },
  {
    kind: 'text',
    label: 'Static text',
    group: 'Custom',
    desc: 'Any literal text or emoji.',
    icon: '',
    fg: C.gray,
    bg: C.gray,
    defaults: { value: 'text' },
    opts: ['value'],
    expr: (o) => (o.value || '').replace(/(["$`\\])/g, '\\$1'),
    preview: (_d, _e, o) => o.value || null,
  },
  {
    kind: 'command',
    label: 'Shell command',
    group: 'Custom',
    desc: 'Output of any command. Keep it fast — it runs on every update.',
    icon: '',
    fg: C.gray,
    bg: C.gray,
    defaults: { value: 'node -v' },
    opts: ['value'],
    pre: (o) => `v="$(${o.value || 'true'} 2>/dev/null | head -n1)"`,
    preview: (_d, env) => env.commandOutput || null,
  },
]

export const DEFS_BY_KIND = Object.fromEntries(
  SEGMENT_DEFS.map((d) => [d.kind, d]),
) as Record<SegmentKind, SegmentDef>

export const segmentHelpers = (kind: SegmentKind, o: SegmentOptions): HelperName[] => {
  const def = DEFS_BY_KIND[kind]
  const own = typeof def.helpers === 'function' ? def.helpers(o) : (def.helpers ?? [])
  return def.opts?.includes('pathStyle') ? [...own, ...pathHelpers(o.pathStyle)] : own
}

/** Group heading i18n keys, so the palette headings follow the language. */
export const GROUP_KEYS: Record<SegmentGroup, StringKey> = {
  'Model & Session': 'group.model',
  'Directory & Git': 'group.dir',
  'Context & Limits': 'group.context',
  'Cost & Activity': 'group.cost',
  Layout: 'group.layout',
  Custom: 'group.custom',
}

export const GROUPS: SegmentGroup[] = [
  'Model & Session',
  'Directory & Git',
  'Context & Limits',
  'Cost & Activity',
  'Layout',
  'Custom',
]

export type SegmentKind =
  // model & session
  | 'model'
  | 'model_id'
  | 'session_name'
  | 'session_id'
  | 'version'
  | 'output_style'
  | 'agent'
  | 'effort'
  | 'thinking'
  | 'fast_mode'
  | 'vim_mode'
  // directory & git
  | 'cwd'
  | 'project_dir'
  | 'repo'
  | 'git_branch'
  | 'git_status'
  | 'worktree'
  | 'pr'
  // context & limits
  | 'context'
  | 'rate_limit_5h'
  | 'rate_limit_7d'
  // cost & activity
  | 'cost'
  | 'lines_changed'
  | 'duration'
  | 'api_duration'
  // misc
  | 'clock'
  | 'user_host'
  | 'text'
  | 'command'
  // layout
  | 'line_break'

export type PathStyle = 'basename' | 'tilde' | 'short' | 'full'
/** How an epoch timestamp reads: time remaining, or wall-clock time of day. */
export type TimeStyle = 'countdown' | 'clock'
/** Which halves of a rate-limit window a segment renders. */
export type RateShow = 'percent' | 'reset' | 'both'
/** The glyph pair a progress bar is drawn with. */
export type BarStyle = 'shaded' | 'solid' | 'dots' | 'line' | 'ascii'

export interface SegmentOptions {
  pathStyle?: PathStyle
  /** cost decimals */
  decimals?: number
  /** static text, custom shell command */
  value?: string
  /** bar width, in characters */
  width?: number
  /** which glyph pair the bar is drawn with */
  barStyle?: BarStyle
  /** rate limit: used percentage, reset time, or both */
  rateShow?: RateShow
  /** rate limit / context: draw a usage bar ahead of the text */
  showBar?: boolean
  /** context: show the used percentage */
  showPct?: boolean
  /** context: show token counts against the window size */
  showTokens?: boolean
  /** rate limit: how `resets_at` reads */
  timeStyle?: TimeStyle
  /** hide the segment entirely when the underlying value is empty/false */
  hideWhenEmpty?: boolean
}

export interface Segment {
  id: string
  kind: SegmentKind
  icon: string
  /** Appended straight after the value — units, a separator, a trailing glyph. */
  suffix: string
  fg: string
  bg: string
  options: SegmentOptions
}

export type SeparatorStyle = 'powerline' | 'plain' | 'space' | 'custom'
export type JsonParser = 'auto' | 'jq' | 'python3'

export interface Config {
  segments: Segment[]
  separator: SeparatorStyle
  customSeparator: string
  separatorColor: string
  parser: JsonParser
  bold: boolean
  terminalBg: string
  padding: number
  refreshInterval: number | null
  cacheGit: boolean
}

/** The JSON payload Claude Code writes to the status line command's stdin. */
export interface StatusLineInput {
  cwd: string
  session_id: string
  session_name?: string
  prompt_id?: string
  transcript_path: string
  model: { id: string; display_name: string }
  workspace: {
    current_dir: string
    project_dir: string
    added_dirs: string[]
    git_worktree?: string
    repo?: { host: string; owner: string; name: string }
  }
  version: string
  output_style: { name: string }
  cost: {
    total_cost_usd: number
    total_duration_ms: number
    total_api_duration_ms: number
    total_lines_added: number
    total_lines_removed: number
  }
  context_window: {
    total_input_tokens: number
    total_output_tokens: number
    context_window_size: number
    used_percentage: number | null
    remaining_percentage: number | null
    current_usage: {
      input_tokens: number
      output_tokens: number
      cache_creation_input_tokens: number
      cache_read_input_tokens: number
    } | null
  }
  exceeds_200k_tokens: boolean
  fast_mode: boolean
  effort?: { level: 'low' | 'medium' | 'high' | 'xhigh' | 'max' }
  thinking: { enabled: boolean }
  rate_limits?: {
    five_hour?: { used_percentage: number; resets_at: number }
    seven_day?: { used_percentage: number; resets_at: number }
  }
  vim?: { mode: string }
  agent?: { name: string }
  pr?: { number: number; url: string; review_state?: string }
  worktree?: {
    name: string
    path: string
    branch?: string
    original_cwd: string
    original_branch?: string
  }
}

/** Values the preview needs that don't come from the JSON payload. */
export interface PreviewEnv {
  gitBranch: string
  gitStaged: number
  gitModified: number
  user: string
  host: string
  home: string
  clock: string
  commandOutput: string
  /** Fixed "current time" (epoch seconds) so countdowns render deterministically. */
  now: number
}

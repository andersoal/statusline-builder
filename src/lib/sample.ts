import type { StringKey } from './i18n'
import type { PreviewEnv, StatusLineInput } from './types'

export interface Scenario {
  id: string
  /** i18n keys rather than literals, so the tabs follow the chosen language. */
  labelKey: StringKey
  hintKey: StringKey
  data: StatusLineInput
  env: PreviewEnv
}

/**
 * A fixed "now" so countdown segments render the same on every machine.
 * The rate-limit resets below are offsets from it.
 */
const SAMPLE_NOW = 1_785_500_000

const baseEnv: PreviewEnv = {
  gitBranch: 'feat/status-line',
  gitStaged: 2,
  gitModified: 5,
  user: 'kevin',
  host: 'macbook',
  home: '/Users/kevin',
  clock: '14:32',
  commandOutput: 'v24.12.0',
  now: SAMPLE_NOW,
}

const baseData: StatusLineInput = {
  cwd: '/Users/kevin/work/acme/web-app',
  session_id: '9f3c1b2a-7d4e-4f88-b0a1-6c2e5d9a3b71',
  session_name: 'status line builder',
  transcript_path: '/Users/kevin/.claude/transcripts/9f3c1b2a.jsonl',
  model: { id: 'claude-opus-5', display_name: 'Opus' },
  workspace: {
    current_dir: '/Users/kevin/work/acme/web-app',
    project_dir: '/Users/kevin/work/acme',
    added_dirs: [],
    repo: { host: 'github.com', owner: 'acme', name: 'web-app' },
  },
  version: '2.1.90',
  output_style: { name: 'default' },
  cost: {
    total_cost_usd: 1.2734,
    total_duration_ms: 2_745_000,
    total_api_duration_ms: 412_000,
    total_lines_added: 486,
    total_lines_removed: 132,
  },
  context_window: {
    total_input_tokens: 84_500,
    total_output_tokens: 6200,
    context_window_size: 200_000,
    used_percentage: 42,
    remaining_percentage: 58,
    current_usage: {
      input_tokens: 61_000,
      output_tokens: 6200,
      cache_creation_input_tokens: 12_000,
      cache_read_input_tokens: 11_500,
    },
  },
  exceeds_200k_tokens: false,
  fast_mode: false,
  effort: { level: 'high' },
  thinking: { enabled: true },
  rate_limits: {
    five_hour: { used_percentage: 23.5, resets_at: SAMPLE_NOW + 8040 },
    seven_day: { used_percentage: 41.2, resets_at: SAMPLE_NOW + 219_600 },
  },
  vim: { mode: 'NORMAL' },
  pr: { number: 1234, url: 'https://github.com/acme/web-app/pull/1234', review_state: 'pending' },
}

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v))

export const SCENARIOS: Scenario[] = [
  {
    id: 'typical',
    labelKey: 'scenario.typical.label',
    hintKey: 'scenario.typical.hint',
    data: baseData,
    env: baseEnv,
  },
  {
    id: 'fresh',
    labelKey: 'scenario.fresh.label',
    hintKey: 'scenario.fresh.hint',
    data: (() => {
      const d = clone(baseData)
      d.session_name = undefined
      d.cost = {
        total_cost_usd: 0,
        total_duration_ms: 1200,
        total_api_duration_ms: 0,
        total_lines_added: 0,
        total_lines_removed: 0,
      }
      d.context_window = {
        total_input_tokens: 0,
        total_output_tokens: 0,
        context_window_size: 200_000,
        used_percentage: null,
        remaining_percentage: null,
        current_usage: null,
      }
      d.pr = undefined
      d.rate_limits = undefined
      d.effort = undefined
      d.vim = undefined
      d.thinking = { enabled: false }
      return d
    })(),
    env: { ...baseEnv, gitBranch: 'main', gitStaged: 0, gitModified: 0 },
  },
  {
    id: 'worktree',
    labelKey: 'scenario.worktree.label',
    hintKey: 'scenario.worktree.hint',
    data: (() => {
      const d = clone(baseData)
      d.workspace.current_dir = '/Users/kevin/work/acme/.claude/worktrees/refactor-auth'
      d.workspace.git_worktree = 'refactor-auth'
      d.worktree = {
        name: 'refactor-auth',
        path: '/Users/kevin/work/acme/.claude/worktrees/refactor-auth',
        branch: 'worktree-refactor-auth',
        original_cwd: '/Users/kevin/work/acme',
        original_branch: 'main',
      }
      d.agent = { name: 'security-reviewer' }
      d.model = { id: 'claude-sonnet-5', display_name: 'Sonnet' }
      d.fast_mode = true
      d.context_window.used_percentage = 91
      d.context_window.remaining_percentage = 9
      d.context_window.total_input_tokens = 182_400
      d.exceeds_200k_tokens = false
      d.pr = {
        number: 88,
        url: 'https://github.com/acme/web-app/pull/88',
        review_state: 'approved',
      }
      return d
    })(),
    env: { ...baseEnv, gitBranch: 'worktree-refactor-auth', gitStaged: 0, gitModified: 12 },
  },
  {
    id: 'plain',
    labelKey: 'scenario.plain.label',
    hintKey: 'scenario.plain.hint',
    data: (() => {
      const d = clone(baseData)
      d.workspace.current_dir = '/Users/kevin/Documents/notes/2026/q3/planning'
      d.workspace.project_dir = '/Users/kevin/Documents/notes'
      d.workspace.repo = undefined
      d.pr = undefined
      d.session_name = undefined
      return d
    })(),
    env: { ...baseEnv, gitBranch: '', gitStaged: 0, gitModified: 0 },
  },
]

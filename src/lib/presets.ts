import { DEFS_BY_KIND } from './segments'
import type { Config, Segment, SegmentKind, SegmentOptions } from './types'

let seq = 0
export const newId = () => `s${Date.now().toString(36)}${(seq++).toString(36)}`

export function makeSegment(
  kind: SegmentKind,
  overrides: Partial<Segment> = {},
): Segment {
  const def = DEFS_BY_KIND[kind]
  return {
    id: newId(),
    kind,
    icon: def.icon,
    fg: def.fg,
    bg: def.bg,
    options: { ...(def.defaults ?? {}) } as SegmentOptions,
    ...overrides,
  }
}

const base: Omit<Config, 'segments'> = {
  separator: 'plain',
  customSeparator: ' · ',
  separatorColor: '#4b5263',
  parser: 'auto',
  bold: false,
  terminalBg: '#16181d',
  padding: 0,
  refreshInterval: null,
  cacheGit: true,
}

export interface Preset {
  id: string
  name: string
  desc: string
  build: () => Config
}

const seg = (kind: SegmentKind, o?: Partial<Segment>) => makeSegment(kind, o)

export const PRESETS: Preset[] = [
  {
    id: 'minimal',
    name: 'Minimal',
    desc: 'Model and folder. Nothing else.',
    build: () => ({
      ...base,
      separator: 'space',
      segments: [seg('model'), seg('cwd')],
    }),
  },
  {
    id: 'developer',
    name: 'Developer',
    desc: 'Model, folder, branch, git status, context.',
    build: () => ({
      ...base,
      segments: [
        seg('model'),
        seg('cwd', { icon: '📁' }),
        seg('git_branch', { icon: '🌿' }),
        seg('git_status'),
        seg('context_pct', { icon: '🧠' }),
      ],
    }),
  },
  {
    id: 'powerline',
    name: 'Powerline',
    desc: 'Solid colour blocks with arrow transitions. Needs a Nerd Font.',
    build: () => ({
      ...base,
      separator: 'powerline',
      bold: true,
      segments: [
        seg('model', { fg: '#16181d', bg: '#d97757' }),
        seg('cwd', { fg: '#16181d', bg: '#61afef' }),
        seg('git_branch', { fg: '#16181d', bg: '#98c379', icon: '' }),
        seg('context_pct', { fg: '#16181d', bg: '#56b6c2' }),
        seg('cost', { fg: '#16181d', bg: '#e5c07b' }),
      ],
    }),
  },
  {
    id: 'budget',
    name: 'Budget watch',
    desc: 'Cost, session time, lines changed, and both rate-limit windows.',
    build: () => ({
      ...base,
      segments: [
        seg('model'),
        seg('cost', { icon: '💰', options: { decimals: 2 } }),
        seg('duration', { icon: '⏱' }),
        seg('lines_changed'),
        seg('rate_limit_5h'),
        seg('rate_limit_7d'),
      ],
    }),
  },
  {
    id: 'context',
    name: 'Context focus',
    desc: 'A usage bar, percentage, and token counts.',
    build: () => ({
      ...base,
      refreshInterval: 5,
      segments: [
        seg('model'),
        seg('cwd'),
        seg('context_bar', { options: { width: 12 } }),
        seg('context_pct'),
        seg('context_tokens'),
      ],
    }),
  },
  {
    id: 'everything',
    name: 'Kitchen sink',
    desc: 'Almost every field, so you can strip back what you do not need.',
    build: () => ({
      ...base,
      separator: 'custom',
      customSeparator: ' · ',
      segments: [
        seg('model'),
        seg('effort'),
        seg('thinking'),
        seg('fast_mode'),
        seg('cwd', { options: { pathStyle: 'short' } }),
        seg('git_branch'),
        seg('git_status'),
        seg('worktree'),
        seg('pr'),
        seg('context_bar'),
        seg('context_pct'),
        seg('cost'),
        seg('duration'),
        seg('version'),
      ],
    }),
  },
]

export const defaultConfig = (): Config => PRESETS[1].build()

// ── share links ──────────────────────────────────────────────────────
const toB64 = (s: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(s)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')

const fromB64 = (s: string) => {
  const b = s.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(b + '='.repeat((4 - (b.length % 4)) % 4))
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
}

export const encodeConfig = (cfg: Config) => toB64(JSON.stringify(cfg))

export const decodeConfig = (s: string): Config | null => {
  try {
    const parsed = JSON.parse(fromB64(s)) as Config
    if (!Array.isArray(parsed.segments)) return null
    parsed.segments = parsed.segments.filter((x) => DEFS_BY_KIND[x.kind])
    return { ...base, ...parsed }
  } catch {
    return null
  }
}

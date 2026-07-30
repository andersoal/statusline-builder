import type { StringKey } from './i18n'
import { DEFS_BY_KIND } from './segments'
import type { Config, Segment, SegmentKind, SegmentOptions } from './types'

let seq = 0
export const newId = () => `s${Date.now().toString(36)}${(seq++).toString(36)}`

export function makeSegment(
  kind: SegmentKind,
  overrides: Partial<Segment> = {},
): Segment {
  const def = DEFS_BY_KIND[kind]
  // `options` layers onto the defaults rather than replacing them. Replacing
  // left keys undefined that the share-link encoder then read as "unchanged",
  // so a round-trip handed them back at their default — a segment configured
  // for a bare percentage came back with a bar.
  const { options, ...rest } = overrides
  return {
    id: newId(),
    kind,
    icon: def.icon,
    suffix: '',
    fg: def.fg,
    bg: def.bg,
    ...rest,
    options: { ...(def.defaults ?? {}), ...(options ?? {}) } as SegmentOptions,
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
  /** i18n keys rather than literals, so the picker follows the chosen language. */
  nameKey: StringKey
  descKey: StringKey
  build: () => Config
}

const seg = (kind: SegmentKind, o?: Partial<Segment>) => makeSegment(kind, o)

export const PRESETS: Preset[] = [
  {
    id: 'minimal',
    nameKey: 'preset.minimal.name',
    descKey: 'preset.minimal.desc',
    build: () => ({
      ...base,
      separator: 'space',
      segments: [seg('model'), seg('cwd')],
    }),
  },
  {
    id: 'developer',
    nameKey: 'preset.developer.name',
    descKey: 'preset.developer.desc',
    build: () => ({
      ...base,
      segments: [
        seg('model'),
        seg('cwd', { icon: '📁' }),
        seg('git_branch', { icon: '🌿' }),
        seg('git_status'),
        seg('context', { icon: '🧠', options: { showBar: false, showPct: true } }),
      ],
    }),
  },
  {
    id: 'powerline',
    nameKey: 'preset.powerline.name',
    descKey: 'preset.powerline.desc',
    build: () => ({
      ...base,
      separator: 'powerline',
      bold: true,
      segments: [
        seg('model', { fg: '#16181d', bg: '#d97757' }),
        seg('cwd', { fg: '#16181d', bg: '#61afef' }),
        seg('git_branch', { fg: '#16181d', bg: '#98c379', icon: '' }),
        seg('context', {
          fg: '#16181d',
          bg: '#56b6c2',
          options: { showBar: false, showPct: true },
        }),
        seg('cost', { fg: '#16181d', bg: '#e5c07b' }),
      ],
    }),
  },
  {
    id: 'budget',
    nameKey: 'preset.budget.name',
    descKey: 'preset.budget.desc',
    build: () => ({
      ...base,
      refreshInterval: 30,
      segments: [
        seg('model'),
        seg('cost', { icon: '💰', options: { decimals: 2 } }),
        seg('duration', { icon: '⏱' }),
        seg('lines_changed'),
        seg('rate_limit_5h', { options: { rateShow: 'both', timeStyle: 'countdown' } }),
        seg('rate_limit_7d', { options: { rateShow: 'both', timeStyle: 'countdown' } }),
      ],
    }),
  },
  {
    id: 'context',
    nameKey: 'preset.context.name',
    descKey: 'preset.context.desc',
    build: () => ({
      ...base,
      refreshInterval: 5,
      segments: [
        seg('model'),
        seg('cwd'),
        seg('context', {
          options: { showBar: true, showPct: true, showTokens: true, width: 12 },
        }),
      ],
    }),
  },
  {
    id: 'everything',
    nameKey: 'preset.everything.name',
    descKey: 'preset.everything.desc',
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
        seg('context'),
        seg('cost'),
        seg('duration'),
        seg('version'),
      ],
    }),
  },
]

export const defaultConfig = (): Config => PRESETS[1].build()

// ── share links ──────────────────────────────────────────────────────
/**
 * Where a shared config can be opened. Deliberately the deployed site rather
 * than `window.location`: this URL is written into generated scripts, which
 * outlive the session and get read on other machines, so a localhost origin
 * would bake in a dead link.
 */
export const BUILDER_URL = 'https://yh-seo.github.io/statusline-builder/'

// The config travels in a URL, so it is stored as a diff against the
// defaults rather than in full: only values a user actually changed are
// written out. A five-segment config lands around 180 characters instead
// of roughly 1,400, which keeps shared links pasteable in chat.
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

type PackedSegment = {
  k: SegmentKind
  i?: string
  x?: string
  f?: string
  b?: string
  o?: SegmentOptions
}

const packSegment = (s: Segment): PackedSegment => {
  const def = DEFS_BY_KIND[s.kind]
  const p: PackedSegment = { k: s.kind }
  if (s.icon !== def.icon) p.i = s.icon
  if (s.suffix) p.x = s.suffix
  if (s.fg !== def.fg) p.f = s.fg
  if (s.bg !== def.bg) p.b = s.bg

  // Sorted so that two identical configurations always encode to the same
  // string, whatever order their options happened to be written in.
  const defaults = (def.defaults ?? {}) as Record<string, unknown>
  const opts: Record<string, unknown> = {}
  for (const key of Object.keys(s.options).sort()) {
    const value = (s.options as Record<string, unknown>)[key]
    if (value !== undefined && value !== defaults[key]) opts[key] = value
  }
  if (Object.keys(opts).length) p.o = opts as SegmentOptions
  return p
}

/**
 * Segments that folded into a neighbour as options. Links shared before the
 * merge still decode, landing on the segment that absorbed them.
 */
const RETIRED_KINDS: Record<string, { kind: SegmentKind; options: SegmentOptions }> = {
  rate_limit_5h_reset: { kind: 'rate_limit_5h', options: { rateShow: 'reset' } },
  rate_limit_7d_reset: { kind: 'rate_limit_7d', options: { rateShow: 'reset' } },
  context_bar: {
    kind: 'context',
    options: { showBar: true, showPct: false, showTokens: false },
  },
  context_pct: {
    kind: 'context',
    options: { showBar: false, showPct: true, showTokens: false },
  },
  context_tokens: {
    kind: 'context',
    options: { showBar: false, showPct: false, showTokens: true },
  },
}

/**
 * Options that existed in a shared link but no longer mean anything. Dropped on
 * decode so they stop riding along in every re-encoded URL.
 */
const RETIRED_OPTIONS = ['hideLabel']

const liveOptions = (o: SegmentOptions | undefined): SegmentOptions =>
  Object.fromEntries(
    Object.entries(o ?? {}).filter(([k]) => !RETIRED_OPTIONS.includes(k)),
  ) as SegmentOptions

const unpackSegment = (p: PackedSegment): Segment | null => {
  const retired = RETIRED_KINDS[p.k]
  if (retired) {
    const s = makeSegment(retired.kind)
    s.options = { ...s.options, ...retired.options, ...liveOptions(p.o) }
    if (p.i !== undefined) s.icon = p.i
    if (p.x !== undefined) s.suffix = p.x
    if (p.f !== undefined) s.fg = p.f
    if (p.b !== undefined) s.bg = p.b
    return s
  }
  if (!DEFS_BY_KIND[p.k]) return null
  const s = makeSegment(p.k)
  if (p.i !== undefined) s.icon = p.i
  if (p.x !== undefined) s.suffix = p.x
  if (p.f !== undefined) s.fg = p.f
  if (p.b !== undefined) s.bg = p.b
  if (p.o) s.options = { ...s.options, ...liveOptions(p.o) }
  return s
}

export const encodeConfig = (cfg: Config): string => {
  const packed: Record<string, unknown> = {}
  for (const key of Object.keys(base) as (keyof typeof base)[]) {
    if (cfg[key] !== base[key]) packed[key] = cfg[key]
  }
  packed.s = cfg.segments.map(packSegment)
  return toB64(JSON.stringify(packed))
}

export const decodeConfig = (s: string): Config | null => {
  try {
    const parsed = JSON.parse(fromB64(s))

    // Links shared before the packed format carried the whole Config verbatim.
    if (Array.isArray(parsed.segments)) {
      const segments = (parsed.segments as Segment[])
        .filter((x) => DEFS_BY_KIND[x.kind])
        .map((x) => ({ ...makeSegment(x.kind), ...x, suffix: x.suffix ?? '' }))
      return { ...base, ...parsed, segments }
    }

    if (!Array.isArray(parsed.s)) return null
    const { s: packedSegments, ...rest } = parsed
    return {
      ...base,
      ...rest,
      segments: (packedSegments as PackedSegment[])
        .map(unpackSegment)
        .filter((x): x is Segment => x !== null),
    }
  } catch {
    return null
  }
}

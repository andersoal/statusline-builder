import { DEFS_BY_KIND, isLineBreak } from './segments'
import type { Config, PreviewEnv, StatusLineInput } from './types'

export interface RenderedPart {
  id: string
  text: string
  fg: string
  bg: string
}

/**
 * One entry per output row — Claude Code prints each line of stdout as a
 * separate row, so a `line_break` segment starts a new array entry instead
 * of rendering text. Mirrors what the generated script emits.
 */
export function renderLines(
  cfg: Config,
  data: StatusLineInput,
  env: PreviewEnv,
): RenderedPart[][] {
  const lines: RenderedPart[][] = [[]]
  for (const s of cfg.segments) {
    if (isLineBreak(s.kind)) {
      lines.push([])
      continue
    }
    const def = DEFS_BY_KIND[s.kind]
    const value = def.preview(data, env, s.options)
    if (!value && s.options.hideWhenEmpty !== false) continue
    const text =
      (s.icon ? `${s.icon} ` : '') + (value ?? '') + (s.suffix ?? '')
    lines[lines.length - 1].push({ id: s.id, text, fg: s.fg, bg: s.bg })
  }
  return lines
}

/** Flattened form, for call sites that only need the set of visible segments. */
export const renderParts = (cfg: Config, data: StatusLineInput, env: PreviewEnv): RenderedPart[] =>
  renderLines(cfg, data, env).flat()

export const POWERLINE_GLYPH = ''

export const separatorText = (cfg: Config) => {
  switch (cfg.separator) {
    case 'plain':
      return ' | '
    case 'space':
      return '  '
    case 'custom':
      return cfg.customSeparator
    default:
      return ''
  }
}

const renderRow = (cfg: Config, parts: RenderedPart[]) =>
  cfg.separator === 'powerline'
    ? parts.map((p) => ` ${p.text} `).join(POWERLINE_GLYPH)
    : parts.map((p) => p.text).join(separatorText(cfg))

/** Plain-text form of the status line — used for the "what it looks like" copy. */
export const renderPlainText = (cfg: Config, lines: RenderedPart[][]) =>
  lines
    .filter((parts) => parts.length > 0)
    .map((parts) => renderRow(cfg, parts))
    .join('\n')

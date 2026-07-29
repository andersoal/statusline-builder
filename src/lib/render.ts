import { DEFS_BY_KIND } from './segments'
import type { Config, PreviewEnv, StatusLineInput } from './types'

export interface RenderedPart {
  id: string
  text: string
  fg: string
  bg: string
}

/** Mirrors what the generated script emits, so the preview matches the terminal. */
export function renderParts(
  cfg: Config,
  data: StatusLineInput,
  env: PreviewEnv,
): RenderedPart[] {
  const parts: RenderedPart[] = []
  for (const s of cfg.segments) {
    const def = DEFS_BY_KIND[s.kind]
    const value = def.preview(data, env, s.options)
    if (!value && s.options.hideWhenEmpty !== false) continue
    const text = s.icon ? `${s.icon} ${value ?? ''}` : (value ?? '')
    parts.push({ id: s.id, text, fg: s.fg, bg: s.bg })
  }
  return parts
}

export const POWERLINE_GLYPH = ''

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

/** Plain-text form of the status line — used for the "what it looks like" copy. */
export const renderPlainText = (cfg: Config, parts: RenderedPart[]) =>
  cfg.separator === 'powerline'
    ? parts.map((p) => ` ${p.text} `).join(POWERLINE_GLYPH)
    : parts.map((p) => p.text).join(separatorText(cfg))

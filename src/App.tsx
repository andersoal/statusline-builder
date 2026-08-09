import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Palette, SegmentList } from './components/Editor'
import { Inspector } from './components/Inspector'
import { OutputPanel } from './components/OutputPanel'
import { Preview } from './components/Preview'
import { Button, CopyButton, cx } from './components/ui'
import { LANGS } from './lib/i18n'
import { useLang } from './lib/lang-context'
import { PRESETS, decodeConfig, defaultConfig, encodeConfig, makeSegment } from './lib/presets'
import { usePublishedHeight, useScrolledPast } from './lib/sticky'
import type { Config, Segment, SegmentKind } from './lib/types'

const STORAGE_KEY = 'statusline-builder:config'
const PIN_STORAGE_KEY = 'statusline-builder:pin-preview'

/** How far the page scrolls before the header collapses out of the way. */
const COLLAPSE_AT = 24
const POWERLINE_TEXT = '#16181d'

/** Powerline draws text on a solid block, so a colour that reads well flat is unreadable there. */
function adaptToSeparator(cfg: Config, next: Config['separator']): Segment[] {
  const wasPowerline = cfg.separator === 'powerline'
  const isPowerline = next === 'powerline'
  if (wasPowerline === isPowerline) return cfg.segments

  if (isPowerline)
    return cfg.segments.map((s) =>
      s.fg === s.bg ? { ...s, fg: POWERLINE_TEXT, bg: s.fg } : s,
    )
  return cfg.segments.map((s) => (s.fg === POWERLINE_TEXT ? { ...s, fg: s.bg } : s))
}

const CONFIG_PARAM = 'c'

function loadInitialConfig(): Config {
  // ?c= is the current form. #c= is still read so links shared before the
  // switch keep working.
  const param = new URLSearchParams(window.location.search).get(CONFIG_PARAM)
  const hash = window.location.hash.replace(/^#c=/, '')
  for (const candidate of [param, hash]) {
    if (!candidate) continue
    const shared = decodeConfig(candidate)
    if (shared) return shared
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = decodeConfig(stored)
      if (parsed) return parsed
    }
  } catch {
    /* private mode — fall through to the default */
  }
  return defaultConfig()
}

function loadPinned(): boolean {
  try {
    return localStorage.getItem(PIN_STORAGE_KEY) === 'true'
  } catch {
    /* private mode — start unpinned */
    return false
  }
}

export default function App() {
  const { lang, setLang, t } = useLang()
  const [cfg, setCfg] = useState<Config>(loadInitialConfig)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [scenarioId, setScenarioId] = useState('typical')
  const [presetsOpen, setPresetsOpen] = useState(false)
  const [pinned, setPinned] = useState(loadPinned)
  const listRef = useRef<HTMLDivElement>(null)

  const headerRef = usePublishedHeight<HTMLElement>('--header-h')
  const previewRef = usePublishedHeight<HTMLDivElement>('--preview-h')
  const collapsed = useScrolledPast(COLLAPSE_AT, pinned)

  const togglePin = useCallback(() => setPinned((prev) => !prev), [])

  useEffect(() => {
    try {
      localStorage.setItem(PIN_STORAGE_KEY, String(pinned))
    } catch {
      /* storage unavailable — the choice lasts for this page only */
    }
  }, [pinned])

  const encoded = useMemo(() => encodeConfig(cfg), [cfg])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, encoded)
    } catch {
      /* storage unavailable — the URL still carries the config */
    }
  }, [encoded])

  const shareUrl = useMemo(
    () => `${window.location.origin}${window.location.pathname}?${CONFIG_PARAM}=${encoded}`,
    [encoded],
  )

  // Keep the address bar shareable without spamming history: copying the URL
  // straight out of the browser has to produce the same link as the button.
  useEffect(() => {
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}?${CONFIG_PARAM}=${encoded}`,
    )
  }, [encoded])

  const patchConfig = useCallback((patch: Partial<Config>) => {
    setCfg((prev) =>
      patch.separator && patch.separator !== prev.separator
        ? { ...prev, ...patch, segments: adaptToSeparator(prev, patch.separator) }
        : { ...prev, ...patch },
    )
  }, [])

  const addSegment = useCallback((kind: SegmentKind) => {
    setCfg((prev) => {
      const seg = makeSegment(kind)
      if (prev.separator === 'powerline') {
        seg.bg = seg.fg
        seg.fg = POWERLINE_TEXT
      }
      return { ...prev, segments: [...prev.segments, seg] }
    })
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [])

  const updateSegment = useCallback((next: Segment) => {
    setCfg((prev) => ({
      ...prev,
      segments: prev.segments.map((s) => (s.id === next.id ? next : s)),
    }))
  }, [])

  const selected = cfg.segments.find((s) => s.id === selectedId) ?? null

  return (
    <div className="min-h-screen flex flex-col">
      {/* Collapsing while pinned buys the pinned preview back the vertical space
          the header would otherwise hold — and dropping the title text helps the
          controls stay on one row on narrow screens. */}
      <header
        ref={headerRef}
        className="sticky top-0 z-20 border-b border-ink-800 bg-ink-950/90 backdrop-blur"
      >
        <div
          className={cx(
            'mx-auto max-w-[1600px] px-4 flex flex-wrap items-center gap-3',
            'transition-[padding] duration-200 ease-out',
            collapsed ? 'py-1.5' : 'py-3',
          )}
        >
          <div className="flex items-center gap-2.5 mr-auto min-w-0">
            <span
              className={cx(
                'grid place-items-center rounded-lg bg-brand text-ink-950 font-bold shrink-0',
                'transition-all duration-200 ease-out',
                collapsed ? 'h-7 w-7 text-sm' : 'h-8 w-8',
              )}
            >
              ✳
            </span>
            <div
              className={cx(
                'overflow-hidden whitespace-nowrap transition-all duration-200 ease-out',
                collapsed ? 'max-w-0 opacity-0' : 'max-w-64 opacity-100',
              )}
            >
              <h1 className="text-sm font-semibold text-ink-50 leading-tight">
                {t('app.title')}
              </h1>
              <p className="text-[11px] text-ink-400 leading-tight">{t('app.tagline')}</p>
            </div>
          </div>

          <div
            className="flex rounded-lg border border-ink-700 p-0.5"
            role="group"
            aria-label={t('app.language')}
          >
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLang(l.id)}
                className={cx(
                  'rounded-md px-2 text-xs font-medium transition-all duration-200',
                  collapsed ? 'h-7' : 'h-8',
                  lang === l.id
                    ? 'bg-ink-800 text-ink-50'
                    : 'text-ink-400 hover:text-ink-200',
                )}
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Button
              variant="outline"
              size={collapsed ? 'sm' : 'md'}
              onClick={() => setPresetsOpen((v) => !v)}
            >
              {t('app.presets')} ▾
            </Button>
            {presetsOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setPresetsOpen(false)} />
                <div className="absolute right-0 mt-1.5 z-20 w-72 rounded-xl border border-ink-800 bg-ink-900 p-1.5 shadow-2xl">
                  {PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setCfg(p.build())
                        setSelectedId(null)
                        setPresetsOpen(false)
                      }}
                      className="block w-full rounded-lg px-2.5 py-2 text-left hover:bg-ink-850"
                    >
                      <span className="block text-sm text-ink-50">{t(p.nameKey)}</span>
                      <span className="block text-[11px] text-ink-400">{t(p.descKey)}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <CopyButton text={shareUrl} label={t('app.shareLink')} variant="outline" />
          <a
            href="https://docs.claude.com/en/docs/claude-code/statusline"
            target="_blank"
            rel="noreferrer"
            className={cx(
              'inline-block overflow-hidden whitespace-nowrap text-xs text-ink-400',
              'underline underline-offset-4 hover:text-ink-50 transition-all duration-200 ease-out',
              collapsed ? 'max-w-0 opacity-0' : 'max-w-24 opacity-100',
            )}
          >
            {t('app.docs')}
          </a>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-4 flex flex-col gap-4">
        {/* Pinned, the preview sticks under the page header — at --header-h,
            which the header measures for itself so wrapping and collapsing keep
            the offset honest. The padding pair keeps an opaque strip either side
            so rows scroll behind it; the negative margins give that strip back
            to the surrounding gap. The cap stops a tall multi-line preview from
            taking the whole screen, tighter on phones where it matters most. */}
        <div
          ref={previewRef}
          className={cx(
            pinned && 'sticky top-[var(--header-h,3.5rem)] z-10 bg-ink-950',
            pinned && '-mt-4 pt-4 -mb-4 pb-4 overflow-y-auto',
            pinned && 'max-h-[60dvh] lg:max-h-[calc(100dvh_-_var(--header-h,3.5rem))]',
          )}
        >
          <Preview
            cfg={cfg}
            scenarioId={scenarioId}
            setScenarioId={setScenarioId}
            selectedId={selectedId}
            onSelect={setSelectedId}
            pinned={pinned}
            onTogglePin={togglePin}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-12 items-start">
          {/* Pinned, the preview eats into what the palette can claim, or its
              top scrolls away behind the frozen panel. */}
          <div
            className={cx(
              'lg:col-span-3 min-w-0 flex flex-col max-h-[32rem]',
              pinned
                ? 'lg:max-h-[calc(100dvh_-_var(--header-h,3.5rem)_-_var(--preview-h,0px))]'
                : 'lg:max-h-[calc(100vh-11rem)]',
            )}
          >
            <Palette cfg={cfg} onAdd={addSegment} />
          </div>

          <div className="lg:col-span-5 min-w-0 flex flex-col gap-4">
            <div ref={listRef} className="flex flex-col max-h-[22rem] min-w-0">
              <SegmentList
                cfg={cfg}
                scenarioId={scenarioId}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onChange={(segments) => setCfg((prev) => ({ ...prev, segments }))}
              />
            </div>
            <OutputPanel cfg={cfg} />
          </div>

          <div className="lg:col-span-4 min-w-0">
            <Inspector
              cfg={cfg}
              segment={selected}
              onSegmentChange={updateSegment}
              onConfigChange={patchConfig}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-ink-800 py-6 text-center text-xs text-ink-600">
        {t('app.footer.privacy')}{' '}
        <a
          className="underline underline-offset-4 hover:text-ink-400"
          href="https://docs.claude.com/en/docs/claude-code/statusline"
          target="_blank"
          rel="noreferrer"
        >
          {t('app.footer.spec')}
        </a>
        .
      </footer>
    </div>
  )
}

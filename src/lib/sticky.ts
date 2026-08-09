import { useEffect, useRef, useState } from 'react'

/**
 * Publishes an element's height as a CSS variable on :root.
 *
 * Sticky offsets below the header can't be a constant: the header wraps to two
 * or three rows on narrow screens and collapses on scroll. A ResizeObserver
 * fires through a CSS transition too, so the offset follows the animation
 * rather than jumping at the end of it.
 */
export function usePublishedHeight<T extends HTMLElement>(cssVar: string) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const publish = () =>
      document.documentElement.style.setProperty(
        cssVar,
        `${el.getBoundingClientRect().height}px`,
      )
    publish()
    const observer = new ResizeObserver(publish)
    observer.observe(el)
    return () => {
      observer.disconnect()
      document.documentElement.style.removeProperty(cssVar)
    }
  }, [cssVar])

  return ref
}

/**
 * Whether the page is scrolled past `threshold`, with hysteresis: collapsing
 * the header shortens the page, which without the lower release point can
 * scroll the trigger back out from under itself and oscillate.
 */
export function useScrolledPast(threshold: number, enabled: boolean) {
  const [past, setPast] = useState(false)

  useEffect(() => {
    if (!enabled) {
      setPast(false)
      return
    }
    const onScroll = () =>
      setPast((prev) => window.scrollY > (prev ? threshold / 2 : threshold))
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold, enabled])

  return past
}

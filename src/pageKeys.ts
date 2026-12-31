import { useEffect } from 'react'

/** Index of the chapter at the top of the window, null above the first one. At the end of the page it is the last
 * chapter, which can be too short to reach the top. */
export function chapterAt(tops: readonly number[], atEnd: boolean): number | null {
  if (atEnd) return tops.length - 1
  const n = tops.filter((y) => y <= 40).length
  return n === 0 ? null : n - 1
}

/** Left / Right: the previous or next chapter ('top' past either end). H: top of the page. L: the other language. */
export function pageKey(key: string, at: number | null, count: number): number | 'top' | 'lang' | null {
  const k = key.toLowerCase()
  if (k === 'l') return 'lang'
  if (k === 'h') return 'top'
  if (k === 'arrowright') return at === null ? 0 : at + 1 < count ? at + 1 : 'top'
  if (k === 'arrowleft') return at === null ? null : at > 0 ? at - 1 : 'top'
  return null
}

/** A slider that has the focus keeps its own arrow keys; Escape takes the focus away from it. */
export function usePageKeys(ids: readonly string[], switchLang: () => void) {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      const el = e.target instanceof HTMLElement ? e.target : null
      if (el?.closest('input')) {
        if (e.key === 'Escape') el.blur()
        return
      }
      const sections = ids.map((id) => document.getElementById(id)!)
      const page = document.documentElement
      const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= page.scrollHeight - 2
      const to = pageKey(e.key, chapterAt(sections.map((s) => s.getBoundingClientRect().top), atEnd), ids.length)
      if (to === null) return
      e.preventDefault()
      if (to === 'lang') switchLang()
      else if (to === 'top') {
        history.replaceState(null, '', location.pathname + location.search)
        window.scrollTo(0, 0)
      } else {
        history.replaceState(null, '', `#${ids[to]}`)
        sections[to].scrollIntoView()
      }
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  })
}

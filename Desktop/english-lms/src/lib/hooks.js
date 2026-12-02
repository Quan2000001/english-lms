import { useEffect, useRef } from 'react'

/** Gọi handler khi click ra ngoài phần tử ref. */
export function useClickOutside(handler, active = true) {
  const ref = useRef(null)
  useEffect(() => {
    if (!active) return
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) handler() }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [handler, active])
  return ref
}

export function useDocumentTitle(title) {
  useEffect(() => {
    const prev = document.title
    document.title = title ? `${title} | EnglishHub` : 'EnglishHub | Learning Management System'
    return () => { document.title = prev }
  }, [title])
}

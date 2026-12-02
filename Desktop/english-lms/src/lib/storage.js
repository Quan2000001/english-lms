import { useEffect, useState } from 'react'

// Mọi khóa LocalStorage của ứng dụng đều có tiền tố này để dễ xóa khi reset dữ liệu demo.
const PREFIX = 'englishhub:'

export function readKey(key, fallback, store = localStorage) {
  try {
    const raw = store.getItem(PREFIX + key)
    return raw == null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function writeKey(key, value, store = localStorage) {
  try {
    if (value === undefined || value === null) store.removeItem(PREFIX + key)
    else store.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    /* storage đầy hoặc bị chặn: bỏ qua, ứng dụng vẫn chạy với state trong bộ nhớ */
  }
}

export function clearAppStorage() {
  for (const store of [localStorage, sessionStorage]) {
    try {
      Object.keys(store).filter((k) => k.startsWith(PREFIX)).forEach((k) => store.removeItem(k))
    } catch { /* ignore */ }
  }
  try { localStorage.removeItem('english-hub-state-v1') } catch { /* bản MVP cũ */ }
}

/** useState có lưu xuống LocalStorage theo `key`. */
export function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => {
    const stored = readKey(key, undefined)
    if (stored !== undefined) return stored
    return typeof initial === 'function' ? initial() : initial
  })
  useEffect(() => { writeKey(key, value) }, [key, value])
  return [value, setValue]
}

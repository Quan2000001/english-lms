import { useCallback, useEffect, useRef, useState } from 'react'

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window

/** Phát âm tiếng Anh bằng Web Speech API của trình duyệt. Trả về false nếu không hỗ trợ. */
export function speak(text, { rate = 0.9 } = {}) {
  if (!canSpeak()) return false
  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = 'en-US'
  utter.rate = rate
  const voice = window.speechSynthesis.getVoices().find((v) => v.lang?.startsWith('en'))
  if (voice) utter.voice = voice
  window.speechSynthesis.speak(utter)
  return true
}

/** Ghi âm bằng MediaRecorder. Trả về trạng thái, thời lượng, URL bản ghi và lỗi (nếu có). */
export function useRecorder(maxSeconds = 120) {
  const [status, setStatus] = useState('idle') // idle | recording | done | error
  const [seconds, setSeconds] = useState(0)
  const [audioUrl, setAudioUrl] = useState(null)
  const [error, setError] = useState('')
  const recorder = useRef(null)
  const stream = useRef(null)
  const timer = useRef(null)
  const chunks = useRef([])

  const cleanup = useCallback(() => {
    clearInterval(timer.current)
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
  }, [])

  const stop = useCallback(() => {
    if (recorder.current?.state === 'recording') recorder.current.stop()
    cleanup()
  }, [cleanup])

  const start = useCallback(async () => {
    setError('')
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setStatus('error')
      setError('Trình duyệt không hỗ trợ ghi âm. Hãy thử Chrome, Edge hoặc Safari bản mới.')
      return
    }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true })
      chunks.current = []
      const rec = new MediaRecorder(stream.current)
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data)
      rec.onstop = () => {
        const blob = new Blob(chunks.current, { type: rec.mimeType || 'audio/webm' })
        setAudioUrl((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(blob) })
        setStatus('done')
      }
      recorder.current = rec
      rec.start()
      setSeconds(0)
      setStatus('recording')
      timer.current = setInterval(() => setSeconds((s) => s + 1), 1000)
    } catch (err) {
      cleanup()
      setStatus('error')
      setError(err?.name === 'NotAllowedError'
        ? 'Bạn chưa cho phép truy cập micro. Hãy bật quyền micro cho trang này rồi thử lại.'
        : 'Không tìm thấy micro hoặc micro đang được ứng dụng khác sử dụng.')
    }
  }, [cleanup])

  const reset = useCallback(() => {
    stop()
    setAudioUrl((old) => { if (old) URL.revokeObjectURL(old); return null })
    setSeconds(0)
    setStatus('idle')
  }, [stop])

  useEffect(() => { if (status === 'recording' && seconds >= maxSeconds) stop() }, [seconds, status, maxSeconds, stop])
  useEffect(() => () => { stop() }, [stop])

  return { status, seconds, audioUrl, error, start, stop, reset }
}

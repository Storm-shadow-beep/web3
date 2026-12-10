import { useEffect } from 'react'
import { Check } from 'lucide-react'

export function Toast({ toast, onDone }) {
  useEffect(() => {
    if (!toast) return undefined

    const timeout = window.setTimeout(onDone, 2400)
    return () => window.clearTimeout(timeout)
  }, [toast, onDone])

  if (!toast) return null

  return (
    <div className="toast" role="status" aria-live="polite">
      <Check size={15} />
      {toast.message}
    </div>
  )
}

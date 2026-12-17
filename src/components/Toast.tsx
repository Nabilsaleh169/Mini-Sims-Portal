import { useEffect } from 'react'

export default function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(onClose, 4000)
    return () => clearTimeout(timer)
  }, [message])

  // The live region stays on the page so screen readers announce new messages.
  return (
    <div role="status" className="fixed right-4 bottom-4 max-w-xs">
      {message && <p className="rounded bg-slate-900 px-4 py-3 text-white shadow-lg">{message}</p>}
    </div>
  )
}

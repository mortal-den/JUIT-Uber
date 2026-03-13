export default function Toast({ message, type = 'info', onClose }) {
  if (!message) return null

  const toneClasses = {
    info: 'border-[#2a2a2a] bg-[#1a1a1a] text-white',
    success: 'border-[#14532d] bg-[#0f1f14] text-[#86efac]',
    error: 'border-[#7f1d1d] bg-[#2a1111] text-[#fca5a5]'
  }

  return (
    <div
      className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 shadow-lg ${toneClasses[type] ?? toneClasses.info}`}
      role="alert"
      aria-live="assertive"
    >
      <p className="text-sm leading-5">{message}</p>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 text-xs font-medium text-[#888888] transition hover:text-white"
          aria-label="Close message"
        >
          Close
        </button>
      ) : null}
    </div>
  )
}

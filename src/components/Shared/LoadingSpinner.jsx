export default function LoadingSpinner({
  fullScreen = false,
  label = 'Loading...'
}) {
  return (
    <div
      className={
        fullScreen
          ? 'flex min-h-screen items-center justify-center bg-[#0a0a0a] px-4 text-white'
          : 'flex w-full items-center justify-center py-8 text-white'
      }
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#2a2a2a] border-t-[#FF6B00]" />
        <p className="text-sm text-[#888888]">{label}</p>
      </div>
    </div>
  )
}

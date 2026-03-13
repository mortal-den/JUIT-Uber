export default function LiveDot({ className = '' }) {
  return (
    <>
      <style>
        {`
          @keyframes juituber-pulse {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.5; transform: scale(0.8); }
          }
        `}
      </style>
      <span
        className={`inline-block h-2.5 w-2.5 rounded-full bg-[#22c55e] ${className}`}
        style={{ animation: 'juituber-pulse 1.4s ease-in-out infinite' }}
        aria-hidden="true"
      />
    </>
  )
}

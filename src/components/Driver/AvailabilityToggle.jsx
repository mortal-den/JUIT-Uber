export default function AvailabilityToggle({
  isAvailable,
  activeRide,
  loading = false,
  onToggle
}) {
  const handleChange = () => {
    if (loading) return
    onToggle?.(!isAvailable)
  }

  return (
    <section className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-5 text-white shadow-lg">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FF6B00]">
            Availability
          </p>
          <h2 className="mt-2 text-xl font-semibold">
            {isAvailable ? 'You are on duty' : 'You are off duty'}
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#888888]">
            {activeRide
              ? 'Finish your current ride before going off duty.'
              : 'Switch on to receive new ride requests for your vehicle type.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleChange}
          disabled={loading}
          className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition ${
            isAvailable
              ? 'border-[#22c55e] bg-[#14532d]'
              : 'border-[#2a2a2a] bg-[#111111]'
          } disabled:cursor-not-allowed disabled:opacity-60`}
          aria-pressed={isAvailable}
          aria-label={isAvailable ? 'Go off duty' : 'Go on duty'}
        >
          <span
            className={`inline-block h-6 w-6 rounded-full bg-white transition ${
              isAvailable ? 'translate-x-7' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
    </section>
  )
}

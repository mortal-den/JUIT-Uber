import { getFare } from '../../lib/fares'

export default function RideRequests({
  requests = [],
  accepting,
  onAccept
}) {
  if (!requests.length) {
    return (
      <section className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-6 text-center text-white shadow-lg">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#111111] text-2xl">
          🚕
        </div>
        <h2 className="mt-4 text-lg font-semibold">No incoming requests right now</h2>
        <p className="mt-2 text-sm leading-6 text-[#888888]">
          Stay on duty and new student ride requests will appear here.
        </p>
      </section>
    )
  }

  return (
    <section className="space-y-3">
      {requests.map((ride) => (
        <article
          key={ride.id}
          className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-5 text-white shadow-lg"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Student</p>
              <p className="mt-1 text-sm font-medium text-white">
                {ride.users?.name ?? 'Student'}
              </p>
            </div>
            <div className="rounded-full bg-[#92400e] px-3 py-1 text-xs font-semibold text-[#fcd34d]">
              Requested
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-[#2a2a2a] bg-[#111111] p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Route</p>
            <p className="mt-1 text-sm font-medium text-white">
              {ride.pickup_location} to {ride.drop_location}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl border border-[#2a2a2a] bg-[#111111] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Vehicle</p>
              <p className="mt-1 capitalize text-white">{ride.vehicle_type}</p>
            </div>
            <div className="rounded-2xl border border-[#2a2a2a] bg-[#111111] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Fare</p>
              <p className="mt-1 text-white">Rs {getFare(ride.vehicle_type)}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAccept?.(ride.id)}
            className="mt-4 w-full rounded-2xl bg-[#FF6B00] px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
            disabled={accepting === ride.id}
          >
            {accepting === ride.id ? 'Accepting...' : 'Accept ride'}
          </button>
        </article>
      ))}
    </section>
  )
}

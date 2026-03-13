import { getFare } from '../../lib/fares'

const formatTime = (value) => {
  if (!value) return 'Time unavailable'

  return new Date(value).toLocaleString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    day: 'numeric',
    month: 'short'
  })
}

export default function Earnings({ rides = [] }) {
  const totalEarned = rides.reduce((sum, ride) => sum + getFare(ride.vehicle_type), 0)

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-5 text-white shadow-lg">
          <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Rides today</p>
          <p className="mt-2 text-2xl font-semibold">{rides.length}</p>
        </div>
        <div className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-5 text-white shadow-lg">
          <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Earned today</p>
          <p className="mt-2 text-2xl font-semibold">Rs {totalEarned}</p>
        </div>
      </div>

      {!rides.length ? (
        <div className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-6 text-center text-white shadow-lg">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#111111] text-2xl">
            💸
          </div>
          <h2 className="mt-4 text-lg font-semibold">No completed rides today</h2>
          <p className="mt-2 text-sm leading-6 text-[#888888]">
            Your finished rides will appear here after you complete them.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {rides.map((ride) => (
            <article
              key={ride.id}
              className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-5 text-white shadow-lg"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Completed</p>
                  <p className="mt-1 text-sm font-medium text-white">
                    {formatTime(ride.completed_at)}
                  </p>
                </div>
                <div className="rounded-full bg-[#14532d] px-3 py-1 text-xs font-semibold text-[#86efac]">
                  Rs {getFare(ride.vehicle_type)}
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-[#2a2a2a] bg-[#111111] p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Route</p>
                <p className="mt-1 text-sm font-medium text-white">
                  {ride.pickup_location} to {ride.drop_location}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

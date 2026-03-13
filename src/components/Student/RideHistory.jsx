import { getFare } from '../../lib/fares'
import StatusBadge from '../Shared/StatusBadge'

const formatDate = (value) => {
  if (!value) return 'Date unavailable'

  return new Date(value).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  })
}

export default function RideHistory({ rides = [] }) {
  if (!rides.length) {
    return (
      <section className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-6 text-center text-white shadow-lg">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#111111] text-2xl">
          🛺
        </div>
        <h2 className="mt-4 text-lg font-semibold">No rides yet. Book your first ride!</h2>
        <p className="mt-2 text-sm leading-6 text-[#888888]">
          Your completed rides will appear here once you finish a trip.
        </p>
      </section>
    )
  }

  return (
    <section className="space-y-3">
      {rides.map((ride) => (
        <article
          key={ride.id}
          className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-5 text-white shadow-lg"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Completed on</p>
              <p className="mt-1 text-sm font-medium text-white">{formatDate(ride.completed_at)}</p>
            </div>
            <StatusBadge status="completed" />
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

          <div className="mt-4 rounded-2xl border border-[#2a2a2a] bg-[#111111] p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Driver</p>
            <p className="mt-1 text-sm font-medium text-white">
              {ride.drivers?.users?.name ?? 'Driver unavailable'}
            </p>
            <p className="mt-1 text-sm text-[#888888]">
              {ride.drivers?.vehicle_number ?? 'Vehicle number unavailable'}
            </p>
          </div>
        </article>
      ))}
    </section>
  )
}

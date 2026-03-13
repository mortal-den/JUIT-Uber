import { getFare } from '../../lib/fares'
import StatusBadge from '../Shared/StatusBadge'

const STATUS_COPY = {
  accepted: 'Head to the pickup point and meet the student.',
  in_progress: 'Ride is currently in progress.'
}

export default function ActiveRideCard({ ride, completing = false, onComplete }) {
  return (
    <section className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-5 text-white shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FF6B00]">
            Active Ride
          </p>
          <h2 className="mt-2 text-xl font-semibold">
            {ride.users?.name ?? 'Student assigned'}
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#888888]">
            {STATUS_COPY[ride.status] ?? 'Stay with this ride until it is completed.'}
          </p>
        </div>
        <StatusBadge status={ride.status} />
      </div>

      <div className="mt-5 rounded-2xl border border-[#2a2a2a] bg-[#111111] p-4">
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
        onClick={onComplete}
        disabled={completing}
        className="mt-5 w-full rounded-2xl bg-[#FF6B00] px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
      >
        {completing ? 'Completing ride...' : 'Complete ride'}
      </button>
    </section>
  )
}

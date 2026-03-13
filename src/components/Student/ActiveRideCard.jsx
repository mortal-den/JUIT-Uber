import { supabase } from '../../lib/supabase'
import { getFare } from '../../lib/fares'
import StatusBadge from '../Shared/StatusBadge'

const STATUS_COPY = {
  requested: 'Looking for a driver...',
  accepted: 'Driver is on the way!',
  in_progress: 'Ride in progress...'
}

export default function ActiveRideCard({ ride, showToast, onCancelled }) {
  const handleCancel = async () => {
    const { error } = await supabase
      .from('rides')
      .update({ status: 'cancelled' })
      .eq('id', ride.id)
      .eq('status', 'requested')

    if (error) {
      showToast?.('Could not cancel ride. Please try again.', 'error')
      return
    }

    showToast?.('Ride cancelled.', 'success')
    onCancelled?.()
  }

  return (
    <section className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-5 text-white shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FF6B00]">
            Active Ride
          </p>
          <h2 className="mt-2 text-xl font-semibold">{STATUS_COPY[ride.status] ?? 'Ride update'}</h2>
        </div>
        <StatusBadge status={ride.status} />
      </div>

      <div className="mt-5 rounded-2xl border border-[#2a2a2a] bg-[#111111] p-4">
        <div className="space-y-3">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Route</p>
            <p className="mt-1 text-sm font-medium text-white">
              {ride.pickup_location} to {ride.drop_location}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Vehicle</p>
              <p className="mt-1 capitalize text-white">{ride.vehicle_type}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Fare</p>
              <p className="mt-1 text-white">Rs {getFare(ride.vehicle_type)}</p>
            </div>
          </div>
        </div>
      </div>

      {ride.status === 'accepted' || ride.status === 'in_progress' ? (
        <div className="mt-4 rounded-2xl border border-[#2a2a2a] bg-[#111111] p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Driver</p>
          <p className="mt-1 text-sm font-medium text-white">
            {ride.drivers?.users?.name ?? 'Driver assigned'}
          </p>
          <p className="mt-1 text-sm text-[#888888]">
            {ride.drivers?.vehicle_number ?? 'Vehicle number unavailable'}
          </p>
        </div>
      ) : null}

      {ride.status === 'requested' ? (
        <button
          type="button"
          onClick={handleCancel}
          className="mt-5 w-full rounded-2xl bg-[#7f1d1d] px-4 py-3 text-sm font-semibold text-[#fca5a5] transition"
        >
          Cancel ride
        </button>
      ) : null}
    </section>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

export default function DriverProfile({ userProfile, driverProfile, session }) {
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    await supabase.auth.signOut()
    navigate('/', { replace: true })
  }

  return (
    <section className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-5 text-white shadow-lg">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FF6B00]">
        Profile
      </p>
      <h2 className="mt-2 text-xl font-semibold">{userProfile?.name ?? 'Driver'}</h2>
      <p className="mt-2 text-sm text-[#888888]">
        {session?.user?.email ?? 'Email unavailable'}
      </p>

      <div className="mt-5 space-y-3">
        <div className="rounded-2xl border border-[#2a2a2a] bg-[#111111] p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Vehicle type</p>
          <p className="mt-1 capitalize text-white">{driverProfile?.vehicle_type ?? 'Unknown'}</p>
        </div>
        <div className="rounded-2xl border border-[#2a2a2a] bg-[#111111] p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Vehicle number</p>
          <p className="mt-1 text-white">{driverProfile?.vehicle_number ?? 'Unavailable'}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-5 w-full rounded-2xl bg-[#111111] px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
        disabled={loggingOut}
      >
        {loggingOut ? 'Logging out...' : 'Logout'}
      </button>
    </section>
  )
}

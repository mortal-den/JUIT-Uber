import { useEffect, useState } from 'react'
import ActiveRideCard from './ActiveRideCard'
import BookingForm from './BookingForm'
import RideHistory from './RideHistory'
import StudentProfile from './StudentProfile'
import LiveDot from '../Shared/LiveDot'
import LoadingSpinner from '../Shared/LoadingSpinner'
import Navbar from '../Shared/Navbar'
import Toast from '../Shared/Toast'
import { supabase } from '../../lib/supabase'

export default function StudentDashboard({ session }) {
  const user = session?.user
  const [activeTab, setActiveTab] = useState('home')
  const [profile, setProfile] = useState(null)
  const [activeRide, setActiveRide] = useState(null)
  const [history, setHistory] = useState([])
  const [availability, setAvailability] = useState({ auto: 0, cab: 0 })
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState({ message: '', type: 'info' })

  const showToast = (message, type = 'info') => {
    setToast({ message, type })
  }

  const hideToast = () => {
    setToast({ message: '', type: 'info' })
  }

  useEffect(() => {
    if (!toast.message) return undefined

    const timeout = setTimeout(() => {
      hideToast()
    }, 3000)

    return () => clearTimeout(timeout)
  }, [toast.message])

  const refetchHistory = async () => {
    if (!user?.id) return

    const { data } = await supabase
      .from('rides')
      .select('*, drivers(vehicle_number, users(name))')
      .eq('student_id', user.id)
      .eq('status', 'completed')
      .order('completed_at', { ascending: false })

    setHistory(data ?? [])
  }

  const loadDashboard = async () => {
    if (!user?.id) return

    setLoading(true)

    const [{ data: userProfile }, { data: ride }, { data: availableDrivers }] = await Promise.all([
      supabase.from('users').select('*').eq('id', user.id).maybeSingle(),
      supabase
        .from('rides')
        .select('*, drivers(vehicle_number, users(name))')
        .eq('student_id', user.id)
        .in('status', ['requested', 'accepted', 'in_progress'])
        .maybeSingle(),
      supabase.from('drivers').select('vehicle_type')
    ])

    const autosAvailable =
      availableDrivers?.filter((driver) => driver.vehicle_type === 'auto').length ?? 0
    const cabsAvailable =
      availableDrivers?.filter((driver) => driver.vehicle_type === 'cab').length ?? 0

    setProfile(userProfile ?? null)
    setActiveRide(ride ?? null)
    setAvailability({ auto: autosAvailable, cab: cabsAvailable })

    await refetchHistory()
    setLoading(false)
  }

  useEffect(() => {
    loadDashboard()
  }, [user?.id])

  useEffect(() => {
    if (!user?.id) return undefined

    const channel = supabase
      .channel(`student-rides-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'rides',
          filter: `student_id=eq.${user.id}`
        },
        async (payload) => {
          if (payload.eventType === 'DELETE') {
            setActiveRide(null)
            return
          }

          const { data } = await supabase
            .from('rides')
            .select('*, drivers(vehicle_number, users(name))')
            .eq('student_id', user.id)
            .in('status', ['requested', 'accepted', 'in_progress'])
            .maybeSingle()

          setActiveRide(data ?? null)

          const status = payload.new?.status
          if (status === 'accepted') showToast('Driver found! On the way.', 'success')
          if (status === 'in_progress') showToast('Ride started!', 'success')
          if (status === 'completed') {
            showToast('Ride completed!', 'success')
            refetchHistory()
          }
          if (status === 'cancelled') showToast('Ride was cancelled.', 'error')
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user?.id])

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading your dashboard..." />
  }

  const navItems = [
    { key: 'home', label: 'Home', icon: 'Home' },
    { key: 'history', label: 'History', icon: 'Trips' },
    { key: 'profile', label: 'Profile', icon: 'You' }
  ]

  return (
    <main className="min-h-screen bg-[#0a0a0a] px-4 py-6 text-white">
      <div className="mx-auto max-w-[375px] space-y-4 pb-24">
        <header className="rounded-[28px] border border-[#2a2a2a] bg-gradient-to-br from-[#1a1a1a] to-[#111111] p-5 shadow-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#FF6B00]">
            JUITUber
          </p>
          <h1 className="mt-3 text-2xl font-semibold">Hello {profile?.name ?? 'there'}!</h1>
          <p className="mt-2 text-sm leading-6 text-[#888888]">
            Fixed-price rides from campus to the city, coordinated in real time.
          </p>
        </header>

        {toast.message ? (
          <Toast message={toast.message} type={toast.type} onClose={hideToast} />
        ) : null}

        {activeTab === 'home' ? (
          <>
            <section className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-5 text-white shadow-lg">
              <div className="flex items-center gap-2">
                <LiveDot />
                <p className="text-sm font-medium text-white">Available near College Gate</p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-[#2a2a2a] bg-[#111111] p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Autos</p>
                  <p className="mt-2 text-lg font-semibold text-white">
                    {availability.auto > 0 ? availability.auto : '~8 min'}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#2a2a2a] bg-[#111111] p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#555555]">Cabs</p>
                  <p className="mt-2 text-lg font-semibold text-white">
                    {availability.cab > 0 ? availability.cab : '~8 min'}
                  </p>
                </div>
              </div>
            </section>

            {activeRide ? (
              <ActiveRideCard
                ride={activeRide}
                showToast={showToast}
                onCancelled={() => setActiveRide(null)}
              />
            ) : (
              <BookingForm user={user} showToast={showToast} />
            )}
          </>
        ) : null}

        {activeTab === 'history' ? <RideHistory rides={history} /> : null}

        {activeTab === 'profile' ? (
          <StudentProfile profile={profile} session={session} />
        ) : null}
      </div>

      <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a] to-transparent px-4 pb-4 pt-8">
        <Navbar items={navItems} activeTab={activeTab} onChange={setActiveTab} />
      </div>
    </main>
  )
}

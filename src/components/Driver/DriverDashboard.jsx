import { useEffect, useState } from 'react'
import ActiveRideCard from './ActiveRideCard'
import AvailabilityToggle from './AvailabilityToggle'
import DriverProfile from './DriverProfile'
import Earnings from './Earnings'
import RideRequests from './RideRequests'
import LoadingSpinner from '../Shared/LoadingSpinner'
import Navbar from '../Shared/Navbar'
import Toast from '../Shared/Toast'
import { isDuplicateError } from '../../lib/errors'
import { supabase } from '../../lib/supabase'

export default function DriverDashboard({ session }) {
  const user = session?.user
  const [activeTab, setActiveTab] = useState('home')
  const [userProfile, setUserProfile] = useState(null)
  const [driverProfile, setDriverProfile] = useState(null)
  const [activeRide, setActiveRide] = useState(null)
  const [requests, setRequests] = useState([])
  const [todayRides, setTodayRides] = useState([])
  const [isAvailable, setIsAvailable] = useState(false)
  const [loading, setLoading] = useState(true)
  const [accepting, setAccepting] = useState(null)
  const [completing, setCompleting] = useState(false)
  const [toggleLoading, setToggleLoading] = useState(false)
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

  useEffect(() => {
    if (
      typeof Notification !== 'undefined' &&
      Notification.permission === 'default' &&
      window.isSecureContext
    ) {
      Notification.requestPermission().catch(() => {})
    }
  }, [])

  const refetchRequests = async (profile = driverProfile, available = isAvailable) => {
    if (!profile?.id || !available) {
      setRequests([])
      return
    }

    const { data } = await supabase
      .from('rides')
      .select('*, users(name)')
      .eq('status', 'requested')
      .is('driver_id', null)
      .eq('vehicle_type', profile.vehicle_type)
      .order('created_at', { ascending: true })

    setRequests(data ?? [])
  }

  const refetchActiveRide = async (profile = driverProfile) => {
    if (!profile?.id) {
      setActiveRide(null)
      return
    }

    const { data } = await supabase
      .from('rides')
      .select('*, users(name)')
      .eq('driver_id', profile.id)
      .in('status', ['accepted', 'in_progress'])
      .maybeSingle()

    setActiveRide(data ?? null)
    return data ?? null
  }

  const refetchTodayRides = async (profile = driverProfile) => {
    if (!profile?.id) {
      setTodayRides([])
      return
    }

    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)

    const { data } = await supabase
      .from('rides')
      .select('id, vehicle_type, completed_at, pickup_location, drop_location')
      .eq('driver_id', profile.id)
      .eq('status', 'completed')
      .gte('completed_at', todayStart.toISOString())

    setTodayRides(data ?? [])
  }

  useEffect(() => {
    let cancelled = false

    const loadDashboard = async () => {
      if (!user?.id) return

      setLoading(true)

      const { data: nextUserProfile } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()

      const { data: nextDriverProfile } = await supabase
        .from('drivers')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (cancelled) return

      setUserProfile(nextUserProfile ?? null)
      setDriverProfile(nextDriverProfile ?? null)
      setIsAvailable(nextDriverProfile?.is_available ?? false)

      const [ride] = await Promise.all([
        refetchActiveRide(nextDriverProfile),
        refetchRequests(nextDriverProfile, nextDriverProfile?.is_available ?? false),
        refetchTodayRides(nextDriverProfile)
      ])

      if (!cancelled) {
        if (ride) {
          showToast('You have an active ride from your last session.', 'info')
        }
        setLoading(false)
      }
    }

    loadDashboard()

    return () => {
      cancelled = true
    }
  }, [user?.id])

  useEffect(() => {
    if (!driverProfile?.id || !driverProfile?.vehicle_type) return undefined

    const channel = supabase
      .channel(`driver-rides-${driverProfile.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'rides',
          filter: `vehicle_type=eq.${driverProfile.vehicle_type}`
        },
        (payload) => {
          if (payload.new?.status === 'requested') {
            refetchRequests(driverProfile, isAvailable)

            if (
              typeof Notification !== 'undefined' &&
              Notification.permission === 'granted' &&
              window.isSecureContext
            ) {
              try {
                new Notification('JUITUber - New Ride Request', {
                  body: `${payload.new.pickup_location} to ${payload.new.drop_location}`
                })
              } catch (_) {}
            }
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'rides',
          filter: `driver_id=eq.${driverProfile.id}`
        },
        () => {
          refetchActiveRide(driverProfile)
          refetchRequests(driverProfile, isAvailable)
          refetchTodayRides(driverProfile)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [driverProfile?.id, driverProfile?.vehicle_type, isAvailable])

  const handleAccept = async (rideId) => {
    if (!driverProfile?.id) return

    setAccepting(rideId)

    const { data: updated, error } = await supabase
      .from('rides')
      .update({ driver_id: driverProfile.id, status: 'accepted' })
      .eq('id', rideId)
      .eq('status', 'requested')
      .is('driver_id', null)
      .select()

    if (error || !updated || updated.length === 0) {
      if (isDuplicateError(error)) {
        showToast('You already have an active ride.', 'error')
      } else {
        showToast('Ride already taken. Refreshing...', 'error')
      }

      await refetchRequests()
      setAccepting(null)
      return
    }

    await supabase.from('drivers').update({ is_available: false }).eq('id', driverProfile.id)
    setIsAvailable(false)
    await refetchActiveRide()
    await refetchRequests(driverProfile, false)
    showToast('Ride accepted.', 'success')
    setAccepting(null)
  }

  const handleComplete = async () => {
    if (!activeRide || !driverProfile?.id) return

    setCompleting(true)

    const { error } = await supabase
      .from('rides')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString()
      })
      .eq('id', activeRide.id)

    if (!error) {
      await supabase.from('drivers').update({ is_available: true }).eq('id', driverProfile.id)
      setIsAvailable(true)
      setActiveRide(null)
      await refetchRequests(driverProfile, true)
      await refetchTodayRides()
      showToast('Ride completed!', 'success')
    } else {
      showToast('Could not complete ride. Please try again.', 'error')
    }

    setCompleting(false)
  }

  const handleToggle = async (newValue) => {
    if (!driverProfile?.id) return

    if (!newValue && activeRide) {
      showToast('Complete your active ride before going off duty.', 'error')
      return
    }

    setToggleLoading(true)
    await supabase.from('drivers').update({ is_available: newValue }).eq('id', driverProfile.id)
    setIsAvailable(newValue)
    await refetchRequests(driverProfile, newValue)
    setToggleLoading(false)
  }

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading driver dashboard..." />
  }

  const navItems = [
    { key: 'home', label: 'Home', icon: 'Home' },
    { key: 'earnings', label: 'Earnings', icon: 'Cash' },
    { key: 'profile', label: 'Profile', icon: 'You' }
  ]

  return (
    <main className="min-h-screen bg-[#0a0a0a] px-4 py-6 text-white">
      <div className="mx-auto max-w-[375px] space-y-4 pb-24">
        {activeRide ? (
          <div className="rounded-2xl bg-[#2b1708] px-4 py-3 text-center text-sm text-[#fcd34d]">
            You have an active ride from your last session.
          </div>
        ) : null}

        {typeof Notification === 'undefined' || !window.isSecureContext ? (
          <div className="rounded-2xl border border-[#2a2a2a] bg-[#1a1a1a] px-4 py-3 text-center text-xs text-yellow-500">
            Tip: Open on HTTPS to enable ride request notifications
          </div>
        ) : null}

        <header className="rounded-[28px] border border-[#2a2a2a] bg-gradient-to-br from-[#1a1a1a] to-[#111111] p-5 shadow-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#FF6B00]">
            JUITUber Driver
          </p>
          <h1 className="mt-3 text-2xl font-semibold">Hello {userProfile?.name ?? 'Driver'}!</h1>
          <p className="mt-2 text-sm leading-6 text-[#888888]">
            Manage requests, stay available, and track today&apos;s earnings.
          </p>
        </header>

        {toast.message ? (
          <Toast message={toast.message} type={toast.type} onClose={hideToast} />
        ) : null}

        {activeTab === 'home' ? (
          <>
            <AvailabilityToggle
              isAvailable={isAvailable}
              activeRide={activeRide}
              loading={toggleLoading}
              onToggle={handleToggle}
            />

            {activeRide ? (
              <ActiveRideCard
                ride={activeRide}
                completing={completing}
                onComplete={handleComplete}
              />
            ) : null}

            {isAvailable && !activeRide ? (
              <RideRequests
                requests={requests}
                accepting={accepting}
                onAccept={handleAccept}
              />
            ) : null}

            {!isAvailable && !activeRide ? (
              <section className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-6 text-center text-white shadow-lg">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#111111] text-2xl">
                  📴
                </div>
                <h2 className="mt-4 text-lg font-semibold">You are currently off duty</h2>
                <p className="mt-2 text-sm leading-6 text-[#888888]">
                  Turn availability on to receive new ride requests.
                </p>
              </section>
            ) : null}
          </>
        ) : null}

        {activeTab === 'earnings' ? <Earnings rides={todayRides} /> : null}

        {activeTab === 'profile' ? (
          <DriverProfile
            userProfile={userProfile}
            driverProfile={driverProfile}
            session={session}
          />
        ) : null}
      </div>

      <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a] to-transparent px-4 pb-4 pt-8">
        <Navbar items={navItems} activeTab={activeTab} onChange={setActiveTab} />
      </div>
    </main>
  )
}

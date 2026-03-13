import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useNavigate
} from 'react-router-dom'
import EmailInput from './components/Auth/EmailInput'
import ProfileSetup from './components/Auth/ProfileSetup'
import DriverDashboard from './components/Driver/DriverDashboard'
import LoadingSpinner from './components/Shared/LoadingSpinner'
import ProtectedRoute from './components/Shared/ProtectedRoute'
import StudentDashboard from './components/Student/StudentDashboard'
import { supabase } from './lib/supabase'

function LandingPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] px-4 py-8 text-white">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[375px] flex-col justify-between rounded-[32px] border border-[#2a2a2a] bg-gradient-to-b from-[#1a1a1a] to-[#111111] p-6 shadow-2xl">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#FF6B00]">
            JUITUber
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight">
            College rides, fixed fares, faster pickups.
          </h1>
          <p className="mt-4 text-sm leading-6 text-[#888888]">
            A hyperlocal ride coordination app for students and local drivers on the
            JUIT-to-city route.
          </p>
        </div>

        <div className="space-y-3">
          <Link
            to="/auth"
            className="block w-full rounded-2xl bg-[#FF6B00] px-4 py-3 text-center text-sm font-semibold text-white transition"
          >
            Continue
          </Link>
        </div>
      </div>
    </main>
  )
}

function AuthPage({ session, userRoleLoading, userRole }) {
  const [storedEmail, setStoredEmail] = useState('')

  if (userRoleLoading) {
    return <LoadingSpinner fullScreen label="Checking your account..." />
  }

  if (session && userRole) {
    return <Navigate to={userRole === 'driver' ? '/driver' : '/student'} replace />
  }

  if (session && !userRole) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] px-4 py-8 text-white">
        <div className="mx-auto max-w-[375px]">
          <div className="mb-6 rounded-[28px] border border-[#2a2a2a] bg-[#111111] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#FF6B00]">
              JUITUber Access
            </p>
            <h1 className="mt-3 text-3xl font-semibold">Complete your profile</h1>
            <p className="mt-2 text-sm leading-6 text-[#888888]">
              Your magic link was verified. Finish setting up your account to continue.
            </p>
          </div>

          <ProfileSetup />
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] px-4 py-8 text-white">
      <div className="mx-auto max-w-[375px]">
        <div className="mb-6 rounded-[28px] border border-[#2a2a2a] bg-[#111111] p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#FF6B00]">
            JUITUber Access
          </p>
          <h1 className="mt-3 text-3xl font-semibold">Sign in to continue</h1>
          <p className="mt-2 text-sm leading-6 text-[#888888]">
            Enter your email address and sign in using the magic link we send you.
          </p>
        </div>

        <EmailInput
          storedEmail={storedEmail}
          setStoredEmail={setStoredEmail}
        />
      </div>
    </main>
  )
}

function AppRoutes() {
  const navigate = useNavigate()
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [userRole, setUserRole] = useState(null)
  const [userRoleLoading, setUserRoleLoading] = useState(false)

  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      if (!mounted) return
      setSession(initialSession)
      setLoading(false)
    })

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const loadRole = async () => {
      if (!session?.user?.id) {
        setUserRole(null)
        setUserRoleLoading(false)
        return
      }

      setUserRoleLoading(true)

      const { data } = await supabase
        .from('users')
        .select('role')
        .eq('id', session.user.id)
        .maybeSingle()

      if (!cancelled) {
        setUserRole(data?.role ?? null)
        setUserRoleLoading(false)
      }
    }

    loadRole()

    return () => {
      cancelled = true
    }
  }, [session?.user?.id])

  useEffect(() => {
    if (!loading && session && !userRoleLoading && userRole) {
      navigate(userRole === 'driver' ? '/driver' : '/student', { replace: true })
    }
  }, [loading, navigate, session, userRole, userRoleLoading])

  if (loading) {
    return <LoadingSpinner fullScreen label="Starting JUITUber..." />
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/auth"
        element={
          <AuthPage
            session={session}
            userRoleLoading={userRoleLoading}
            userRole={userRole}
          />
        }
      />
      <Route
        path="/student"
        element={
          <ProtectedRoute
            sessionLoading={loading}
            session={session}
            userRoleLoading={userRoleLoading}
            userRole={userRole}
            requiredRole="student"
          >
            <StudentDashboard session={session} />
          </ProtectedRoute>
        }
      />
      <Route
        path="/driver"
        element={
          <ProtectedRoute
            sessionLoading={loading}
            session={session}
            userRoleLoading={userRoleLoading}
            userRole={userRole}
            requiredRole="driver"
          >
            <DriverDashboard session={session} />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

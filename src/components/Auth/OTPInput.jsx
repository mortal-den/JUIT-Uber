import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

export default function OTPInput({ storedEmail, goToStep }) {
  const navigate = useNavigate()
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (!storedEmail) {
      goToStep(1)
    }
  }, [goToStep, storedEmail])

  useEffect(() => {
    if (cooldown <= 0) return undefined

    const interval = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(interval)
          return 0
        }

        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [cooldown])

  const handleVerify = async () => {
    if (!storedEmail) {
      goToStep(1)
      return
    }

    setLoading(true)
    setError('')

    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: storedEmail,
      token: otp.trim(),
      type: 'email'
    })

    if (verifyError) {
      setError('Invalid OTP. Please try again.')
      setLoading(false)
      return
    }

    const {
      data: { user }
    } = await supabase.auth.getUser()

    const { data: existingUser } = await supabase
      .from('users')
      .select('id, role')
      .eq('id', user.id)
      .maybeSingle()

    if (existingUser) {
      navigate(existingUser.role === 'driver' ? '/driver' : '/student')
    } else {
      goToStep(3)
    }

    setLoading(false)
  }

  const handleResend = async () => {
    if (!storedEmail || cooldown > 0) return

    setError('')
    setCooldown(30)

    const { error: resendError } = await supabase.auth.signInWithOtp({
      email: storedEmail
    })

    if (resendError?.status === 429) {
      setError('Rate limited. Please wait before resending.')
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    await handleVerify()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-5 text-white shadow-lg"
    >
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FF6B00]">
          Step 2
        </p>
        <h2 className="mt-2 text-2xl font-semibold">Verify OTP</h2>
        <p className="mt-2 text-sm leading-6 text-[#888888]">
          Enter the 6-digit code sent to {storedEmail || 'your email'}.
        </p>
      </div>

      <label className="block text-sm font-medium text-white" htmlFor="otp-code">
        One-time password
      </label>
      <input
        id="otp-code"
        type="text"
        inputMode="numeric"
        maxLength={6}
        value={otp}
        onChange={(event) => setOtp(event.target.value)}
        placeholder="Enter 6-digit OTP"
        className="mt-2 w-full rounded-2xl border border-[#2a2a2a] bg-[#111111] px-4 py-3 text-sm text-white outline-none placeholder:text-[#555555]"
        autoComplete="one-time-code"
        disabled={loading}
      />

      {error ? <p className="mt-3 text-sm text-[#fca5a5]">{error}</p> : null}

      <button
        type="submit"
        className="mt-5 w-full rounded-2xl bg-[#FF6B00] px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
        disabled={loading || otp.trim().length !== 6}
      >
        {loading ? 'Verifying...' : 'Verify OTP'}
      </button>

      <div className="mt-4 flex items-center justify-between gap-3 text-sm">
        <button
          type="button"
          onClick={() => goToStep(1)}
          className="font-medium text-[#888888] transition hover:text-white"
          disabled={loading}
        >
          Change email
        </button>
        <button
          type="button"
          onClick={handleResend}
          className="font-medium text-[#FF6B00] transition disabled:cursor-not-allowed disabled:text-[#555555]"
          disabled={loading || cooldown > 0}
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
        </button>
      </div>
    </form>
  )
}

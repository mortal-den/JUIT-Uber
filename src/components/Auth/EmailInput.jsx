import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAGIC_LINK_COOLDOWN_SECONDS = 60
const MAGIC_LINK_STORAGE_KEY = 'juituber_magic_link_sent_at'

export default function EmailInput({
  storedEmail = '',
  setStoredEmail,
  goToStep
}) {
  const [emailInput, setEmailInput] = useState(storedEmail)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [linkSent, setLinkSent] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    const storedTimestamp = window.localStorage.getItem(MAGIC_LINK_STORAGE_KEY)
    if (!storedTimestamp) return undefined

    const sentAt = Number(storedTimestamp)
    const elapsedSeconds = Math.floor((Date.now() - sentAt) / 1000)
    const remaining = MAGIC_LINK_COOLDOWN_SECONDS - elapsedSeconds

    if (remaining > 0) {
      setCooldown(remaining)
      setLinkSent(true)
    } else {
      window.localStorage.removeItem(MAGIC_LINK_STORAGE_KEY)
    }

    return undefined
  }, [])

  useEffect(() => {
    if (cooldown <= 0) return undefined

    const interval = window.setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval)
          window.localStorage.removeItem(MAGIC_LINK_STORAGE_KEY)
          return 0
        }

        return prev - 1
      })
    }, 1000)

    return () => window.clearInterval(interval)
  }, [cooldown])

  const handleSend = async () => {
    const formatted = emailInput.trim().toLowerCase()

    if (!EMAIL_REGEX.test(formatted)) {
      setError('Enter a valid email address')
      return
    }

    if (cooldown > 0) {
      setError(`Please wait ${cooldown}s before requesting another magic link.`)
      return
    }

    setLoading(true)
    setError('')

    const { error: authError } = await supabase.auth.signInWithOtp({
      email: formatted
    })

    if (authError) {
      const msg = authError.message?.toLowerCase() ?? ''
      if (msg.includes('rate') || msg.includes('too many') || authError.status === 429) {
        setError('Magic links are rate limited. Wait a minute, then try again once.')
      } else {
        setError('Could not send magic link. Check your email and try again.')
      }
    } else {
      setStoredEmail(formatted)
      setLinkSent(true)
      setCooldown(MAGIC_LINK_COOLDOWN_SECONDS)
      window.localStorage.setItem(MAGIC_LINK_STORAGE_KEY, String(Date.now()))
      goToStep?.(2)
    }

    setLoading(false)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    await handleSend()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-5 text-white shadow-lg"
    >
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FF6B00]">
          Step 1
        </p>
        <h2 className="mt-2 text-2xl font-semibold">Sign in with email</h2>
        <p className="mt-2 text-sm leading-6 text-[#888888]">
          Enter your email address and we&apos;ll send you a magic link to sign in.
        </p>
      </div>

      <label className="block text-sm font-medium text-white" htmlFor="email-address">
        Email address
      </label>
      <div className="mt-2 rounded-2xl border border-[#2a2a2a] bg-[#111111] px-4">
        <input
          id="email-address"
          type="email"
          value={emailInput}
          onChange={(event) => setEmailInput(event.target.value)}
          placeholder="Enter your email address"
          className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-[#555555]"
          autoComplete="email"
          disabled={loading}
        />
      </div>

      {error ? <p className="mt-3 text-sm text-[#fca5a5]">{error}</p> : null}
      {linkSent ? (
        <div className="mt-3 rounded-2xl border border-[#14532d] bg-[#0f1f14] px-4 py-3 text-sm text-[#86efac]">
          Magic link sent to {storedEmail || emailInput}. Open it from your email to continue.
          {cooldown > 0 ? ` You can request another in ${cooldown}s.` : ''}
        </div>
      ) : null}

      <button
        type="submit"
        className="mt-5 w-full rounded-2xl bg-[#FF6B00] px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
        disabled={loading || cooldown > 0}
      >
        {loading
          ? 'Sending magic link...'
          : cooldown > 0
            ? `Retry in ${cooldown}s`
            : 'Send magic link'}
      </button>
    </form>
  )
}

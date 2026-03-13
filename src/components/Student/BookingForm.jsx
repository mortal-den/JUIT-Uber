import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { isActiveRideConflict, isDuplicateError } from '../../lib/errors'
import { getFare } from '../../lib/fares'

const normalize = (value) => value.trim().toLowerCase().replace(/\s+/g, ' ')

export default function BookingForm({ user, showToast }) {
  const [pickup, setPickup] = useState('')
  const [drop, setDrop] = useState('')
  const [selectedType, setSelectedType] = useState('auto')
  const [fieldError, setFieldError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const p = pickup.trim()
    const d = drop.trim()

    if (p.length < 3) return 'Pickup location is too short (min 3 characters)'
    if (p.length > 100) return 'Pickup location is too long (max 100 characters)'
    if (d.length < 3) return 'Drop location is too short (min 3 characters)'
    if (d.length > 100) return 'Drop location is too long (max 100 characters)'
    if (normalize(p) === normalize(d)) return 'Pickup and drop cannot be the same location'

    return null
  }

  const handleRequest = async (event) => {
    event.preventDefault()

    const errorMessage = validate()
    if (errorMessage) {
      setFieldError(errorMessage)
      return
    }

    setSubmitting(true)
    setFieldError('')

    const { error } = await supabase.from('rides').insert({
      student_id: user.id,
      pickup_location: pickup.trim(),
      drop_location: drop.trim(),
      vehicle_type: selectedType
    })

    if (error) {
      if (isActiveRideConflict(error) || isDuplicateError(error)) {
        showToast?.('You already have an active ride.', 'error')
      } else {
        showToast?.('Something went wrong. Please try again.', 'error')
      }
    } else {
      showToast?.('Ride requested!', 'success')
      setPickup('')
      setDrop('')
    }

    setSubmitting(false)
  }

  return (
    <form
      onSubmit={handleRequest}
      className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-5 text-white shadow-lg"
    >
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FF6B00]">
          Book Ride
        </p>
        <h2 className="mt-2 text-xl font-semibold">Request your fixed-fare ride</h2>
        <p className="mt-2 text-sm leading-6 text-[#888888]">
          Enter your pickup and drop points on the college-to-city route.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setSelectedType('auto')}
          className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
            selectedType === 'auto'
              ? 'border-[#FF6B00] bg-[#2b1708] text-white'
              : 'border-[#2a2a2a] bg-[#111111] text-[#888888]'
          }`}
          disabled={submitting}
        >
          Auto · Rs {getFare('auto')}
        </button>
        <button
          type="button"
          onClick={() => setSelectedType('cab')}
          className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
            selectedType === 'cab'
              ? 'border-[#FF6B00] bg-[#2b1708] text-white'
              : 'border-[#2a2a2a] bg-[#111111] text-[#888888]'
          }`}
          disabled={submitting}
        >
          Cab · Rs {getFare('cab')}
        </button>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-white" htmlFor="pickup-location">
            Pickup location
          </label>
          <input
            id="pickup-location"
            maxLength={100}
            value={pickup}
            onChange={(event) => setPickup(event.target.value)}
            placeholder="Enter pickup location"
            className="mt-2 w-full rounded-2xl border border-[#2a2a2a] bg-[#111111] px-4 py-3 text-sm text-white outline-none placeholder:text-[#555555]"
            disabled={submitting}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-white" htmlFor="drop-location">
            Drop location
          </label>
          <input
            id="drop-location"
            maxLength={100}
            value={drop}
            onChange={(event) => setDrop(event.target.value)}
            placeholder="Enter drop location"
            className="mt-2 w-full rounded-2xl border border-[#2a2a2a] bg-[#111111] px-4 py-3 text-sm text-white outline-none placeholder:text-[#555555]"
            disabled={submitting}
          />
        </div>
      </div>

      {fieldError ? <p className="mt-4 text-sm text-[#fca5a5]">{fieldError}</p> : null}

      <button
        type="submit"
        className="mt-6 w-full rounded-2xl bg-[#FF6B00] px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
        disabled={submitting}
      >
        {submitting ? 'Requesting ride...' : `Request ${selectedType === 'auto' ? 'Auto' : 'Cab'}`}
      </button>
    </form>
  )
}

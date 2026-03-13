import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { isDuplicateError } from '../../lib/errors'

export default function ProfileSetup() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [role, setRole] = useState('student')
  const [vehicleType, setVehicleType] = useState('')
  const [vehicleNumber, setVehicleNumber] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (name.trim().length < 2) {
      setError('Name must be at least 2 characters')
      return
    }

    if (role === 'driver') {
      if (!vehicleType) {
        setError('Please select a vehicle type')
        return
      }

      if (!/^[A-Z0-9]{4,10}$/.test(vehicleNumber.toUpperCase())) {
        setError('Enter a valid vehicle number (e.g. HP01A1234)')
        return
      }
    }

    setLoading(true)
    setError('')

    const {
      data: { user }
    } = await supabase.auth.getUser()

    const { data, error: rpcError } = await supabase.rpc('register_user', {
      p_user_id: user.id,
      p_name: name.trim(),
      p_role: role,
      p_vehicle_type: role === 'driver' ? vehicleType : null,
      p_vehicle_number: role === 'driver' ? vehicleNumber.toUpperCase() : null
    })

    if (rpcError || data?.error) {
      const errMsg = data?.error ?? rpcError?.message ?? ''

      if (errMsg === 'duplicate' || isDuplicateError({ message: errMsg })) {
        setError('Vehicle number already registered. Please use a different one.')
      } else if (errMsg.includes('vehicle_type') || errMsg.includes('vehicle_number')) {
        setError(errMsg)
      } else {
        setError('Registration failed. Please try again.')
      }

      setLoading(false)
      return
    }

    navigate(role === 'driver' ? '/driver' : '/student')
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[#2a2a2a] bg-[#1a1a1a] p-5 text-white shadow-lg"
    >
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FF6B00]">
          Step 3
        </p>
        <h2 className="mt-2 text-2xl font-semibold">Complete your profile</h2>
        <p className="mt-2 text-sm leading-6 text-[#888888]">
          Choose how you want to use JUITUber and finish your account setup.
        </p>
      </div>

      <label className="block text-sm font-medium text-white" htmlFor="full-name">
        Full name
      </label>
      <input
        id="full-name"
        type="text"
        maxLength={50}
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Enter your name"
        className="mt-2 w-full rounded-2xl border border-[#2a2a2a] bg-[#111111] px-4 py-3 text-sm text-white outline-none placeholder:text-[#555555]"
        disabled={loading}
      />

      <div className="mt-5">
        <p className="text-sm font-medium text-white">I am joining as</p>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole('student')}
            className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
              role === 'student'
                ? 'border-[#FF6B00] bg-[#2b1708] text-white'
                : 'border-[#2a2a2a] bg-[#111111] text-[#888888]'
            }`}
            disabled={loading}
          >
            Student
          </button>
          <button
            type="button"
            onClick={() => setRole('driver')}
            className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
              role === 'driver'
                ? 'border-[#FF6B00] bg-[#2b1708] text-white'
                : 'border-[#2a2a2a] bg-[#111111] text-[#888888]'
            }`}
            disabled={loading}
          >
            Driver
          </button>
        </div>
      </div>

      {role === 'driver' ? (
        <div className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-white" htmlFor="vehicle-type">
              Vehicle type
            </label>
            <select
              id="vehicle-type"
              value={vehicleType}
              onChange={(event) => setVehicleType(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-[#2a2a2a] bg-[#111111] px-4 py-3 text-sm text-white outline-none"
              disabled={loading}
            >
              <option value="">Select vehicle type</option>
              <option value="auto">Auto</option>
              <option value="cab">Cab</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-white" htmlFor="vehicle-number">
              Vehicle number
            </label>
            <input
              id="vehicle-number"
              type="text"
              maxLength={10}
              value={vehicleNumber}
              onChange={(event) => setVehicleNumber(event.target.value.toUpperCase())}
              placeholder="HP01A1234"
              className="mt-2 w-full rounded-2xl border border-[#2a2a2a] bg-[#111111] px-4 py-3 text-sm uppercase text-white outline-none placeholder:text-[#555555]"
              disabled={loading}
            />
          </div>
        </div>
      ) : null}

      {error ? <p className="mt-4 text-sm text-[#fca5a5]">{error}</p> : null}

      <button
        type="submit"
        className="mt-6 w-full rounded-2xl bg-[#FF6B00] px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
        disabled={loading}
      >
        {loading ? 'Finishing setup...' : 'Continue'}
      </button>
    </form>
  )
}

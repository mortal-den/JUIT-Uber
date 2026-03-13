// Detect unique/duplicate violations regardless of Supabase error format
export const isDuplicateError = (error) => {
  if (!error) return false

  return (
    error.code === '23505' ||
    error.message?.toLowerCase().includes('duplicate') ||
    error.message?.toLowerCase().includes('unique') ||
    error.details?.toLowerCase().includes('already exists')
  )
}

// Detect active ride conflict specifically
export const isActiveRideConflict = (error) => {
  if (!error) return false

  return isDuplicateError(error) && (
    error.message?.includes('idx_one_active_ride') ||
    error.details?.includes('idx_one_active_ride') ||
    error.details?.includes('student_id')
  )
}

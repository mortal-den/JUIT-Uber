import { Navigate } from 'react-router-dom'
import LoadingSpinner from './LoadingSpinner'

export default function ProtectedRoute({
  sessionLoading,
  session,
  userRoleLoading = false,
  userRole,
  requiredRole,
  children
}) {
  if (sessionLoading || userRoleLoading) {
    return <LoadingSpinner fullScreen label="Checking your account..." />
  }

  if (!session) {
    return <Navigate to="/auth" replace />
  }

  if (userRole && requiredRole && userRole !== requiredRole) {
    return <Navigate to={userRole === 'driver' ? '/driver' : '/student'} replace />
  }

  return children
}

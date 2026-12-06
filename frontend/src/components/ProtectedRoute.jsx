import { Navigate } from 'react-router'
import { useAuth } from '../contexts/AuthContext.jsx'

// Wraps the pages that need a login. Anyone who is not logged in is sent to /login.
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    // Firebase has not answered yet: do not send a logged-in user to /login by mistake.
    return <p role="status">Checking your login…</p>
  }

  if (!user) {
    return <Navigate to="/login" />
  }

  return children
}

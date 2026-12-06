import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import FormField from '../components/FormField.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'
import { firebaseConfigured } from '../firebase.js'
import usePageTitle from '../usePageTitle.js'

// Firebase error codes that mean "these details are wrong" (the others are setup or network problems).
const WRONG_DETAILS = ['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-email']

export default function Login() {
  usePageTitle('Log in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { user, login } = useAuth()
  const navigate = useNavigate()

  // Already logged in (for example after pressing Back): go to the dashboard.
  if (user) {
    return <Navigate to="/" />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const problems = {}
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) problems.email = 'Enter your email address.'
    if (password === '') problems.password = 'Enter your password.'
    setErrors(problems)
    if (Object.keys(problems).length > 0) {
      return // do not contact Firebase with empty fields
    }

    setSubmitting(true)
    try {
      await login(email.trim(), password)
      navigate('/')
    } catch (err) {
      setFormError(
        WRONG_DETAILS.includes(err.code)
          ? 'Wrong email or password.'
          : 'Failed to log in. Check your internet connection and the Firebase setup.',
      )
      setSubmitting(false)
    }
  }

  return (
    <section className="card login-card">
      <h1>Log in</h1>
      {!firebaseConfigured && (
        <p className="error" role="alert">
          Firebase is not set up yet. Paste your Firebase config into frontend/src/firebase.js.
        </p>
      )}
      <form onSubmit={handleSubmit} noValidate>
        <FormField label="Email" error={errors.email}>
          <input
            name="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(errors.email)}
          />
        </FormField>

        <FormField label="Password" error={errors.password}>
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={Boolean(errors.password)}
          />
        </FormField>

        <button type="submit" disabled={submitting}>
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      {formError && <p className="error" role="alert">{formError}</p>}
      <p className="hint">Accounts are created by the owner of this stoX in the Firebase console.</p>
    </section>
  )
}

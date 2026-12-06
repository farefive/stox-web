import { createContext, useContext, useEffect, useState } from 'react'
import { auth } from '../firebase.js'
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth'

// Holds who is logged in for the whole app (Firebase Authentication).
// Accounts are created by the owner in the Firebase console, so there is no sign-up form.
const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true) // true until Firebase has said who is logged in

  useEffect(() => {
    // Firebase calls this when the page loads and every time someone logs in or out.
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setLoading(false)
    })
    return unsubscribe // stop listening when the provider is removed
  }, [])

  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password)
  }

  function logout() {
    return signOut(auth)
  }

  const value = { user, loading, login, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

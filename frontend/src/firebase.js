import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

// Paste your own Firebase web config here (Firebase console > Project settings > Your apps).
// This object is not secret: it only identifies your Firebase project to the browser.
// Who may sign in is decided in the Firebase console (Authentication > Users).
const firebaseConfig = {
  apiKey: 'PASTE_YOUR_API_KEY_HERE',
  authDomain: 'PASTE_YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'PASTE_YOUR_PROJECT_ID',
  storageBucket: 'PASTE_YOUR_PROJECT_ID.firebasestorage.app',
  messagingSenderId: 'PASTE_YOUR_SENDER_ID',
  appId: 'PASTE_YOUR_APP_ID',
}

// False until the placeholders above are replaced, so the login page can say what is missing.
export const firebaseConfigured = !firebaseConfig.apiKey.startsWith('PASTE')

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)

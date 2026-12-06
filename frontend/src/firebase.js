import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

// Paste your own Firebase web config here (Firebase console > Project settings > Your apps).
// This object is not secret: it only identifies your Firebase project to the browser.
// Who may sign in is decided in the Firebase console (Authentication > Users).
const firebaseConfig = {

  apiKey: "AIzaSyCY4FWysImHD5-Tf1Ti-bz4P7i6K5zl2uQ",

  authDomain: "stox-web.firebaseapp.com",

  projectId: "stox-web",

  storageBucket: "stox-web.firebasestorage.app",

  messagingSenderId: "131242230424",

  appId: "1:131242230424:web:70e1c648a3256ff26946ed"

};


// False until the placeholders above are replaced, so the login page can say what is missing.
export const firebaseConfigured = !firebaseConfig.apiKey.startsWith('PASTE')

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)

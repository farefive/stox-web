import { useEffect, useState } from 'react'

// Reads the saved theme from the cookies ("theme=light" or "theme=dark").
// Dark is the default, like the stoX desktop app.
function savedTheme() {
  const found = document.cookie.split(';').map((part) => part.trim()).find((part) => part.startsWith('theme='))
  return found === 'theme=light' ? 'light' : 'dark'
}

// A button that switches between the dark and the light colours.
// The choice is kept in a cookie for a year, so it is still there on the next visit.
export default function ThemeToggle() {
  const [theme, setTheme] = useState(savedTheme)

  useEffect(() => {
    document.body.classList.toggle('light', theme === 'light')
    document.cookie = `theme=${theme}; max-age=${365 * 24 * 60 * 60}; path=/`
  }, [theme])

  const next = theme === 'dark' ? 'light' : 'dark'

  return (
    <button type="button" className="secondary" onClick={() => setTheme(next)}>
      {theme === 'dark' ? 'Light mode' : 'Dark mode'}
    </button>
  )
}

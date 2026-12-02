import { useEffect } from 'react'

// Sets the browser tab title for the current page, so each page has its own
// (screen readers announce it, and it shows in history and bookmarks).
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = `${title} - stoX`
  }, [title])
}

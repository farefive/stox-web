// All calls to the PHP API live here, so components never build URLs themselves.

async function request(path, options) {
  let response
  try {
    response = await fetch(`/api/${path}`, options)
  } catch {
    // fetch only fails like this when the server cannot be reached at all.
    throw new Error('Could not reach the server.')
  }

  let body = null
  try {
    body = await response.json()
  } catch {
    // The server did not send JSON (for example, PHP is not running).
  }

  if (!response.ok) {
    const error = new Error(body?.error || `Request failed (${response.status}).`)
    error.fields = body?.fields || {}
    throw error
  }
  if (body === null) {
    throw new Error('The server sent an unexpected response.')
  }
  return body
}

export async function getHoldings() {
  const data = await request('holdings.php')
  return data.holdings
}

let visitRequest

// Returns the total number of visits. A visit is counted once per browser session:
// a session cookie remembers it, so reloading the page only reads the total.
export function recordVisit() {
  // Share the request for this page load, including React's development remount.
  if (!visitRequest) {
    const counted = document.cookie.split(';').map((part) => part.trim()).includes('visited=yes')
    visitRequest = request('visits.php', { method: counted ? 'GET' : 'POST' }).then((data) => {
      document.cookie = 'visited=yes; path=/'
      return data.total
    })
  }
  return visitRequest
}

// Up to 8 stocks matching what the user typed: [{ symbol, name, market }, ...].
export async function getSuggestions(query) {
  const data = await request(`suggestions.php?q=${encodeURIComponent(query)}`)
  return data.suggestions
}

// Returns an object keyed "MARKET:TICKER", for example { 'US:AAPL': { price, source, ... } }.
export async function getPrices() {
  const data = await request('prices.php')
  return data.prices
}

export function updateHolding(id, changes) {
  return request(`holdings.php?id=${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  })
}

export function deleteHolding(id) {
  return request(`holdings.php?id=${id}`, { method: 'DELETE' })
}

export function addHolding(holding) {
  return request('holdings.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(holding),
  })
}

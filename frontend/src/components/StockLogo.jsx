import { useState } from 'react'

// Where the logo pictures come from, the same two places the stoX desktop app uses.
const TADAWUL_LOGOS = 'https://www.tadawulgroup.sa/Resources/SEMOBILELOGOS/'
const US_LOGOS = 'https://eodhd.com/img/logos/US/'

// The addresses to try, in order. The US logo files are named inconsistently
// (NVDA.png exists, but AAPL only exists as aapl.png), so both spellings are tried.
function logoAddresses(ticker, market) {
  if (market === 'Tadawul') {
    return [`${TADAWUL_LOGOS}${ticker}.png`]
  }
  return [`${US_LOGOS}${ticker.toUpperCase()}.png`, `${US_LOGOS}${ticker.toLowerCase()}.png`]
}

// The small company logo shown before the ticker. If no address has a picture,
// an empty box of the same size is shown so the table columns stay aligned.
// Props:
//   ticker - the stock symbol, for example 'AAPL' or '2222'
//   market - 'US' or 'Tadawul'
//   small  - true for the smaller size used in the suggestion list
export default function StockLogo({ ticker, market, small = false }) {
  const [attempt, setAttempt] = useState(0) // which address is being tried
  const [loaded, setLoaded] = useState(false) // stays invisible until a picture has arrived
  const addresses = logoAddresses(ticker, market)

  if (attempt >= addresses.length) {
    return <span className={small ? 'logo-empty small' : 'logo-empty'} aria-hidden="true" />
  }

  return (
    <img
      className={`stock-logo${small ? ' small' : ''}${loaded ? '' : ' pending'}`}
      src={addresses[attempt]}
      alt={`${ticker} logo`}
      width={small ? 22 : 28}
      height={small ? 22 : 28}
      onLoad={() => setLoaded(true)}
      onError={() => setAttempt(attempt + 1)}
    />
  )
}

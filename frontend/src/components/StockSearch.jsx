import { useEffect, useRef, useState } from 'react'
import { getSuggestions } from '../api.js'
import StockLogo from './StockLogo.jsx'

const LIST_ID = 'ticker-suggestions'

// Only these characters can be typed: English letters, digits, spaces and the few
// symbols found in tickers and company names (for example "AT&T" or "Co.").
// Anything else, such as Arabic letters, is removed from the text.
const NOT_ALLOWED = /[^A-Za-z0-9 .,&-]/g

// A ticker box that suggests stocks while you type. The suggestions come from the
// stock lists on the server: digits search the Saudi list, letters search both the
// US and the Saudi list (by symbol or company name).
//
// Props:
//   value     - the text in the box
//   onChange  - called with the new text when the user types
//   onPick    - called with { symbol, name, market } when the user chooses a suggestion
//   error     - validation message to show under the box
export default function StockSearch({ value, onChange, onPick, error }) {
  const [suggestions, setSuggestions] = useState([])
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1) // index of the highlighted suggestion, -1 = none
  const [unavailable, setUnavailable] = useState(false)
  const [removed, setRemoved] = useState(false) // true when characters were taken out of the text
  const justPicked = useRef(false)

  // Ask the server shortly after the user stops typing, and ignore answers that
  // arrive after the text has changed again.
  useEffect(() => {
    if (justPicked.current) {
      justPicked.current = false // the text changed because of a pick: no new search
      return
    }
    const text = value.trim()
    if (text === '') {
      setSuggestions([])
      setOpen(false)
      setActive(-1)
      return
    }

    let outOfDate = false
    const timer = setTimeout(async () => {
      try {
        const found = await getSuggestions(text)
        if (outOfDate) return
        setSuggestions(found)
        setActive(-1)
        setOpen(found.length > 0)
        setUnavailable(false)
      } catch {
        if (outOfDate) return
        setSuggestions([])
        setOpen(false)
        setUnavailable(true)
      }
    }, 200)

    return () => {
      outOfDate = true
      clearTimeout(timer)
    }
  }, [value])

  function pick(suggestion) {
    if (suggestion.symbol !== value.trim()) {
      justPicked.current = true
    }
    setOpen(false)
    setSuggestions([])
    setActive(-1)
    onPick(suggestion)
  }

  // Keyboard: Arrow Up/Down move through the suggestions, Enter chooses the
  // highlighted one, Escape closes the list (and only then clears the form).
  function handleKeyDown(event) {
    if (event.key === 'ArrowDown' && suggestions.length > 0) {
      event.preventDefault()
      setOpen(true)
      setActive((active + 1) % suggestions.length)
    } else if (event.key === 'ArrowUp' && suggestions.length > 0) {
      event.preventDefault()
      setOpen(true)
      setActive((active - 1 + suggestions.length) % suggestions.length)
    } else if (event.key === 'Enter' && open && active >= 0) {
      event.preventDefault() // choose the suggestion instead of submitting the form
      pick(suggestions[active])
    } else if (event.key === 'Escape' && open) {
      event.stopPropagation() // the form would clear everything otherwise
      setOpen(false)
    }
  }

  return (
    <div className="field field-wide">
      <label htmlFor="ticker">Ticker or company name</label>
      <div className="combobox">
        <input
          id="ticker"
          name="ticker"
          value={value}
          onChange={(event) => {
            const text = event.target.value
            const cleaned = text.replace(NOT_ALLOWED, '')
            setRemoved(cleaned !== text)
            onChange(cleaned)
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          onBlur={() => setOpen(false)}
          placeholder="AAPL, NVIDIA or 2222"
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-controls={LIST_ID}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${LIST_ID}-${active}` : undefined}
          aria-invalid={Boolean(error)}
        />
        {open && (
          <ul id={LIST_ID} className="suggestions" role="listbox" aria-label="Stock suggestions">
            {suggestions.map((suggestion, index) => (
              <li
                key={suggestion.symbol}
                id={`${LIST_ID}-${index}`}
                role="option"
                aria-selected={index === active}
                className={index === active ? 'active' : ''}
                // onMouseDown (not onClick) so the box does not lose focus first and close the list
                onMouseDown={(event) => {
                  event.preventDefault()
                  pick(suggestion)
                }}
                onMouseEnter={() => setActive(index)}
              >
                <StockLogo ticker={suggestion.symbol} market={suggestion.market} small />
                <strong>{suggestion.symbol}</strong>
                <span>{suggestion.name}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {removed && <span className="field-hint">Please use English letters only.</span>}
      {unavailable && (
        <span className="field-hint">
          Suggestions are unavailable right now. You can still type the ticker.
        </span>
      )}
      {error && <span className="field-error">{error}</span>}

      <span className="visually-hidden" role="status">
        {open ? `${suggestions.length} suggestions available. Use the up and down arrow keys, then Enter.` : ''}
      </span>
    </div>
  )
}

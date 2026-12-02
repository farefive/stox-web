import { useRef, useState } from 'react'
import FormField from './FormField.jsx'
import StockSearch from './StockSearch.jsx'
import { currencyOf, marketName, marketOf } from '../format.js'
import { validateNewHolding } from '../validation.js'

const EMPTY_FORM = { ticker: '', quantity: '', price: '' }

// The "add a purchase" form. The market is not chosen: a ticker made of digits is a
// Saudi (Tadawul) stock and anything else is a US stock.
// Props: onSubmit(values) - async; it should throw an Error if saving fails.
export default function HoldingForm({ onSubmit }) {
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const quantityRef = useRef(null)

  const hasTicker = values.ticker.trim() !== ''
  const market = marketOf(values.ticker)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  // The user chose a suggestion: fill in the ticker and move on to the shares.
  function handlePick(suggestion) {
    setValues((current) => ({ ...current, ticker: suggestion.symbol }))
    quantityRef.current?.focus()
  }

  // Keyboard: Escape clears the form. (Enter submits it natively.)
  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      setValues(EMPTY_FORM)
      setErrors({})
      setFormError('')
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const problems = validateNewHolding(values)
    setErrors(problems)
    if (Object.keys(problems).length > 0) {
      return // do not contact the server with invalid data
    }

    setSaving(true)
    try {
      const ticker = values.ticker.trim()
      await onSubmit({ ticker, market: marketOf(ticker), quantity: values.quantity, price: values.price })
      setValues(EMPTY_FORM)
    } catch (err) {
      setFormError(err.message)
      // The server reports a market problem under "market"; show it with the ticker.
      setErrors({ ...err.fields, ticker: err.fields?.ticker || err.fields?.market })
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} noValidate>
        <StockSearch
          value={values.ticker}
          onChange={(text) => setValues((current) => ({ ...current, ticker: text }))}
          onPick={handlePick}
          hint={hasTicker ? `→ ${marketName(market)}, prices in ${currencyOf(market)}` : ''}
          error={errors.ticker}
        />

        <FormField label="Shares" error={errors.quantity}>
          <input
            ref={quantityRef}
            name="quantity"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={values.quantity}
            onChange={handleChange}
            placeholder="0.5 is allowed"
            aria-invalid={Boolean(errors.quantity)}
          />
        </FormField>

        <FormField label="Buy price" error={errors.price}>
          <input
            name="price"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={values.price}
            onChange={handleChange}
            placeholder="Price per share"
            aria-invalid={Boolean(errors.price)}
          />
        </FormField>

        <button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Add'}
        </button>
      </form>

      {formError && <p className="error" role="alert">{formError}</p>}
      <p className="hint">
        Tip: start typing a ticker or company name and pick a suggestion. Press Escape to clear the form.
      </p>
    </>
  )
}

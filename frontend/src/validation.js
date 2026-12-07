import { marketOf } from './format.js'

// Client-side form validation. The PHP server checks the same rules again,
// because browser checks can be bypassed.

function positiveNumberError(value, label) {
  const text = String(value).trim()
  const number = Number(text)
  if (text === '' || Number.isNaN(number) || number <= 0 || number > 1e9) {
    return `${label} must be a number greater than 0.`
  }
  return null
}

// Returns an object like { quantity: 'message' }. An empty object means valid.
// Saudi (Tadawul) stocks cannot be bought in fractions, so their shares must be whole.
export function validateChanges({ quantity, price }, market) {
  const errors = {}
  let quantityError = positiveNumberError(quantity, 'Shares')
  if (!quantityError && market === 'Tadawul' && !Number.isInteger(Number(quantity))) {
    quantityError = 'Saudi stocks (Tadawul) can only be bought in whole shares.'
  }
  const priceError = positiveNumberError(price, 'Price')
  if (quantityError) errors.quantity = quantityError
  if (priceError) errors.price = priceError
  return errors
}

// The market is not asked for: it follows from the ticker (see marketOf in format.js).
export function validateNewHolding(values) {
  const errors = validateChanges(values, marketOf(values.ticker))

  if (!/^[A-Za-z0-9.-]{1,10}$/.test(values.ticker.trim())) {
    errors.ticker = 'Enter a ticker of 1 to 10 letters or numbers.'
  }
  return errors
}

// Keeps only what a number can contain: the digits 0 to 9 and one decimal point.
// Letters (English or Arabic), Arabic-Indic digits and signs are removed as the user types.
export function numbersOnly(text) {
  const cleaned = text.replace(/[^0-9.]/g, '')
  const firstDot = cleaned.indexOf('.')
  if (firstDot === -1) return cleaned
  return cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, '')
}

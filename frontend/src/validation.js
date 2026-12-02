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
export function validateChanges({ quantity, price }) {
  const errors = {}
  const quantityError = positiveNumberError(quantity, 'Shares')
  const priceError = positiveNumberError(price, 'Price')
  if (quantityError) errors.quantity = quantityError
  if (priceError) errors.price = priceError
  return errors
}

// The market is not asked for: it follows from the ticker (see marketOf in format.js).
export function validateNewHolding(values) {
  const errors = validateChanges(values)

  if (!/^[A-Za-z0-9.-]{1,10}$/.test(values.ticker.trim())) {
    errors.ticker = 'Enter a ticker of 1 to 10 letters or numbers.'
  }
  return errors
}

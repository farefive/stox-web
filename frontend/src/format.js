// Small helpers shared by several components.

export const currencyOf = (market) => (market === 'Tadawul' ? 'SAR' : 'USD')

// The one rule that decides the market: a ticker made only of digits is a
// Saudi (Tadawul) stock, anything else is a US stock. (The server applies the same rule.)
export const marketOf = (ticker) => (/^[0-9]+$/.test(ticker.trim()) ? 'Tadawul' : 'US')

// The Saudi riyal is pegged to the US dollar at a fixed rate, so no exchange-rate service is needed.
export const SAR_PER_USD = 3.75

// Converts an amount between 'USD' and 'SAR'.
export function convertMoney(amount, from, to) {
  if (from === to) return amount
  return from === 'USD' ? amount * SAR_PER_USD : amount / SAR_PER_USD
}

export const marketName = (market) => (market === 'Tadawul' ? 'Saudi market (Tadawul)' : 'US market')

export function formatMoney(amount, currency) {
  return `${currency} ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

// Key used by the prices object returned from the API.
export const priceKey = (holding) => `${holding.market}:${holding.ticker}`

// Profit or loss of a holding at the given current price.
export const pnlOf = (holding, price) =>
  (price - Number(holding.average_buy_price)) * Number(holding.quantity)

// Like formatMoney's number, but with an explicit + or - sign.
export function formatSigned(amount) {
  const text = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  if (amount > 0) return `+${text}`
  if (amount < 0) return `-${text}`
  return text
}

// A percentage with an explicit + or - sign, for example +12.34% or -3.10%.
export function formatPercent(percent) {
  const text = `${Math.abs(percent).toFixed(2)}%`
  if (percent > 0) return `+${text}`
  if (percent < 0) return `-${text}`
  return text
}

// The API sends numbers as strings (exact decimals), so convert before maths.
export const costOf = (holding) =>
  Number(holding.quantity) * Number(holding.average_buy_price)

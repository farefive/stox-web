// Small helpers shared by several components.

export const currencyOf = (market) => (market === 'Tadawul' ? 'SAR' : 'USD')

// The one rule that decides the market: a ticker made only of digits is a
// Saudi (Tadawul) stock, anything else is a US stock. (The server applies the same rule.)
export const marketOf = (ticker) => (/^[0-9]+$/.test(ticker.trim()) ? 'Tadawul' : 'US')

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

// The API sends numbers as strings (exact decimals), so convert before maths.
export const costOf = (holding) =>
  Number(holding.quantity) * Number(holding.average_buy_price)

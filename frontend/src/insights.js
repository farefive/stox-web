// Calculations shared by the summary cards and the two charts.
import { convertMoney, costOf, currencyOf, pnlOf, priceKey } from './format.js'

// One row for every holding that has a current price, with the numbers the charts need.
// Holdings without a price are left out (nothing can be calculated for them).
// display is 'USD' or 'SAR' to show every amount in that currency, or null to keep each
// holding in the currency of its own market.
export function pricedRows(holdings, prices, display = null) {
  return holdings
    .filter((holding) => {
      const info = prices[priceKey(holding)]
      return info && info.price !== null
    })
    .map((holding) => {
      const price = prices[priceKey(holding)].price
      const own = currencyOf(holding.market)
      const currency = display || own
      const cost = convertMoney(costOf(holding), own, currency)
      const pnl = convertMoney(pnlOf(holding, price), own, currency)
      return {
        holding,
        currency,
        cost,
        value: convertMoney(Number(holding.quantity) * price, own, currency),
        pnl,
        percent: cost > 0 ? (pnl / cost) * 100 : 0,
      }
    })
}

// { USD: [rows...], SAR: [rows...] }. Without a display currency, US and Saudi amounts are
// kept apart; with one, every row is already in the same currency, so there is one group.
export function groupByCurrency(rows) {
  return rows.reduce((groups, row) => {
    if (!groups[row.currency]) {
      groups[row.currency] = []
    }
    groups[row.currency].push(row)
    return groups
  }, {})
}

export function currencyHeading(currency, converted = false) {
  if (converted) return `All holdings (${currency})`
  return currency === 'SAR' ? 'Saudi stocks (SAR)' : 'US stocks (USD)'
}

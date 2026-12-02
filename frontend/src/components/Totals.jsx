import { costOf, currencyOf, formatMoney, formatSigned, pnlOf, priceKey } from '../format.js'

// Totals for each currency: cost, and (when prices are known) market value and profit/loss.
// Props:
//   holdings - array of holdings
//   prices   - object from the prices API, keyed "MARKET:TICKER"
export default function Totals({ holdings, prices }) {
  const costs = {}
  const values = {}
  const gains = {}
  let pricedCount = 0

  holdings.forEach((holding) => {
    const currency = currencyOf(holding.market)
    costs[currency] = (costs[currency] || 0) + costOf(holding)

    const info = prices[priceKey(holding)]
    if (info && info.price !== null) {
      pricedCount += 1
      values[currency] = (values[currency] || 0) + Number(holding.quantity) * info.price
      gains[currency] = (gains[currency] || 0) + pnlOf(holding, info.price)
    }
  })

  if (holdings.length === 0) {
    return null
  }

  const join = (entries) => entries.join('  +  ')

  return (
    <div className="totals">
      <p>
        Total cost:{' '}
        {join(Object.entries(costs).map(([currency, amount]) => formatMoney(amount, currency)))}
      </p>
      {pricedCount > 0 && (
        <>
          <p>
            Market value{pricedCount < holdings.length && ' (priced holdings only)'}:{' '}
            {join(Object.entries(values).map(([currency, amount]) => formatMoney(amount, currency)))}
          </p>
          <p>
            Profit/loss:{' '}
            {join(
              Object.entries(gains).map(
                ([currency, amount]) => `${currency} ${formatSigned(amount)}`,
              ),
            )}
          </p>
        </>
      )}
    </div>
  )
}

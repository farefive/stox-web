import { convertMoney, costOf, currencyOf, formatMoney, formatPercent, formatSigned } from '../format.js'
import { currencyHeading, groupByCurrency, pricedRows } from '../insights.js'

// One card for one currency.
// Props:
//   currency - 'USD' or 'SAR'
//   cost     - total cost of every holding in this currency
//   rows     - the priced holdings in this currency (see pricedRows in insights.js)
//   total    - how many holdings this currency has, priced or not
//   converted - true when every holding was converted to this currency
function CurrencyCard({ currency, cost, rows, total, converted }) {
  const value = rows.reduce((sum, row) => sum + row.value, 0)
  const pricedCost = rows.reduce((sum, row) => sum + row.cost, 0)
  const pnl = rows.reduce((sum, row) => sum + row.pnl, 0)
  const percent = pricedCost > 0 ? (pnl / pricedCost) * 100 : 0

  const ranked = [...rows].sort((a, b) => b.percent - a.percent)
  const best = ranked[0]
  const worst = ranked[ranked.length - 1]

  return (
    <article className="summary-card">
      <h3>{currencyHeading(currency, converted)}</h3>
      <dl>
        <dt>Total cost</dt>
        <dd>{formatMoney(cost, currency)}</dd>

        {rows.length > 0 ? (
          <>
            <dt>Market value{rows.length < total && ' (priced only)'}</dt>
            <dd>{formatMoney(value, currency)}</dd>

            <dt>Profit/loss</dt>
            <dd className={pnl >= 0 ? 'gain' : 'loss'}>
              {formatSigned(pnl)} ({formatPercent(percent)})
            </dd>

            {rows.length > 1 && (
              <>
                <dt>Best</dt>
                <dd>
                  {best.holding.ticker}{' '}
                  <span className={best.percent >= 0 ? 'gain' : 'loss'}>{formatPercent(best.percent)}</span>
                </dd>
                <dt>Worst</dt>
                <dd>
                  {worst.holding.ticker}{' '}
                  <span className={worst.percent >= 0 ? 'gain' : 'loss'}>{formatPercent(worst.percent)}</span>
                </dd>
              </>
            )}
          </>
        ) : (
          <>
            <dt>Market value</dt>
            <dd className="muted">No prices yet</dd>
          </>
        )}
      </dl>
    </article>
  )
}

// A summary of the portfolio on screen, one card per currency.
// Props:
//   holdings - the holdings to summarise
//   prices   - object from the prices API, keyed "MARKET:TICKER"
//   display  - 'USD' or 'SAR' to convert everything, or null to keep each market's currency
export default function SummaryCards({ holdings, prices, display = null }) {
  if (holdings.length === 0) {
    return null
  }

  const costs = {}
  const totals = {}
  holdings.forEach((holding) => {
    const own = currencyOf(holding.market)
    const currency = display || own
    costs[currency] = (costs[currency] || 0) + convertMoney(costOf(holding), own, currency)
    totals[currency] = (totals[currency] || 0) + 1
  })
  const priced = groupByCurrency(pricedRows(holdings, prices, display))

  return (
    <section aria-labelledby="summary-heading">
      <h2 id="summary-heading">Summary</h2>
      <div className="summary-cards">
        {Object.keys(costs).map((currency) => (
          <CurrencyCard
            key={currency}
            currency={currency}
            cost={costs[currency]}
            rows={priced[currency] || []}
            total={totals[currency]}
            converted={display !== null}
          />
        ))}
      </div>
    </section>
  )
}

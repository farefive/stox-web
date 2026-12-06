import { formatPercent, formatSigned } from '../format.js'
import { pricedRows } from '../insights.js'

// Return of every priced holding in percent, best first. Losses grow to the left of the
// middle line and gains to the right. The percentage is used (not the amount) because
// it can be compared between US and Saudi stocks.
// Props:
//   holdings - the holdings on screen
//   prices   - object from the prices API, keyed "MARKET:TICKER"
//   display  - 'USD' or 'SAR' to convert the amounts, or null to keep each market's currency
export default function PnlChart({ holdings, prices, display = null }) {
  const rows = pricedRows(holdings, prices, display).sort((a, b) => b.percent - a.percent)

  if (rows.length === 0) {
    return null
  }

  // The longest bar fills one half; the others are scaled to it.
  const biggest = Math.max(...rows.map((row) => Math.abs(row.percent)), 0.01)

  return (
    <section aria-labelledby="pnl-heading">
      <h2 id="pnl-heading">Profit/loss by holding</h2>
      <p className="hint">Return on what you paid, in percent. Best first.</p>
      <ul className="pnl-chart">
        {rows.map((row) => {
          const width = (Math.abs(row.percent) / biggest) * 100
          const className = row.pnl >= 0 ? 'gain' : 'loss'
          return (
            <li key={row.holding.id}>
              <span className="pnl-name">{row.holding.ticker}</span>
              {/* The bars are only a picture: the figures next to them carry the information. */}
              <span className="pnl-track" aria-hidden="true">
                <span className="pnl-half pnl-negative">
                  {row.percent < 0 && <span className="pnl-bar loss-bar" style={{ width: `${width}%` }} />}
                </span>
                <span className="pnl-half pnl-positive">
                  {row.percent >= 0 && <span className="pnl-bar gain-bar" style={{ width: `${width}%` }} />}
                </span>
              </span>
              <span className={`pnl-figures ${className}`}>
                {formatPercent(row.percent)} ({row.currency} {formatSigned(row.pnl)})
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

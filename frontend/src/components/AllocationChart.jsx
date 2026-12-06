import { formatMoney } from '../format.js'
import { currencyHeading, groupByCurrency, pricedRows } from '../insights.js'

// Colours for the biggest holdings; everything smaller is grouped as "Other".
const COLORS = ['#00d4aa', '#58a6ff', '#e3b341', '#bc8cff', '#f778ba', '#ffa657']
const OTHER_COLOR = '#6e7681'

// One stacked bar for one currency, with a legend that holds the exact numbers.
// Props:
//   currency - 'USD' or 'SAR'
//   rows     - the priced holdings in this currency (see pricedRows in insights.js)
//   converted - true when every holding was converted to this currency
function Allocation({ currency, rows, converted }) {
  const total = rows.reduce((sum, row) => sum + row.value, 0)
  if (total <= 0) {
    return null
  }

  const sorted = [...rows].sort((a, b) => b.value - a.value)
  const slices = sorted.slice(0, COLORS.length).map((row, index) => ({
    label: row.holding.ticker,
    value: row.value,
    color: COLORS[index],
  }))
  const rest = sorted.slice(COLORS.length)
  if (rest.length > 0) {
    slices.push({
      label: `Other (${rest.length})`,
      value: rest.reduce((sum, row) => sum + row.value, 0),
      color: OTHER_COLOR,
    })
  }

  return (
    <div className="allocation">
      <h3>{currencyHeading(currency, converted)}</h3>
      {/* The bar is only a picture: the legend below says the same in words and numbers. */}
      <div className="stack" aria-hidden="true">
        {slices.map((slice) => (
          <div
            key={slice.label}
            className="stack-segment"
            style={{ width: `${(slice.value / total) * 100}%`, background: slice.color }}
          />
        ))}
      </div>
      <ul className="legend">
        {slices.map((slice) => (
          <li key={slice.label}>
            <span className="swatch" style={{ background: slice.color }} aria-hidden="true" />
            <strong>{slice.label}</strong> {((slice.value / total) * 100).toFixed(1)}% &middot;{' '}
            {formatMoney(slice.value, currency)}
          </li>
        ))}
      </ul>
    </div>
  )
}

// How the money is split between holdings, by market value, one bar per currency.
// Props:
//   holdings - the holdings on screen
//   prices   - object from the prices API, keyed "MARKET:TICKER"
//   display  - 'USD' or 'SAR' to convert everything, or null to keep each market's currency
export default function AllocationChart({ holdings, prices, display = null }) {
  const groups = groupByCurrency(pricedRows(holdings, prices, display))
  const currencies = Object.keys(groups)

  if (currencies.length === 0) {
    return null
  }

  return (
    <section aria-labelledby="allocation-heading">
      <h2 id="allocation-heading">Allocation</h2>
      <p className="hint">
        Share of market value.{' '}
        {display ? `Everything is shown in ${display}.` : 'Saudi and US stocks are shown separately because they use different currencies.'}
      </p>
      {currencies.map((currency) => (
        <Allocation key={currency} currency={currency} rows={groups[currency]} converted={display !== null} />
      ))}
    </section>
  )
}

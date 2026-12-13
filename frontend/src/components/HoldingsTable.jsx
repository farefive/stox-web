import { useEffect, useState } from 'react'
import HoldingRow from './HoldingRow.jsx'
import { priceKey } from '../format.js'

const COLUMNS = [
  { key: 'ticker', label: 'Ticker' },
  { key: 'market', label: 'Market', hideOnSmall: true },
  { key: 'quantity', label: 'Shares', numeric: true },
  { key: 'average', label: 'Avg buy price', numeric: true, hideOnSmall: true },
  { key: 'cost', label: 'Cost', numeric: true, hideOnSmall: true },
  { key: 'price', label: 'Price', numeric: true },
  { key: 'pnl', label: 'P&L', numeric: true },
]

const DEFAULT_ORDER = COLUMNS.map((column) => column.key)

// Reads the column order the user saved in a cookie ("columns=ticker,market,..."),
// or the default order when there is none or it is not a valid order.
function savedOrder() {
  const found = document.cookie.split(';').map((part) => part.trim()).find((part) => part.startsWith('columns='))
  if (!found) return DEFAULT_ORDER
  const keys = found.slice('columns='.length).split(',')
  const valid = keys.length === DEFAULT_ORDER.length && DEFAULT_ORDER.every((key) => keys.includes(key))
  return valid ? keys : DEFAULT_ORDER
}

// The holdings table with sortable column headers. Each header also has two small
// buttons that move the column left or right; the order is kept in a cookie.
// Props:
//   holdings      - array of holdings (already filtered and sorted)
//   prices        - object from the prices API, keyed "MARKET:TICKER"
//   sortKey       - which column is sorted ('ticker', 'price', ...)
//   sortDirection - 'asc' or 'desc'
//   onSort(key)   - called when a column header is clicked
//   onSave, onDelete - passed down to every row
export default function HoldingsTable({
  holdings,
  prices,
  sortKey,
  sortDirection,
  onSort,
  onSave,
  onDelete,
}) {
  const [order, setOrder] = useState(savedOrder)

  useEffect(() => {
    document.cookie = `columns=${order.join(',')}; max-age=${365 * 24 * 60 * 60}; path=/`
  }, [order])

  // Swaps a column with its neighbour. direction is -1 (left) or +1 (right).
  function move(key, direction) {
    const from = order.indexOf(key)
    const to = from + direction
    if (to < 0 || to >= order.length) return
    const next = [...order]
    next[from] = next[to]
    next[to] = key
    setOrder(next)
  }

  const orderedColumns = order.map((key) => COLUMNS.find((column) => column.key === key))
  const isDefault = order.every((key, index) => key === DEFAULT_ORDER[index])

  return (
    <div className="table-wrap">
      <table>
        <caption className="visually-hidden">
          Your holdings. Use the column header buttons to sort.
        </caption>
        <thead>
          <tr>
            <th scope="col" className="logo-cell">
              <span className="visually-hidden">Logo</span>
            </th>
            {orderedColumns.map((column, index) => {
              const active = sortKey === column.key
              const order = active ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'
              return (
                <th
                  key={column.key}
                  scope="col"
                  className={[column.numeric && 'num', column.hideOnSmall && 'hide-small']
                    .filter(Boolean)
                    .join(' ')}
                  aria-sort={order}
                >
                  <button type="button" className="sort-button" onClick={() => onSort(column.key)}>
                    {column.label}
                    {active && (sortDirection === 'asc' ? ' ▲' : ' ▼')}
                  </button>
                  <span className="move-buttons">
                    <button
                      type="button"
                      className="move-button"
                      onClick={() => move(column.key, -1)}
                      disabled={index === 0}
                      aria-label={`Move ${column.label} column left`}
                    >
                      ◀
                    </button>
                    <button
                      type="button"
                      className="move-button"
                      onClick={() => move(column.key, 1)}
                      disabled={index === orderedColumns.length - 1}
                      aria-label={`Move ${column.label} column right`}
                    >
                      ▶
                    </button>
                  </span>
                </th>
              )
            })}
            <th scope="col" className="num">
              <span className="visually-hidden">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {holdings.map((holding) => (
            <HoldingRow
              key={holding.id}
              holding={holding}
              priceInfo={prices[priceKey(holding)]}
              onSave={onSave}
              onDelete={onDelete}
              columns={order}
            />
          ))}
        </tbody>
      </table>
      {!isDefault && (
        <button type="button" className="secondary reset-columns" onClick={() => setOrder(DEFAULT_ORDER)}>
          Reset column order
        </button>
      )}
    </div>
  )
}

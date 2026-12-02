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

// The holdings table with sortable column headers.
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
  return (
    <div className="table-wrap">
      <table>
        <caption className="visually-hidden">
          Your holdings. Use the column header buttons to sort.
        </caption>
        <thead>
          <tr>
            {COLUMNS.map((column) => {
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
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}

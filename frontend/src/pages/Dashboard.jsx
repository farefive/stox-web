import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import HoldingsTable from '../components/HoldingsTable.jsx'
import Totals from '../components/Totals.jsx'
import { useHoldings } from '../contexts/HoldingsContext.jsx'
import { costOf, pnlOf, priceKey } from '../format.js'
import usePageTitle from '../usePageTitle.js'

// The main portfolio holds everything; the other two are the US and Saudi stocks.
const PORTFOLIOS = [
  { key: 'all', label: 'Main portfolio (all holdings)', market: null },
  { key: 'us', label: 'US market', market: 'US' },
  { key: 'tadawul', label: 'Saudi market (Tadawul)', market: 'Tadawul' },
]

// Holdings without a price sort below the others.
const NO_VALUE = -Infinity

function sortValue(holding, key, prices) {
  const info = prices[priceKey(holding)]
  const hasPrice = info && info.price !== null

  switch (key) {
    case 'quantity':
      return Number(holding.quantity)
    case 'average':
      return Number(holding.average_buy_price)
    case 'cost':
      return costOf(holding)
    case 'price':
      return hasPrice ? info.price : NO_VALUE
    case 'pnl':
      return hasPrice ? pnlOf(holding, info.price) : NO_VALUE
    default:
      return holding[key] // ticker and market are text
  }
}

export default function Dashboard() {
  usePageTitle('Your holdings')
  const {
    holdings, loading, loadError, reload,
    prices, pricesLoading, pricesError, refreshPrices,
    changeHolding, removeHolding,
  } = useHoldings()
  const [filter, setFilter] = useState('')
  const [sortKey, setSortKey] = useState('ticker')
  const [sortDirection, setSortDirection] = useState('asc')

  // The chosen portfolio lives in the address (?portfolio=us), so it survives a
  // refresh and can be linked to.
  const [searchParams, setSearchParams] = useSearchParams()
  const selected = PORTFOLIOS.find((p) => p.key === searchParams.get('portfolio')) || PORTFOLIOS[0]

  function handlePortfolioChange(event) {
    const key = event.target.value
    setSearchParams(key === 'all' ? {} : { portfolio: key })
    setFilter('')
  }

  // Mouse (or keyboard Enter on the focused header button): click to sort.
  function handleSort(key) {
    if (key === sortKey) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDirection('asc')
    }
  }

  // Keyboard: Escape clears the search box.
  function handleFilterKeyDown(event) {
    if (event.key === 'Escape') {
      setFilter('')
    }
  }

  const countFor = (portfolio) =>
    holdings.filter((holding) => !portfolio.market || holding.market === portfolio.market).length

  const inPortfolio = holdings.filter(
    (holding) => !selected.market || holding.market === selected.market,
  )

  const direction = sortDirection === 'asc' ? 1 : -1
  const visible = inPortfolio
    .filter((holding) => holding.ticker.toLowerCase().includes(filter.trim().toLowerCase()))
    .sort((a, b) => {
      const first = sortValue(a, sortKey, prices)
      const second = sortValue(b, sortKey, prices)
      if (first < second) return -1 * direction
      if (first > second) return 1 * direction
      return 0
    })

  // Prices the server could not refresh ('stale' = showing an older saved price),
  // for the holdings in the chosen portfolio only.
  const priceProblems = inPortfolio
    .map((holding) => prices[priceKey(holding)])
    .filter((info) => info && (info.source === 'stale' || info.source === 'unavailable'))
  const problemMessages = [...new Set(priceProblems.map((info) => info.message))]

  return (
    <section className="card">
      <h1>Your holdings</h1>

      {loading && <p>Loading…</p>}

      {loadError && (
        <div role="alert">
          <p className="error">
            Could not load holdings: {loadError} Is the PHP server running?
          </p>
          <button type="button" onClick={reload}>Try again</button>
        </div>
      )}

      {!loading && !loadError && holdings.length === 0 && (
        <p>
          No holdings yet. <Link to="/add">Add your first purchase</Link>.
        </p>
      )}

      {holdings.length > 0 && (
        <>
          <div className="toolbar">
            <label>
              Portfolio
              <select value={selected.key} onChange={handlePortfolioChange}>
                {PORTFOLIOS.map((portfolio) => (
                  <option key={portfolio.key} value={portfolio.key}>
                    {portfolio.label} ({countFor(portfolio)})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Search by ticker
              <input
                type="search"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                onKeyDown={handleFilterKeyDown}
                placeholder="AAPL or 2222"
                autoComplete="off"
              />
            </label>
            <p className="result-count" aria-live="polite">
              Showing {visible.length} of {inPortfolio.length}
            </p>
            <button
              type="button"
              className="secondary"
              onClick={refreshPrices}
              disabled={pricesLoading}
            >
              {pricesLoading ? 'Updating prices…' : 'Refresh prices'}
            </button>
          </div>

          {pricesError && (
            <p className="error" role="alert">Could not load prices: {pricesError}</p>
          )}
          {!pricesLoading && !pricesError && priceProblems.length > 0 && (
            <p className="warning" role="alert">
              Could not update {priceProblems.length} price{priceProblems.length > 1 ? 's' : ''}:{' '}
              {problemMessages.join(' ')} Saved prices are shown where available.
            </p>
          )}

          {inPortfolio.length === 0 && (
            <p>
              Nothing in this portfolio yet. <Link to="/add">Add a purchase</Link>.
            </p>
          )}

          {inPortfolio.length > 0 && visible.length > 0 && (
            <HoldingsTable
              holdings={visible}
              prices={prices}
              sortKey={sortKey}
              sortDirection={sortDirection}
              onSort={handleSort}
              onSave={changeHolding}
              onDelete={removeHolding}
            />
          )}
          {inPortfolio.length > 0 && visible.length === 0 && (
            <p>No holdings match &ldquo;{filter}&rdquo;. Press Escape to clear the search.</p>
          )}

          <Totals holdings={inPortfolio} prices={prices} />
          <p className="hint">
            Tip: double-click a row to edit it. Enter saves, Escape cancels. Prices are saved for
            5 minutes (US) or 15 minutes (Saudi, which the free plan delays anyway), so refreshing
            often does not use up the free request limits.
          </p>
        </>
      )}
    </section>
  )
}

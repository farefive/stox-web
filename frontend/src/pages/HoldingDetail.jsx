import { Link, useParams } from 'react-router'
import PnlDisplay from '../components/PnlDisplay.jsx'
import PriceDisplay from '../components/PriceDisplay.jsx'
import { useHoldings } from '../contexts/HoldingsContext.jsx'
import { costOf, currencyOf, formatMoney, formatSigned, pnlOf, priceKey } from '../format.js'
import usePageTitle from '../usePageTitle.js'

// Details for one holding, found from the id in the URL (/holdings/:id).
export default function HoldingDetail() {
  const { id } = useParams()
  const { holdings, loading, loadError, prices } = useHoldings()
  const holding = holdings.find((item) => String(item.id) === id)

  // Hooks must run on every render, so this comes before the early returns below.
  usePageTitle(holding ? holding.ticker : 'Holding')

  if (loading) {
    return <p>Loading…</p>
  }
  if (loadError) {
    return <p className="error" role="alert">Could not load holdings: {loadError}</p>
  }

  if (!holding) {
    return (
      <section className="card">
        <h1>Holding not found</h1>
        <p>There is no holding with id {id}. It may have been deleted.</p>
        <Link to="/">Back to dashboard</Link>
      </section>
    )
  }

  const currency = currencyOf(holding.market)
  const info = prices[priceKey(holding)]
  const hasPrice = info && info.price !== null
  const cost = costOf(holding)

  return (
    <section className="card">
      <h1>{holding.ticker}</h1>
      <dl className="details">
        <dt>Market</dt>
        <dd>{holding.market} ({currency})</dd>
        <dt>Portfolio</dt>
        <dd>{holding.portfolio_name}</dd>
        <dt>Shares</dt>
        <dd>{Number(holding.quantity)}</dd>
        <dt>Average buy price</dt>
        <dd>{formatMoney(Number(holding.average_buy_price), currency)}</dd>
        <dt>Total cost</dt>
        <dd>{formatMoney(cost, currency)}</dd>
        <dt>Current price</dt>
        <dd><PriceDisplay info={info} currency={currency} /></dd>
        {hasPrice && (
          <>
            <dt>Market value</dt>
            <dd>{formatMoney(Number(holding.quantity) * info.price, currency)}</dd>
            <dt>Profit/loss</dt>
            <dd>
              <PnlDisplay holding={holding} info={info} /> {currency}
              {cost > 0 && ` (${formatSigned((pnlOf(holding, info.price) / cost) * 100)}%)`}
            </dd>
          </>
        )}
      </dl>
      {info && info.message && <p className="hint">Price note: {info.message}</p>}
      <Link to="/">Back to dashboard</Link>
    </section>
  )
}

import { formatMoney } from '../format.js'

// Shows the current price of a stock.
// Props:
//   info     - { price, source, delayed, message } from the prices API, or undefined if not loaded
//   currency - 'USD' or 'SAR'
export default function PriceDisplay({ info, currency }) {
  if (!info) {
    return <span className="muted">—</span>
  }
  if (info.price === null) {
    return <span className="muted" title={info.message}>n/a</span>
  }

  // Small notes under the price: "delayed" (about 15 minutes old) and/or "saved"
  // (the price service failed, so an older saved price is shown).
  const notes = []
  if (info.delayed) notes.push('delayed')
  if (info.source === 'stale') notes.push('saved')
  const title = info.source === 'stale'
    ? info.message
    : info.delayed ? 'This price is about 15 minutes old (free plan).' : undefined

  return (
    <>
      {formatMoney(info.price, currency)}
      {notes.length > 0 && (
        <small className="muted note" title={title}>({notes.join(', ')})</small>
      )}
    </>
  )
}

import { formatSigned, pnlOf } from '../format.js'

// Shows profit or loss for a holding. The sign (+ or -) is always printed,
// so it never depends on colour alone.
// Props:
//   holding - the holding
//   info    - { price } from the prices API, or undefined
export default function PnlDisplay({ holding, info }) {
  if (!info || info.price === null) {
    return <span className="muted">—</span>
  }
  const pnl = pnlOf(holding, info.price)
  return <span className={pnl >= 0 ? 'gain' : 'loss'}>{formatSigned(pnl)}</span>
}

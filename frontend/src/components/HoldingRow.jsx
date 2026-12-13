import { Fragment, useState } from 'react'
import { Link } from 'react-router'
import PnlDisplay from './PnlDisplay.jsx'
import PriceDisplay from './PriceDisplay.jsx'
import { costOf, currencyOf, formatMoney } from '../format.js'
import StockLogo from './StockLogo.jsx'
import { numbersOnly, validateChanges } from '../validation.js'

// One table row. It can show the holding, edit it, or confirm a delete.
// Props:
//   holding   - { id, ticker, market, quantity, average_buy_price }
//   priceInfo - { price, source, message } from the prices API, or undefined
//   onSave    - async (id, { quantity, price }) -> saves the edit
//   onDelete  - async (id) -> deletes the holding
//   columns   - the keys of the data columns in the order the user chose, for example ['ticker', 'market', ...]
export default function HoldingRow({ holding, priceInfo, onSave, onDelete, columns }) {
  const [mode, setMode] = useState('view') // 'view' | 'edit' | 'confirm-delete'
  const [values, setValues] = useState({ quantity: '', price: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const currency = currencyOf(holding.market)

  function startEdit() {
    setValues({
      quantity: String(Number(holding.quantity)),
      price: String(Number(holding.average_buy_price)),
    })
    setErrors({})
    setMessage('')
    setMode('edit')
  }

  function backToView() {
    setErrors({})
    setMessage('')
    setMode('view')
  }

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: numbersOnly(value) }))
  }

  async function save() {
    const problems = validateChanges(values, holding.market)
    setErrors(problems)
    if (Object.keys(problems).length > 0) {
      return
    }

    setBusy(true)
    setMessage('')
    try {
      await onSave(holding.id, values)
      setMode('view')
    } catch (err) {
      setMessage(err.message)
      setErrors(err.fields || {})
    } finally {
      setBusy(false)
    }
  }

  async function confirmDelete() {
    setBusy(true)
    setMessage('')
    try {
      await onDelete(holding.id)
    } catch (err) {
      setMessage(err.message)
      setBusy(false)
    }
    // On success the row disappears, so there is nothing more to reset.
  }

  // Keyboard: Enter saves, Escape cancels while an edit box is focused.
  function handleEditKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      save()
    } else if (event.key === 'Escape') {
      backToView()
    }
  }

  // One cell for each data column. The row shows them in the order the user chose.
  const cells = {
    ticker: (
      <td key="ticker">
        <Link to={`/holdings/${holding.id}`}><strong>{holding.ticker}</strong></Link>
      </td>
    ),
    market: <td key="market" className="hide-small">{holding.market}</td>,
    quantity: <td key="quantity" className="num">{Number(holding.quantity)}</td>,
    average: (
      <td key="average" className="num hide-small">
        {formatMoney(Number(holding.average_buy_price), currency)}
      </td>
    ),
    cost: <td key="cost" className="num hide-small">{formatMoney(costOf(holding), currency)}</td>,
    price: <td key="price" className="num"><PriceDisplay info={priceInfo} currency={currency} /></td>,
    pnl: <td key="pnl" className="num"><PnlDisplay holding={holding} info={priceInfo} /></td>,
  }

  const problems = [errors.quantity, errors.price, message].filter(Boolean)
  const problemRow = problems.length > 0 && (
    <tr className="problem-row">
      <td colSpan="9">
        <p className="error" role="alert">{problems.join(' ')}</p>
      </td>
    </tr>
  )

  if (mode === 'edit') {
    return (
      <Fragment>
        <tr className="editing">
          <td className="logo-cell"><StockLogo ticker={holding.ticker} market={holding.market} /></td>
          <td><strong>{holding.ticker}</strong></td>
          <td colSpan="6">
            <div className="edit-fields">
              <label>
                Shares
                <input
                  name="quantity"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={values.quantity}
                  onChange={handleChange}
                  onKeyDown={handleEditKeyDown}
                  aria-invalid={Boolean(errors.quantity)}
                  autoFocus
                />
              </label>
              <label>
                Avg buy price
                <input
                  name="price"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={values.price}
                  onChange={handleChange}
                  onKeyDown={handleEditKeyDown}
                  aria-invalid={Boolean(errors.price)}
                />
              </label>
            </div>
          </td>
          <td className="num actions">
            <button type="button" onClick={save} disabled={busy}>Save</button>
            <button type="button" className="secondary" onClick={backToView} disabled={busy}>Cancel</button>
          </td>
        </tr>
        {problemRow}
      </Fragment>
    )
  }

  return (
    <Fragment>
      {/* Mouse: double-click a row to edit it. The Edit button does the same. */}
      <tr onDoubleClick={startEdit}>
        <td className="logo-cell"><StockLogo ticker={holding.ticker} market={holding.market} /></td>
        {columns.map((key) => cells[key])}
        <td className="num actions">
          {mode === 'confirm-delete' ? (
            <>
              <span className="confirm-text">Delete {holding.ticker}?</span>
              <button type="button" className="danger" onClick={confirmDelete} disabled={busy}>
                Yes, delete
              </button>
              <button type="button" className="secondary" onClick={backToView} disabled={busy}>
                Cancel
              </button>
            </>
          ) : (
            <>
              <button type="button" className="secondary" onClick={startEdit}>Edit</button>
              <button type="button" className="secondary" onClick={() => setMode('confirm-delete')}>
                Delete
              </button>
            </>
          )}
        </td>
      </tr>
      {problemRow}
    </Fragment>
  )
}

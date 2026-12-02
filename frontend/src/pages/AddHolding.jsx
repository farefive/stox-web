import { useNavigate } from 'react-router'
import HoldingForm from '../components/HoldingForm.jsx'
import { useHoldings } from '../contexts/HoldingsContext.jsx'
import usePageTitle from '../usePageTitle.js'

export default function AddHolding() {
  usePageTitle('Add a purchase')
  const { addPurchase } = useHoldings()
  const navigate = useNavigate()

  async function handleSubmit(values) {
    await addPurchase(values)
    navigate('/') // imperative navigation: go to the dashboard after saving
  }

  return (
    <section className="card">
      <h1>Add a purchase</h1>
      <p className="hint">
        Buying a stock you already own adds to its shares and recalculates the average buy price.
      </p>
      <HoldingForm onSubmit={handleSubmit} />
    </section>
  )
}

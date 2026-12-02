import { createContext, useContext, useEffect, useState } from 'react'
import { addHolding, deleteHolding, getHoldings, getPrices, updateHolding } from '../api.js'

// Holds the portfolio and its live prices for the whole app, so every page shares one copy.
const HoldingsContext = createContext()

export const useHoldings = () => useContext(HoldingsContext)

export function HoldingsProvider({ children }) {
  const [holdings, setHoldings] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  // Prices are loaded separately: a slow or failing price service must not
  // stop the holdings from showing.
  const [prices, setPrices] = useState({})
  const [pricesLoading, setPricesLoading] = useState(true)
  const [pricesError, setPricesError] = useState('')

  async function reload() {
    try {
      setHoldings(await getHoldings())
      setLoadError('')
    } catch (err) {
      setLoadError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function refreshPrices() {
    setPricesLoading(true)
    try {
      setPrices(await getPrices())
      setPricesError('')
    } catch (err) {
      setPricesError(err.message)
    } finally {
      setPricesLoading(false)
    }
  }

  useEffect(() => {
    reload()
    refreshPrices()
  }, [])

  // These throw when the server refuses, so the caller can show the message.
  async function addPurchase(values) {
    await addHolding(values)
    await reload()
    refreshPrices() // a new stock needs a price (not awaited, so the page can move on)
  }

  async function changeHolding(id, changes) {
    await updateHolding(id, changes)
    await reload()
  }

  async function removeHolding(id) {
    await deleteHolding(id)
    await reload()
  }

  const value = {
    holdings,
    loading,
    loadError,
    reload,
    prices,
    pricesLoading,
    pricesError,
    refreshPrices,
    addPurchase,
    changeHolding,
    removeHolding,
  }

  return <HoldingsContext.Provider value={value}>{children}</HoldingsContext.Provider>
}

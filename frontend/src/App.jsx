import { BrowserRouter, Routes, Route } from 'react-router'
import Layout from './components/Layout.jsx'
import { HoldingsProvider } from './contexts/HoldingsContext.jsx'
import Dashboard from './pages/Dashboard.jsx'
import AddHolding from './pages/AddHolding.jsx'
import HoldingDetail from './pages/HoldingDetail.jsx'
import About from './pages/About.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <HoldingsProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/add" element={<AddHolding />} />
            <Route path="/holdings/:id" element={<HoldingDetail />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HoldingsProvider>
    </BrowserRouter>
  )
}

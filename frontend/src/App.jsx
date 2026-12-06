import { BrowserRouter, Routes, Route, Outlet } from 'react-router'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { AuthProvider } from './contexts/AuthContext.jsx'
import { HoldingsProvider } from './contexts/HoldingsContext.jsx'
import Dashboard from './pages/Dashboard.jsx'
import AddHolding from './pages/AddHolding.jsx'
import HoldingDetail from './pages/HoldingDetail.jsx'
import Login from './pages/Login.jsx'
import About from './pages/About.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            {/* Public pages */}
            <Route path="/login" element={<Login />} />
            <Route path="/about" element={<About />} />

            {/* Private pages: ProtectedRoute sends visitors who are not logged in to /login.
                The portfolio (and its price requests) is only loaded once someone is logged in. */}
            <Route
              element={
                <ProtectedRoute>
                  <HoldingsProvider>
                    <Outlet />
                  </HoldingsProvider>
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<Dashboard />} />
              <Route path="/add" element={<AddHolding />} />
              <Route path="/holdings/:id" element={<HoldingDetail />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

import { Routes, Route, Navigate } from 'react-router-dom'
import { useSupabase } from './providers/SupabaseProvider'
import { Toaster } from './components/ui/toaster'

// Pages
import Layout from './layouts/Layout'
import Dashboard from './pages/Dashboard'
import Assets from './pages/Assets'
import Subscriptions from './pages/Subscriptions'
import Costs from './pages/Costs'
import Settings from './pages/Settings'
import Auth from './pages/Auth'

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, loading } = useSupabase()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/auth" replace />
  }

  return <>{children}</>
}

function App() {
  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path="/auth" element={<Auth />} />

        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="assets" element={<Assets />} />
          <Route path="subscriptions" element={<Subscriptions />} />
          <Route path="costs" element={<Costs />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </>
  )
}

export default App

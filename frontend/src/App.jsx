import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth'
import Layout from './components/Layout'
import { Spinner } from './components/ui'
import Landing from './pages/Landing'
import { Login, Register } from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Inbox from './pages/Inbox'
import SimLanding from './pages/SimLanding'
import Learn from './pages/Learn'
import Tools from './pages/Tools'
import Leaderboard from './pages/Leaderboard'
import Admin from './pages/Admin'
import ScenarioEditor from './pages/ScenarioEditor'

function Protected({ children, admin = false }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace />
  if (admin && user.role !== 'admin') return <Navigate to="/app" replace />
  return children
}

function PublicOnly({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  return user ? <Navigate to="/app" replace /> : children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicOnly><Landing /></PublicOnly>} />
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />
      <Route path="/sim/:id" element={<Protected><SimLanding /></Protected>} />
      <Route path="/app" element={<Protected><Layout /></Protected>}>
        <Route index element={<Dashboard />} />
        <Route path="inbox" element={<Inbox />} />
        <Route path="inbox/:id" element={<Inbox />} />
        <Route path="learn" element={<Learn />} />
        <Route path="tools" element={<Tools />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="admin" element={<Protected admin><Admin /></Protected>} />
        <Route path="admin/scenarios/new" element={<Protected admin><ScenarioEditor /></Protected>} />
        <Route path="admin/scenarios/:id" element={<Protected admin><ScenarioEditor /></Protected>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

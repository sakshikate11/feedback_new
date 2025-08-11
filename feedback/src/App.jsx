import { Link, Route, Routes, useLocation } from 'react-router-dom'
import Shopper from './pages/Shopper'
import Admin from './pages/Admin'
import { FeedbackProvider } from './store/FeedbackContext'

export default function App() {
  const location = useLocation()
  return (
    <FeedbackProvider>
      <header className="app-header">
        <div className="container header-inner">
          <h1>Smart Feedback Loop</h1>
          <nav className="tabs" aria-label="Views">
            <Link className={`tab ${location.pathname === '/' ? 'active' : ''}`} to="/">Shopper View</Link>
            <Link className={`tab ${location.pathname === '/admin' ? 'active' : ''}`} to="/admin">Admin Dashboard</Link>
          </nav>
        </div>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Shopper />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>
      <footer className="container muted small">React + Vite demo. Data stored in localStorage.</footer>
    </FeedbackProvider>
  )
}



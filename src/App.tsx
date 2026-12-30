import { useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Header } from './components/layout/Header'
import { Sidebar } from './components/layout/Sidebar'
import { Overview } from './pages/Overview'
import { PlaceholderPage } from './pages/PlaceholderPage'
import { FinancialCoach } from './pages/FinancialCoach'

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  return <div className="app-shell"><Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)}/><main className="main-area"><Header onMenuClick={() => setSidebarOpen(true)}/><Routes location={location}><Route path="/" element={<Overview/>}/><Route path="/transactions" element={<PlaceholderPage path="/transactions"/>}/><Route path="/ai-coach" element={<FinancialCoach/>}/><Route path="/goals" element={<PlaceholderPage path="/goals"/>}/><Route path="/settings" element={<PlaceholderPage path="/settings"/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes><footer className="app-footer"><span>© 2026 NETRA</span><span>Built to make every ride count.</span></footer></main></div>
}
export default function App() { return <AppLayout/> }

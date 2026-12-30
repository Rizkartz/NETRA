import { Bell, Menu, Moon, Sun } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useTheme } from '../../contexts/ThemeContext'

const titles: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Overview', subtitle: 'A clear view of your money, all in one place.' },
  '/transactions': { title: 'Transactions', subtitle: 'Keep track of every rupiah coming in and going out.' },
  '/ai-coach': { title: 'AI Financial Coach', subtitle: 'Make sense of your finances with a little help from AI.' },
  '/goals': { title: 'Financial Goals', subtitle: 'Build a plan and make progress at your own pace.' },
  '/settings': { title: 'Settings', subtitle: 'Manage your account and preferences.' },
}

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const page = titles[location.pathname] ?? titles['/']
  return <header className="topbar">
    <div className="topbar-left"><button className="icon-button menu-button" onClick={onMenuClick} aria-label="Open navigation"><Menu size={21}/></button><div><div className="page-eyebrow">YOUR FINANCIAL SPACE</div><h1>{page.title}</h1><p>{page.subtitle}</p></div></div>
    <div className="topbar-actions"><button className="icon-button theme-button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} title="Toggle theme">{theme === 'light' ? <Moon size={18}/> : <Sun size={18}/>}</button><button className="icon-button notification-button" aria-label="Notifications"><Bell size={18}/><i/></button><div className="header-avatar">DR</div></div>
  </header>
}

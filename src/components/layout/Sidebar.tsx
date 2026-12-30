import { NavLink } from 'react-router-dom'
import { Activity, ArrowLeftRight, Bot, ChevronLeft, CircleHelp, Goal, LayoutDashboard, Settings, X } from 'lucide-react'

type Props = { open: boolean; onClose: () => void }
const navigation = [
  { label: 'Overview', to: '/', icon: LayoutDashboard },
  { label: 'Transactions', to: '/transactions', icon: ArrowLeftRight },
  { label: 'AI Financial Coach', to: '/ai-coach', icon: Bot },
  { label: 'Financial Goals', to: '/goals', icon: Goal },
]

export function Sidebar({ open, onClose }: Props) {
  return <>
    <div className={`sidebar-backdrop ${open ? 'is-visible' : ''}`} onClick={onClose} aria-hidden="true" />
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand">
        <div className="brand-mark"><Activity size={20} strokeWidth={2.6} /></div>
        <div><div className="brand-name">NETRA</div><div className="brand-caption">FINANCIAL COMPANION</div></div>
        <button className="icon-button sidebar-close" onClick={onClose} aria-label="Close navigation"><X size={19}/></button>
      </div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="nav-list" aria-label="Main navigation">
        {navigation.map(({ label, to, icon: Icon }) => <NavLink key={to} to={to} end={to === '/'} onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <Icon size={18} strokeWidth={1.9}/><span>{label}</span>{label === 'AI Financial Coach' && <span className="nav-new">AI</span>}
        </NavLink>)}
      </nav>
      <div className="sidebar-spacer" />
      <div className="sidebar-help"><div className="help-icon"><CircleHelp size={18}/></div><div><strong>Need a hand?</strong><span>Explore how NETRA works.</span></div><ChevronLeft size={15} className="help-arrow"/></div>
      <NavLink to="/settings" onClick={onClose} className={({ isActive }) => `nav-link settings-link ${isActive ? 'active' : ''}`}><Settings size={18}/><span>Settings</span></NavLink>
      <div className="sidebar-profile"><div className="avatar">DR</div><div className="profile-copy"><strong>Demo Rider</strong><span>Driver account</span></div><span className="online-dot"/></div>
    </aside>
  </>
}

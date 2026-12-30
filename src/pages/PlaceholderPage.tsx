import { ArrowLeftRight, Bot, Goal, Settings } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const content: Record<string, { icon: LucideIcon; eyebrow: string; title: string; description: string; items: string[] }> = {
  '/transactions': { icon: ArrowLeftRight, eyebrow: 'MONEY IN, MONEY OUT', title: 'Your transactions, in one place.', description: 'Record ride income and everyday operating costs without losing track of the details.', items: ['Add income from rides', 'Record fuel, parking, data and maintenance', 'Review and filter your transaction history'] },
  '/ai-coach': { icon: Bot, eyebrow: 'YOUR FINANCIAL COMPANION', title: 'Smarter decisions start with clarity.', description: 'NETRA will use your recorded financial activity to generate useful, explainable recommendations.', items: ['Understand your net earnings', 'Explore spending patterns', 'Review AI suggestions before anything is applied'] },
  '/goals': { icon: Goal, eyebrow: 'PLAN AT YOUR OWN PACE', title: 'Give your next goal a direction.', description: 'Set a financial target and see how your daily earnings contribute to it.', items: ['Create an earnings or savings target', 'Track your progress', 'Explore a realistic daily target'] },
  '/settings': { icon: Settings, eyebrow: 'MAKE NETRA YOURS', title: 'Your account, your preferences.', description: 'Manage your profile and how you want NETRA to work for you.', items: ['Profile and account details', 'Appearance preferences', 'Financial categories'] },
}
export function PlaceholderPage({ path }: { path: string }) {
  const item = content[path] ?? content['/transactions']
  const Icon = item.icon
  return <div className="page-content placeholder-wrap"><div className="placeholder-card"><div className="placeholder-icon"><Icon size={25}/></div><div className="welcome-kicker">{item.eyebrow}</div><h2>{item.title}</h2><p>{item.description}</p><div className="coming-label">FOUNDATION IN PROGRESS</div><ul>{item.items.map(text => <li key={text}><span>✓</span>{text}</li>)}</ul><div className="placeholder-foot">This page is part of the NETRA MVP structure. Its functional workflow will be implemented next.</div></div></div>
}

import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { BookOpen, LayoutDashboard, LogOut, Mail, ScanSearch, Shield, Trophy } from 'lucide-react'
import { useAuth } from '../auth'
import { get } from '../api'
import { Logo, initials } from './ui'

export default function Layout() {
  const { user, logout } = useAuth()
  const [unread, setUnread] = useState(0)
  const loc = useLocation()

  useEffect(() => {
    get('/inbox').then(items => setUnread(items.filter(i => i.status !== 'answered').length)).catch(() => {})
  }, [loc.pathname])

  const links = [
    { to: '/app', end: true, icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/app/inbox', icon: Mail, label: 'Simulated inbox', count: unread },
    { to: '/app/learn', icon: BookOpen, label: 'Learn' },
    { to: '/app/tools', icon: ScanSearch, label: 'Link & sender checker' },
    { to: '/app/leaderboard', icon: Trophy, label: 'Leaderboard' },
  ]

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="logo"><Logo /><div>Hookwise<small>Phishing awareness simulator</small></div></div>
        <nav className="nav">
          <div className="nav-label">Training</div>
          {links.map(l => (
            <NavLink key={l.to} to={l.to} end={l.end}>
              <l.icon size={18} />{l.label}{l.count ? <span className="count">{l.count}</span> : null}
            </NavLink>
          ))}
          {user.role === 'admin' && <>
            <div className="nav-label">Administration</div>
            <NavLink to="/app/admin"><Shield size={18} />Admin console</NavLink>
          </>}
        </nav>
        <div className="sidebar-foot">
          <div className="me">
            <div className="avatar">{initials(user.name)}</div>
            <div className="grow">
              <div style={{ color: '#fff', fontWeight: 600, fontSize: 13.5 }}>{user.name}</div>
              <div style={{ fontSize: 12, color: '#8592ad' }}>{user.department} · {user.role}</div>
            </div>
            <button className="btn btn-ghost btn-sm" style={{ color: '#c9d0e0' }} onClick={logout} title="Log out" aria-label="Log out"><LogOut size={16} /></button>
          </div>
        </div>
      </aside>
      <div className="main">
        <nav className="mobile-nav">
          {links.map(l => <NavLink key={l.to} to={l.to} end={l.end}><l.icon size={15} />{l.label}</NavLink>)}
          {user.role === 'admin' && <NavLink to="/app/admin"><Shield size={15} />Admin</NavLink>}
          <a href="#" onClick={e => { e.preventDefault(); logout() }}><LogOut size={15} />Log out</a>
        </nav>
        <Outlet />
      </div>
    </div>
  )
}

export function PageHeader({ title, sub, children }) {
  return (
    <div className="topbar">
      <div>
        <h1>{title}</h1>
        {sub && <div className="muted" style={{ marginTop: 4 }}>{sub}</div>}
      </div>
      <div className="row wrap">{children}</div>
    </div>
  )
}

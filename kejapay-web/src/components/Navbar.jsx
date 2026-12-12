import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth, homeFor } from '../context/AuthContext.jsx'

const links = [
  ['/', 'Home'],
  ['/rooms', 'Vacant Rooms'],
  ['/how-it-works', 'How It Works'],
  ['/landlords', 'Landlords'],
]

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="KejaPay home">
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 23V9l8-5 8 5v14M3 23h16" />
        <circle cx="19.5" cy="16.5" r="2.8" fill="#FAF8F5" />
        <path d="M22 18.8 25 22m-1.4-1.3 1.2-1.1" />
      </svg>
      <span className="text-[15px] font-semibold tracking-[0.2em]">KEJAPAY</span>
    </Link>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, signOut } = useAuth()
  const linkCls = ({ isActive }) =>
    `text-sm transition-colors hover:text-ink ${isActive ? 'text-ink font-medium' : 'text-ink/60'}`

  return (
    <header className="mx-auto max-w-6xl px-6 pt-6">
      <nav className="flex items-center justify-between">
        <Logo />
        <div className="hidden items-center gap-9 md:flex">
          {links.map(([to, label]) => <NavLink key={to} to={to} end className={linkCls}>{label}</NavLink>)}
        </div>
        <div className="hidden items-center gap-6 md:flex">
          {user ? (<>
            <Link to={homeFor(user.role)} className="text-sm font-medium hover:text-taupe">Dashboard</Link>
            <button onClick={signOut} className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream hover:bg-ink/85">Log Out</button>
          </>) : (<>
            <Link to="/login" className="text-sm font-medium hover:text-taupe">Log In</Link>
            <Link to="/register" className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream hover:bg-ink/85">Get Started</Link>
          </>)}
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
          </svg>
        </button>
      </nav>
      {open && (
        <div className="mt-4 flex flex-col gap-4 rounded-3xl bg-sand p-6 md:hidden" onClick={() => setOpen(false)}>
          {links.map(([to, label]) => <NavLink key={to} to={to} end className={linkCls}>{label}</NavLink>)}
          {user ? (<>
            <Link to={homeFor(user.role)} className="text-sm font-medium">Dashboard</Link>
            <button onClick={signOut} className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream">Log Out</button>
          </>) : (<>
            <Link to="/login" className="text-sm font-medium">Log In</Link>
            <Link to="/register" className="rounded-full bg-ink px-5 py-3 text-center text-sm font-medium text-cream">Get Started</Link>
          </>)}
        </div>
      )}
    </header>
  )
}

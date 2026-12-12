import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-ink/10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-ink/60">
        <p><span className="font-semibold tracking-[0.2em] text-ink">KEJAPAY</span> · Smart rental living, Kenya</p>
        <nav aria-label="Footer" className="flex gap-6">
          <Link to="/rooms" className="hover:text-ink">Vacant Rooms</Link>
          <Link to="/how-it-works" className="hover:text-ink">How It Works</Link>
          <Link to="/landlords" className="hover:text-ink">Landlords</Link>
          <Link to="/login" className="hover:text-ink">Log In</Link>
        </nav>
        <p>© {new Date().getFullYear()} KejaPay</p>
      </div>
    </footer>
  )
}

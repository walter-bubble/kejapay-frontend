import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api.js'
import { kes } from '../lib/format.js'
import { useAuth } from '../context/AuthContext.jsx'
import Photo from '../components/Photo.jsx'

// Visitors use the public endpoint. If it isn't available, a logged-in tenant
// falls back to the authenticated list, which already returns vacant units only.
async function fetchVacant(isTenant) {
  try { return await api('/api/public/units') }
  catch (e) { if (isTenant) return api('/api/units?status=VACANT'); throw e }
}

export default function Rooms() {
  const { user, loading } = useAuth()
  const [units, setUnits] = useState(null)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('asc')

  useEffect(() => {
    if (loading) return
    fetchVacant(user?.role === 'TENANT').then(setUnits).catch(() => setError('Vacant rooms are unavailable right now. Please try again shortly.'))
  }, [loading, user])

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (units ?? [])
      .filter((u) => !s || `${u.propertyName} ${u.unitNumber}`.toLowerCase().includes(s))
      .sort((a, b) => (sort === 'asc' ? a.monthlyRent - b.monthlyRent : b.monthlyRent - a.monthlyRent))
  }, [units, q, sort])

  return (
    <main className="mx-auto max-w-6xl px-6 py-14">
      <p className="text-xs font-medium tracking-[0.14em] text-taupe">AVAILABLE NOW</p>
      <h1 className="mt-3 font-serif text-5xl">Vacant rooms</h1>
      <p className="mt-3 max-w-xl text-ink/65">Bedsitters, studios and family units you can move into. Create a free account to get in touch with the landlord.</p>

      <div className="mt-8 flex flex-wrap gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by property or unit" aria-label="Search rooms"
          className="w-full max-w-xs rounded-full border border-ink/25 bg-white/70 px-5 py-2.5 text-sm outline-none focus:border-ink" />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by rent"
          className="rounded-full border border-ink/25 bg-white/70 px-4 py-2.5 text-sm outline-none focus:border-ink">
          <option value="asc">Rent: low to high</option>
          <option value="desc">Rent: high to low</option>
        </select>
      </div>

      {error && <p role="alert" className="mt-8 rounded-2xl bg-sand px-5 py-4 text-sm">{error}</p>}
      {!units && !error && <p className="mt-10 text-taupe">Loading rooms…</p>}
      {units && shown.length === 0 && <p className="mt-10 text-ink/50">{units.length ? 'No rooms match your search.' : 'No vacant rooms right now. Check back soon.'}</p>}

      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((u) => (
          <li key={u.id} className="overflow-hidden rounded-[2rem] bg-sand">
            <div className="h-48"><Photo name="room.jpg" alt={`${u.propertyName}, unit ${u.unitNumber}`} /></div>
            <div className="p-6">
              <h2 className="font-serif text-2xl">{u.propertyName} · {u.unitNumber}</h2>
              <p className="mt-1 text-lg">{kes(u.monthlyRent)} <span className="text-sm text-ink/55">/ month</span></p>
              {u.landlordName && <p className="mt-3 text-sm text-ink/60">Listed by {u.landlordName}</p>}
              {u.landlordPhone ? (
                <a href={`tel:+${u.landlordPhone.replace(/\D/g, '')}`} className="mt-5 inline-block rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream">Call {u.landlordPhone}</a>
              ) : (
                <Link to={user ? '/tenant' : '/register'} className="mt-5 inline-block rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream">
                  {user ? 'Go to dashboard' : 'Sign up to enquire'}
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}

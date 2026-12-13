import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import { kes } from '../lib/format.js'
import { useAuth } from '../context/AuthContext.jsx'
import Photo from '../components/Photo.jsx'

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

const ROOM_TYPE_LABELS = {
  SINGLE_ROOM: 'Single Room',
  BEDSITTER: 'Bedsitter',
  ONE_BEDROOM: '1 Bedroom',
  TWO_BEDROOM: '2 Bedroom',
  THREE_BEDROOM: '3 Bedroom',
}

async function fetchVacant(isTenant) {
  if (isTenant) {
    return api('/api/units?status=VACANT')
  }
  return api('/api/units/vacant')
}

export default function Rooms() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [units, setUnits] = useState(null)
  const [error, setError] = useState('')
  const [bookingId, setBookingId] = useState(null)
  const [q, setQ] = useState('')
  const [roomType, setRoomType] = useState('ALL')
  const [sort, setSort] = useState('asc')

  useEffect(() => {
    if (loading) return
    fetchVacant(user?.role === 'TENANT')
      .then(setUnits)
      .catch(() => setError('Vacant rooms are unavailable right now. Please try again shortly.'))
  }, [loading, user])

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (units ?? [])
      .filter((u) => !s || `${u.propertyName} ${u.unitNumber} ${u.location ?? ''}`.toLowerCase().includes(s))
      .filter((u) => roomType === 'ALL' || u.roomType === roomType)
      .sort((a, b) => (sort === 'asc' ? a.monthlyRent - b.monthlyRent : b.monthlyRent - a.monthlyRent))
  }, [units, q, roomType, sort])

  async function handleBook(unit) {
    if (!confirm(`Book ${unit.propertyName} · Unit ${unit.unitNumber} for ${kes(unit.monthlyRent)}/month?`)) return
    setBookingId(unit.id)
    setError('')
    try {
      await api(`/api/units/${unit.id}/book`, { method: 'POST' })
      navigate('/tenant')
    } catch (err) {
      setError(err.message)
      setBookingId(null)
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-14">
      <p className="text-xs font-medium tracking-[0.14em] text-taupe">AVAILABLE NOW</p>
      <h1 className="mt-3 font-serif text-5xl">Vacant rooms</h1>
      <p className="mt-3 max-w-xl text-ink/65">
        Single rooms, bedsitters, and 1 to 3 bedroom apartments across Murang’a &amp; Nairobi. Pick a vacant room, book it online, and pay rent via M-Pesa.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search property, unit, or location"
          aria-label="Search rooms"
          className="w-full max-w-xs rounded-full border border-ink/25 bg-white/70 px-5 py-2.5 text-sm outline-none focus:border-ink"
        />

        <select
          value={roomType}
          onChange={(e) => setRoomType(e.target.value)}
          aria-label="Filter by room type"
          className="rounded-full border border-ink/25 bg-white/70 px-4 py-2.5 text-sm outline-none focus:border-ink"
        >
          <option value="ALL">All room types</option>
          {Object.entries(ROOM_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Sort by rent"
          className="rounded-full border border-ink/25 bg-white/70 px-4 py-2.5 text-sm outline-none focus:border-ink"
        >
          <option value="asc">Rent: low to high</option>
          <option value="desc">Rent: high to low</option>
        </select>
      </div>

      {error && <p role="alert" className="mt-8 rounded-2xl bg-red-100 px-5 py-4 text-sm text-red-900">{error}</p>}
      {!units && !error && <p className="mt-10 text-taupe">Loading rooms…</p>}
      {units && shown.length === 0 && (
        <p className="mt-10 text-ink/50">{units.length ? 'No rooms match your search.' : 'No vacant rooms right now. Check back soon.'}</p>
      )}

      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((u) => (
          <li key={u.id} className="flex flex-col overflow-hidden rounded-[2rem] bg-sand">
            <div className="relative h-48 shrink-0">
              {u.photoUrl ? (
                <img
                  src={u.photoUrl.startsWith('http') ? u.photoUrl : `${API_BASE}${u.photoUrl}`}
                  alt={`${u.propertyName}, unit ${u.unitNumber}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Photo name="room.jpg" alt={`${u.propertyName}, unit ${u.unitNumber}`} />
              )}
              {u.roomType && (
                <span className="absolute left-4 top-4 rounded-full bg-cream/95 px-3 py-1 text-xs font-medium text-ink shadow-xs">
                  {ROOM_TYPE_LABELS[u.roomType] ?? u.roomType}
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <h2 className="font-serif text-2xl">{u.propertyName} · {u.unitNumber}</h2>
                {u.location && (
                  <p className="mt-1 text-xs font-medium uppercase tracking-wider text-taupe">
                    {u.location}
                  </p>
                )}
                <p className="mt-2 text-lg">
                  {kes(u.monthlyRent)} <span className="text-sm text-ink/55">/ month</span>
                </p>

                {u.description && (
                  <p className="mt-3 rounded-2xl bg-cream/70 px-3.5 py-2.5 text-xs leading-relaxed text-ink/75">
                    {u.description}
                  </p>
                )}

                {u.landlordName && (
                  <p className="mt-3 text-xs text-ink/60">
                    Listed by {u.landlordName}{u.landlordPhone ? ` · ${u.landlordPhone}` : ''}
                  </p>
                )}
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {user?.role === 'TENANT' ? (
                  <button
                    disabled={bookingId === u.id}
                    onClick={() => handleBook(u)}
                    className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream hover:bg-ink/85 disabled:opacity-60"
                  >
                    {bookingId === u.id ? 'Booking…' : 'Book & Pay Rent'}
                  </button>
                ) : user?.role === 'LANDLORD' ? (
                  <Link to="/landlord" className="rounded-full border border-ink/25 px-5 py-2.5 text-sm font-medium hover:border-ink">
                    Manage in dashboard
                  </Link>
                ) : (
                  <Link to="/register" className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream hover:bg-ink/85">
                    Sign up to book
                  </Link>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}
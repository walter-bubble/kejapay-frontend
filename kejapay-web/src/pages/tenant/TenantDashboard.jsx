import { useCallback, useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { kes, date } from '../../lib/format.js'
import { useAuth } from '../../context/AuthContext.jsx'
import Pill from '../../components/Pill.jsx'
import Photo from '../../components/Photo.jsx' // <--- ADDED: Fallback image for assigned unit
import PayDialog from './PayDialog.jsx'
import ReceiptDialog from './ReceiptDialog.jsx'

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080' // <--- ADDED

const ROOM_TYPE_LABELS = { // <--- ADDED: Matches backend RoomType enum
  SINGLE_ROOM: 'Single Room',
  BEDSITTER: 'Bedsitter',
  ONE_BEDROOM: '1 Bedroom',
  TWO_BEDROOM: '2 Bedroom',
  THREE_BEDROOM: '3 Bedroom',
}

const btn = 'rounded-full px-4 py-2 text-sm font-medium'

export default function TenantDashboard() {
  const { user } = useAuth()
  const [units, setUnits] = useState(null)
  const [invoices, setInvoices] = useState([])
  const [error, setError] = useState('')
  const [paying, setPaying] = useState(null)
  const [receipt, setReceipt] = useState(null)
  const [hLimit, setHLimit] = useState(10)

  const load = useCallback(async () => {
    const [u, i] = await Promise.all([api('/api/units/my-unit'), api('/api/invoices')])
    setUnits(u); setInvoices(i)
  }, [])
  useEffect(() => { load().catch((e) => setError(e.message)) }, [load])

  const due = invoices.filter((i) => i.status !== 'PAID')
  const paid = invoices.filter((i) => i.status === 'PAID')

  return (
    <main className="mx-auto max-w-4xl space-y-14 px-6 py-12">
      <header>
        <h1 className="font-serif text-4xl">Karibu, {user.fullName.split(' ')[0]}</h1>
        <p className="mt-1 text-ink/60">Your home and your rent in one place.</p>
        {error && <p role="alert" className="mt-5 rounded-2xl bg-red-100 px-4 py-3 text-sm text-red-900">{error}</p>}
        {units === null && !error && <p className="mt-5 text-taupe">Loading your home…</p>}
      </header>

      <section>
        <h2 className="font-serif text-2xl">My home</h2>
        {units?.length === 0 && (
          <p className="mt-4 rounded-[2rem] bg-sand p-6 text-ink/70">
            You haven't been assigned a unit yet. Give your landlord your email or phone number
            ({user.email ?? user.emailAddress}{user.phoneNumber ? `, ${user.phoneNumber}` : ''}) and it will appear here.
          </p>
        )}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {units?.map((u) => (
            // <--- CHANGED: Display room photo + house type badge alongside unit & landlord details
            <article key={u.id} className="overflow-hidden rounded-[2rem] bg-sand">
              <div className="relative h-44">
                {u.photoUrl ? (
                  <img
                    src={u.photoUrl.startsWith('http') ? u.photoUrl : `${API_BASE}${u.photoUrl}`}
                    alt={`${u.propertyName} · ${u.unitNumber}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Photo name="room.jpg" alt={`${u.propertyName} · ${u.unitNumber}`} />
                )}
                {u.roomType && (
                  <span className="absolute left-4 top-4 rounded-full bg-cream/95 px-3 py-1 text-xs font-medium text-ink shadow-xs">
                    {ROOM_TYPE_LABELS[u.roomType] ?? u.roomType}
                  </span>
                )}
              </div>
              <div className="p-6">
                <p className="font-serif text-2xl">{u.propertyName} · {u.unitNumber}</p>
                <p className="mt-1 text-ink/70">{kes(u.monthlyRent)} / month</p>
                <p className="mt-4 text-sm text-ink/60">
                  Landlord: {u.landlordName}{u.landlordPhone ? ` · ${u.landlordPhone}` : ''}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-serif text-2xl">Rent due</h2>
        <ul className="mt-4 divide-y divide-ink/10">
          {due.length === 0 && <li className="py-6 text-ink/50">You're all caught up. Nothing due right now.</li>}
          {due.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
              <div className="min-w-44 flex-1">
                <p className="font-medium">{i.billingMonth} · {i.propertyName} {i.unitNumber}</p>
                <p className="text-sm text-ink/60">Due {date(i.dueDate)}</p>
              </div>
              <p className="font-medium">{kes(i.amountDue)}</p>
              <Pill value={i.status} />
              <button onClick={() => setPaying(i)} className={`${btn} bg-ink text-cream hover:bg-ink/85`}>Pay with M-Pesa</button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-serif text-2xl">Payment history</h2>
        <ul className="mt-4 divide-y divide-ink/10">
          {paid.length === 0 && <li className="py-6 text-ink/50">No payments yet.</li>}
          {paid.slice(0, hLimit).map((i) => (
            <li key={i.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
              <div className="min-w-44 flex-1">
                <p className="font-medium">{i.billingMonth}</p>
                <p className="text-sm text-ink/60">Paid {date(i.paidAt)}</p>
              </div>
              <p>{kes(i.amountDue)}</p>
              <Pill value={i.status} />
              <button onClick={() => setReceipt(i.id)} className={`${btn} border border-ink/25 hover:border-ink`}>Receipt</button>
            </li>
          ))}
        </ul>
        {paid.length > hLimit && <button onClick={() => setHLimit(hLimit + 10)} className={`${btn} mt-4 border border-ink/25 hover:border-ink`}>Show more</button>}
      </section>

      {paying && <PayDialog invoice={paying} defaultPhone={user.phoneNumber} onClose={() => { setPaying(null); load() }} onPaid={load} />}
      {receipt && <ReceiptDialog invoiceId={receipt} onClose={() => setReceipt(null)} />}
    </main>
  )
}

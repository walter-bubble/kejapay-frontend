import { useCallback, useEffect, useState } from 'react'
import { api, token } from '../../lib/api.js'
import { kes, date } from '../../lib/format.js'
import { useAuth } from '../../context/AuthContext.jsx'
import Field from '../../components/Field.jsx'
import Pill from '../../components/Pill.jsx'
import Photo from '../../components/Photo.jsx'

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

const ROOM_TYPES = [
  { value: 'SINGLE_ROOM', label: 'Single Room' },
  { value: 'BEDSITTER', label: 'Bedsitter' },
  { value: 'ONE_BEDROOM', label: '1 Bedroom' },
  { value: 'TWO_BEDROOM', label: '2 Bedroom' },
  { value: 'THREE_BEDROOM', label: '3 Bedroom' },
]

const ROOM_TYPE_MAP = Object.fromEntries(ROOM_TYPES.map((r) => [r.value, r.label]))

const btn = 'rounded-full px-4 py-2 text-sm font-medium'
const dark = `${btn} bg-ink text-cream hover:bg-ink/85 disabled:opacity-60`
const light = `${btn} border border-ink/25 hover:border-ink`

function Stat({ label, value, sub }) {
  return (
    <div className="rounded-[2rem] bg-sand p-6">
      <p className="text-sm text-ink/60">{label}</p>
      <p className="mt-2 font-serif text-3xl">{value}</p>
      <p className="mt-1 text-sm text-ink/50">{sub}</p>
    </div>
  )
}

async function uploadUnitPhoto(unitId, file) {
  const formData = new FormData()
  formData.append('file', file)
  const headers = {}
  const t = token.get()
  if (t) headers.Authorization = `Bearer ${t}`

  const res = await fetch(`${API_BASE}/api/units/${unitId}/photo`, {
    method: 'POST',
    headers,
    body: formData,
  })
  const json = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(json?.message ?? 'Photo upload failed')
  }
  return json?.data
}

export default function LandlordDashboard() {
  const { user } = useAuth()
  const [summary, setSummary] = useState(null)
  const [units, setUnits] = useState([])
  const [invoices, setInvoices] = useState([])
  const [notifications, setNotifications] = useState([])
  const [filter, setFilter] = useState('')
  const [unitFilter, setUnitFilter] = useState('')
  const [msg, setMsg] = useState('')
  const [unit, setUnit] = useState({
    unitNumber: '',
    propertyName: '',
    location: '',
    description: '',
    monthlyRent: '',
    roomType: 'BEDSITTER',
  })
  const [photoFile, setPhotoFile] = useState(null)
  const [unitErr, setUnitErr] = useState({})
  const [assigning, setAssigning] = useState(null)
  const [tenant, setTenant] = useState('')
  const [suggest, setSuggest] = useState([])
  const [editing, setEditing] = useState(null)
  const [uLimit, setULimit] = useState(10)
  const [iLimit, setILimit] = useState(10)
  const [bill, setBill] = useState({ billingMonth: new Date().toISOString().slice(0, 7), dueDate: '' })

  const load = useCallback(async () => {
    const [s, u, i, n] = await Promise.all([
      api('/api/invoices/summary'),
      api('/api/units'),
      api(`/api/invoices${filter ? `?status=${filter}` : ''}`),
      api('/api/units/notifications').catch(() => []),
    ])
    setSummary(s)
    setUnits(u)
    setInvoices(i)
    setNotifications(n ?? [])
  }, [filter])

  useEffect(() => {
    load().catch((e) => setMsg(e.message))
  }, [load])

  useEffect(() => {
    if (assigning === null || tenant.trim().length < 2) return setSuggest([])
    const id = setTimeout(
      () =>
        api(`/api/users/tenants?search=${encodeURIComponent(tenant.trim())}`)
          .then(setSuggest)
          .catch(() => setSuggest([])),
      300
    )
    return () => clearTimeout(id)
  }, [tenant, assigning])

  const act = async (fn, ok) => {
    setMsg('')
    try {
      await fn()
      await load()
      if (ok) setMsg(ok)
    } catch (e) {
      setMsg(e.message)
      return false
    }
    return true
  }

  async function addUnit(e) {
    e.preventDefault()
    setUnitErr({})
    setMsg('')
    try {
      const body = { ...unit, monthlyRent: Number(unit.monthlyRent) }
      const savedUnit = await api(editing ? `/api/units/${editing}` : '/api/units', {
        method: editing ? 'PUT' : 'POST',
        body,
      })

      if (photoFile && savedUnit?.id) {
        await uploadUnitPhoto(savedUnit.id, photoFile)
      }

      setUnit({
        unitNumber: '',
        propertyName: unit.propertyName,
        location: unit.location,
        description: '',
        monthlyRent: '',
        roomType: unit.roomType,
      })
      setPhotoFile(null)
      const fileInput = document.getElementById('unit-photo-input')
      if (fileInput) fileInput.value = ''
      setEditing(null)
      setMsg(editing ? 'Unit updated.' : 'Unit listed successfully.')
      await load()
    } catch (err) {
      err.fields ? setUnitErr(err.fields) : setMsg(err.message)
    }
  }

  const assign = async (id) => {
    if (
      await act(
        () => api(`/api/units/${id}/assign`, { method: 'PUT', body: { tenantIdentifier: tenant.trim() } }),
        'Tenant assigned.'
      )
    ) {
      setAssigning(null)
      setTenant('')
    }
  }

  const generate = (e) => {
    e.preventDefault()
    act(async () => {
      const made = await api('/api/invoices/generate', { method: 'POST', body: bill })
      setMsg(`${made.length} invoice${made.length === 1 ? '' : 's'} generated for ${bill.billingMonth}.`)
    })
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <main className="mx-auto max-w-6xl space-y-14 px-6 py-12">
      <header>
        <h1 className="font-serif text-4xl">Karibu, {user.fullName.split(' ')[0]}</h1>
        <p className="mt-1 text-ink/60">Your properties and rent collection at a glance.</p>
        {msg && (
          <p role="status" className="mt-5 rounded-2xl bg-sand px-4 py-3 text-sm">
            {msg}
          </p>
        )}
      </header>

      {/* Post-Payment Tenant Booking Alerts */}
      {notifications.length > 0 && (
        <section aria-label="Payment notifications" className="rounded-[2rem] bg-sand p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl">
                Confirmed Rent Payments &amp; Bookings{' '}
                {unreadCount > 0 && (
                  <span className="ml-2 rounded-full bg-ink px-2.5 py-0.5 text-xs font-normal text-cream">
                    {unreadCount} new
                  </span>
                )}
              </h2>
              <p className="text-xs text-ink/60">Alerts appear automatically once a tenant completes M-Pesa payment.</p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                className={light}
                onClick={() => act(() => api('/api/units/notifications/read', { method: 'PUT' }))}
              >
                Mark all read
              </button>
            )}
          </div>

          <ul className="mt-4 divide-y divide-ink/10">
            {notifications.slice(0, 5).map((n) => (
              <li key={n.id} className="flex items-start justify-between gap-4 py-3 text-sm">
                <p className={n.read ? 'text-ink/70' : 'font-medium text-ink'}>{n.message}</p>
                <span className="shrink-0 text-xs text-ink/50">{date(n.createdAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!summary && !msg && <p className="text-taupe">Loading your dashboard…</p>}
      {summary && (
        <section aria-label="Summary" className="grid gap-4 sm:grid-cols-3">
          <Stat label="Collected" value={kes(summary.totalCollected)} sub={`${summary.paidCount} paid`} />
          <Stat label="Outstanding" value={kes(summary.totalOutstanding)} sub={`${summary.unpaidCount} unpaid`} />
          <Stat label="Overdue" value={kes(summary.totalOverdue)} sub={`${summary.overdueCount} overdue`} />
        </section>
      )}

      <section>
        <h2 className="font-serif text-2xl">Units</h2>
        <form
          id="unit-form"
          onSubmit={addUnit}
          className="mt-5 grid items-start gap-4 rounded-[2rem] bg-sand p-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <Field
            label="Property name"
            placeholder="e.g. Sunrise Apartments"
            required
            value={unit.propertyName}
            onChange={(e) => setUnit({ ...unit, propertyName: e.target.value })}
            error={unitErr.propertyName}
          />
          <Field
            label="Location / Landmark"
            placeholder="e.g. Murang'a Town, near Mumbi Stage"
            required
            value={unit.location}
            onChange={(e) => setUnit({ ...unit, location: e.target.value })}
            error={unitErr.location}
          />
          <Field
            label="Unit no."
            placeholder="e.g. A4"
            required
            value={unit.unitNumber}
            onChange={(e) => setUnit({ ...unit, unitNumber: e.target.value })}
            error={unitErr.unitNumber}
          />

          <label className="block text-sm">
            <span className="font-medium text-ink/80">House type *</span>
            <select
              value={unit.roomType}
              onChange={(e) => setUnit({ ...unit, roomType: e.target.value })}
              className="mt-1.5 w-full rounded-2xl border border-ink/25 bg-white/80 px-4 py-3 text-sm outline-none focus:border-ink"
            >
              {ROOM_TYPES.map((rt) => (
                <option key={rt.value} value={rt.value}>
                  {rt.label}
                </option>
              ))}
            </select>
            {unitErr.roomType && <span className="mt-1 block text-xs text-red-700">{unitErr.roomType}</span>}
          </label>

          <Field
            label="Monthly rent (KES)"
            type="number"
            min="1"
            required
            value={unit.monthlyRent}
                        onChange={(e) => setUnit({ ...unit, monthlyRent: e.target.value })}
            error={unitErr.monthlyRent}
          />

          <label className="block text-sm">
            <span className="font-medium text-ink/80">Room photo</span>
            <input
              id="unit-photo-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
              className="mt-1.5 w-full rounded-2xl border border-ink/25 bg-white/80 px-3 py-2.5 text-xs file:mr-2 file:rounded-full file:border-0 file:bg-ink file:px-3 file:py-1 file:text-xs file:text-cream"
            />
          </label>

          <Field
            label="Deposit & utility terms"
            placeholder="e.g. Deposit: 1 month rent · Water: KES 300/mo · Prepaid token electricity"
            value={unit.description}
            onChange={(e) => setUnit({ ...unit, description: e.target.value })}
            error={unitErr.description}
          />

          <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap gap-2 pt-2">
            <button className={dark}>{editing ? 'Save changes' : 'Add unit'}</button>
            {editing && (
              <button
                type="button"
                className={light}
                onClick={() => {
                  setEditing(null)
                  setPhotoFile(null)
                  setUnit({
                    unitNumber: '',
                    propertyName: '',
                    location: '',
                    description: '',
                    monthlyRent: '',
                    roomType: 'BEDSITTER',
                  })
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Status Filter Tabs (All / Vacant / Occupied) */}
        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter units">
          {[
            { value: '', label: `All (${units.length})` },
            { value: 'VACANT', label: `Vacant (${units.filter((u) => u.status === 'VACANT').length})` },
            { value: 'OCCUPIED', label: `Occupied (${units.filter((u) => u.status === 'OCCUPIED').length})` },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setUnitFilter(tab.value)}
              aria-pressed={unitFilter === tab.value}
              className={`${btn} ${unitFilter === tab.value ? 'bg-ink text-cream' : 'border border-ink/25'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <ul className="mt-4 divide-y divide-ink/10">
          {units.filter((u) => !unitFilter || u.status === unitFilter).length === 0 && (
            <li className="py-6 text-ink/50">
              {units.length === 0 ? 'No units yet. Add your first one above.' : `No ${unitFilter.toLowerCase()} units found.`}
            </li>
          )}
          {units
            .filter((u) => !unitFilter || u.status === unitFilter)
            .slice(0, uLimit)
            .map((u) => (
              <li key={u.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
                <div className="h-14 w-16 shrink-0 overflow-hidden rounded-xl bg-sand">
                  {u.photoUrl ? (
                    <img
                      src={u.photoUrl.startsWith('http') ? u.photoUrl : `${API_BASE}${u.photoUrl}`}
                      alt={`${u.propertyName} ${u.unitNumber}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Photo name="room.jpg" alt={`${u.propertyName} ${u.unitNumber}`} />
                  )}
                </div>

                <div className="min-w-48 flex-1">
                  <p className="font-medium">
                    {u.propertyName} · {u.unitNumber}{' '}
                    {u.roomType && (
                      <span className="ml-1.5 rounded-full bg-sand px-2.5 py-0.5 text-xs font-normal text-ink/75">
                        {ROOM_TYPE_MAP[u.roomType] ?? u.roomType}
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-ink/60">
                    {kes(u.monthlyRent)} / month {u.location ? `· ${u.location}` : ''}
                  </p>
                  {u.description && <p className="mt-0.5 text-xs text-ink/50">{u.description}</p>}
                </div>

                <Pill value={u.status} />

                <p className="min-w-40 text-sm text-ink/70">
                  {u.tenantName ? `${u.tenantName} · ${u.tenantPhone}` : 'No tenant'}
                </p>

                <div className="flex flex-wrap gap-2">
                  <label className={`${light} cursor-pointer`}>
                    Photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (f) act(() => uploadUnitPhoto(u.id, f), 'Room photo updated.')
                        e.target.value = ''
                      }}
                    />
                  </label>

                  <button
                    className={light}
                    onClick={() => {
                      setEditing(u.id)
                      setUnit({
                        unitNumber: u.unitNumber,
                        propertyName: u.propertyName,
                        location: u.location || '',
                        description: u.description || '',
                        monthlyRent: String(u.monthlyRent),
                        roomType: u.roomType || 'BEDSITTER',
                      })
                      document.getElementById('unit-form')?.scrollIntoView({ behavior: 'smooth' })
                    }}
                  >
                    Edit
                  </button>

                  {u.status === 'VACANT' ? (
                    assigning === u.id ? (
                      <>
                        <input
                          autoFocus
                          value={tenant}
                          onChange={(e) => setTenant(e.target.value)}
                          placeholder="Tenant email or phone"
                          list="tenant-options"
                          aria-label="Tenant email or phone"
                          className="w-52 rounded-full border border-ink/25 bg-white/70 px-4 py-2 text-sm outline-none focus:border-ink"
                        />
                        <datalist id="tenant-options">
                          {suggest.map((t) => (
                            <option key={t.id} value={t.email} label={`${t.fullName} · ${t.phoneNumber}`} />
                          ))}
                        </datalist>
                        <button className={dark} onClick={() => assign(u.id)}>
                          Assign
                        </button>
                        <button className={light} onClick={() => setAssigning(null)}>
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className={light}
                          onClick={() => {
                            setAssigning(u.id)
                            setTenant('')
                          }}
                        >
                          Assign tenant
                        </button>
                        <button
                          className={light}
                          onClick={() =>
                            confirm(`Delete ${u.unitNumber}?`) &&
                            act(() => api(`/api/units/${u.id}`, { method: 'DELETE' }))
                          }
                        >
                          Delete
                        </button>
                      </>
                    )
                  ) : (
                    <button
                      className={light}
                      onClick={() =>
                        confirm(`Vacate ${u.unitNumber}? ${u.tenantName} will lose access to this unit.`) &&
                        act(() => api(`/api/units/${u.id}/vacate`, { method: 'PUT' }), 'Unit vacated.')
                      }
                    >
                      Vacate
                    </button>
                  )}
                </div>
              </li>
            ))}
        </ul>

        {units.length > uLimit && (
          <button className={`${light} mt-4`} onClick={() => setULimit(uLimit + 10)}>
            Show more units
          </button>
        )}
      </section>

      <section>
        <h2 className="font-serif text-2xl">Invoices</h2>
        <form onSubmit={generate} className="mt-5 grid items-start gap-4 rounded-[2rem] bg-sand p-5 sm:grid-cols-3">
          <Field
            label="Billing month"
            type="month"
            required
            value={bill.billingMonth}
            onChange={(e) => setBill({ ...bill, billingMonth: e.target.value })}
          />
          <Field
            label="Due date"
            type="date"
            required
            value={bill.dueDate}
            onChange={(e) => setBill({ ...bill, dueDate: e.target.value })}
          />
          <button className={`${dark} mt-[1.85rem]`}>Generate invoices</button>
        </form>

        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter invoices">
          {['', 'UNPAID', 'OVERDUE', 'PAID'].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              aria-pressed={filter === s}
                            className={`${btn} ${filter === s ? 'bg-ink text-cream' : 'border border-ink/25'}`}
            >
              {s || 'All'}
            </button>
          ))}
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="text-ink/50">
              <tr>
                {['Invoice', 'Tenant', 'Unit', 'Amount', 'Due', 'Status'].map((h) => (
                  <th key={h} className="pb-3 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {invoices.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-6 text-ink/50">
                    No invoices found.
                  </td>
                </tr>
              )}
              {invoices.slice(0, iLimit).map((i) => (
                <tr key={i.id}>
                  <td className="py-3">{i.invoiceNumber}</td>
                  <td>{i.tenantName}</td>
                  <td>
                    {i.propertyName} · {i.unitNumber}
                  </td>
                  <td>{kes(i.amountDue)}</td>
                  <td>{date(i.dueDate)}</td>
                  <td>
                    <Pill value={i.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {invoices.length > iLimit && (
          <button className={`${light} mt-4`} onClick={() => setILimit(iLimit + 10)}>
            Show more invoices
          </button>
        )}
      </section>
    </main>
  )
}



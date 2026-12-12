import { useCallback, useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { kes, date } from '../../lib/format.js'
import { useAuth } from '../../context/AuthContext.jsx'
import Field from '../../components/Field.jsx'
import Pill from '../../components/Pill.jsx'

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

export default function LandlordDashboard() {
  const { user } = useAuth()
  const [summary, setSummary] = useState(null)
  const [units, setUnits] = useState([])
  const [invoices, setInvoices] = useState([])
  const [filter, setFilter] = useState('')
  const [msg, setMsg] = useState('')
  const [unit, setUnit] = useState({ unitNumber: '', propertyName: '', monthlyRent: '' })
  const [unitErr, setUnitErr] = useState({})
  const [assigning, setAssigning] = useState(null)
  const [tenant, setTenant] = useState('')
  const [suggest, setSuggest] = useState([])
  const [editing, setEditing] = useState(null)
  const [uLimit, setULimit] = useState(10)
  const [iLimit, setILimit] = useState(10)
  const [bill, setBill] = useState({ billingMonth: new Date().toISOString().slice(0, 7), dueDate: '' })

  const load = useCallback(async () => {
    const [s, u, i] = await Promise.all([
      api('/api/invoices/summary'), api('/api/units'), api(`/api/invoices${filter ? `?status=${filter}` : ''}`),
    ])
    setSummary(s); setUnits(u); setInvoices(i)
  }, [filter])

  useEffect(() => { load().catch((e) => setMsg(e.message)) }, [load])

  // Tenant suggestions while typing in the assign box.
  useEffect(() => {
    if (assigning === null || tenant.trim().length < 2) return setSuggest([])
    const id = setTimeout(() => api(`/api/users/tenants?search=${encodeURIComponent(tenant.trim())}`).then(setSuggest).catch(() => setSuggest([])), 300)
    return () => clearTimeout(id)
  }, [tenant, assigning])

  // Runs an action, refreshes the data, and shows the server's message if it fails.
  const act = async (fn, ok) => {
    setMsg('')
    try { await fn(); await load(); if (ok) setMsg(ok) } catch (e) { setMsg(e.message); return false }
    return true
  }

  async function addUnit(e) {
    e.preventDefault(); setUnitErr({})
    try {
      const body = { ...unit, monthlyRent: Number(unit.monthlyRent) }
      await api(editing ? `/api/units/${editing}` : '/api/units', { method: editing ? 'PUT' : 'POST', body })
      setUnit({ unitNumber: '', propertyName: unit.propertyName, monthlyRent: '' })
      setEditing(null)
      await load()
    } catch (err) { err.fields ? setUnitErr(err.fields) : setMsg(err.message) }
  }

  const assign = async (id) => {
    if (await act(() => api(`/api/units/${id}/assign`, { method: 'PUT', body: { tenantIdentifier: tenant.trim() } }), 'Tenant assigned.')) {
      setAssigning(null); setTenant('')
    }
  }

  const generate = (e) => {
    e.preventDefault()
    act(async () => {
      const made = await api('/api/invoices/generate', { method: 'POST', body: bill })
      setMsg(`${made.length} invoice${made.length === 1 ? '' : 's'} generated for ${bill.billingMonth}.`)
    })
  }

  return (
    <main className="mx-auto max-w-6xl space-y-14 px-6 py-12">
      <header>
        <h1 className="font-serif text-4xl">Karibu, {user.fullName.split(' ')[0]}</h1>
        <p className="mt-1 text-ink/60">Your properties and rent collection at a glance.</p>
        {msg && <p role="status" className="mt-5 rounded-2xl bg-sand px-4 py-3 text-sm">{msg}</p>}
      </header>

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
        <form id="unit-form" onSubmit={addUnit} className="mt-5 grid items-start gap-4 rounded-[2rem] bg-sand p-5 sm:grid-cols-4">
          <Field label="Property" required value={unit.propertyName} onChange={(e) => setUnit({ ...unit, propertyName: e.target.value })} error={unitErr.propertyName} />
          <Field label="Unit no." required value={unit.unitNumber} onChange={(e) => setUnit({ ...unit, unitNumber: e.target.value })} error={unitErr.unitNumber} />
          <Field label="Monthly rent (KES)" type="number" min="1" required value={unit.monthlyRent} onChange={(e) => setUnit({ ...unit, monthlyRent: e.target.value })} error={unitErr.monthlyRent} />
          <div className="mt-[1.85rem] flex gap-2">
            <button className={dark}>{editing ? 'Save changes' : 'Add unit'}</button>
            {editing && <button type="button" className={light} onClick={() => { setEditing(null); setUnit({ unitNumber: '', propertyName: '', monthlyRent: '' }) }}>Cancel</button>}
          </div>
        </form>

        <ul className="mt-5 divide-y divide-ink/10">
          {units.length === 0 && <li className="py-6 text-ink/50">No units yet. Add your first one above.</li>}
          {units.slice(0, uLimit).map((u) => (
            <li key={u.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
              <div className="min-w-44 flex-1">
                <p className="font-medium">{u.propertyName} · {u.unitNumber}</p>
                <p className="text-sm text-ink/60">{kes(u.monthlyRent)} / month</p>
              </div>
              <Pill value={u.status} />
              <p className="min-w-40 text-sm text-ink/70">{u.tenantName ? `${u.tenantName} · ${u.tenantPhone}` : 'No tenant'}</p>
              <div className="flex flex-wrap gap-2">
                <button className={light} onClick={() => { setEditing(u.id); setUnit({ unitNumber: u.unitNumber, propertyName: u.propertyName, monthlyRent: String(u.monthlyRent) }); document.getElementById('unit-form')?.scrollIntoView({ behavior: 'smooth' }) }}>Edit</button>
                {u.status === 'VACANT' ? (
                  assigning === u.id ? (
                    <>
                      <input autoFocus value={tenant} onChange={(e) => setTenant(e.target.value)} placeholder="Tenant email or phone"
                        list="tenant-options" aria-label="Tenant email or phone" className="w-52 rounded-full border border-ink/25 bg-white/70 px-4 py-2 text-sm outline-none focus:border-ink" />
                      <datalist id="tenant-options">{suggest.map((t) => <option key={t.id} value={t.email} label={`${t.fullName} · ${t.phoneNumber}`} />)}</datalist>
                      <button className={dark} onClick={() => assign(u.id)}>Assign</button>
                      <button className={light} onClick={() => setAssigning(null)}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <button className={light} onClick={() => { setAssigning(u.id); setTenant('') }}>Assign tenant</button>
                      <button className={light} onClick={() => confirm(`Delete ${u.unitNumber}?`) && act(() => api(`/api/units/${u.id}`, { method: 'DELETE' }))}>Delete</button>
                    </>
                  )
                ) : (
                  <button className={light} onClick={() => confirm(`Vacate ${u.unitNumber}? ${u.tenantName} will lose access to this unit.`) && act(() => api(`/api/units/${u.id}/vacate`, { method: 'PUT' }), 'Unit vacated.')}>Vacate</button>
                )}
              </div>
            </li>
          ))}
        </ul>
        {units.length > uLimit && <button className={`${light} mt-4`} onClick={() => setULimit(uLimit + 10)}>Show more units</button>}
      </section>

      <section>
        <h2 className="font-serif text-2xl">Invoices</h2>
        <form onSubmit={generate} className="mt-5 grid items-start gap-4 rounded-[2rem] bg-sand p-5 sm:grid-cols-3">
          <Field label="Billing month" type="month" required value={bill.billingMonth} onChange={(e) => setBill({ ...bill, billingMonth: e.target.value })} />
          <Field label="Due date" type="date" required value={bill.dueDate} onChange={(e) => setBill({ ...bill, dueDate: e.target.value })} />
          <button className={`${dark} mt-[1.85rem]`}>Generate invoices</button>
        </form>

        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter invoices">
          {['', 'UNPAID', 'OVERDUE', 'PAID'].map((s) => (
            <button key={s} onClick={() => setFilter(s)} aria-pressed={filter === s}
              className={`${btn} ${filter === s ? 'bg-ink text-cream' : 'border border-ink/25'}`}>{s || 'All'}</button>
          ))}
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="text-ink/50"><tr>{['Invoice', 'Tenant', 'Unit', 'Amount', 'Due', 'Status'].map((h) => <th key={h} className="pb-3 font-medium">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-ink/10">
              {invoices.length === 0 && <tr><td colSpan="6" className="py-6 text-ink/50">No invoices found.</td></tr>}
              {invoices.slice(0, iLimit).map((i) => (
                <tr key={i.id}>
                  <td className="py-3">{i.invoiceNumber}</td><td>{i.tenantName}</td><td>{i.propertyName} · {i.unitNumber}</td>
                  <td>{kes(i.amountDue)}</td><td>{date(i.dueDate)}</td><td><Pill value={i.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {invoices.length > iLimit && <button className={`${light} mt-4`} onClick={() => setILimit(iLimit + 10)}>Show more invoices</button>}
      </section>
    </main>
  )
}

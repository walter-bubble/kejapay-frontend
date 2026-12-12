import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import Field from '../components/Field.jsx'

// 0712 345 678, +254712345678 and 254712345678 all become 254712345678.
const toMsisdn = (v) => {
  const d = v.replace(/\D/g, '')
  return d.startsWith('0') ? '254' + d.slice(1) : d
}
const PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&.#_-])[A-Za-z\d@$!%*?&.#_-]{8,}$/

export default function Register() {
  const nav = useNavigate()
  const [f, setF] = useState({ fullName: '', emailAddress: '', phoneNumber: '', nationalId: '', password: '', role: 'TENANT' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    const phoneNumber = toMsisdn(f.phoneNumber)
    const local = {}
    if (!/^254[17]\d{8}$/.test(phoneNumber)) local.phoneNumber = 'Enter a valid Safaricom, Airtel or Telkom number, e.g. 0712 345 678.'
    if (!PASSWORD.test(f.password)) local.password = 'Use 8+ characters with upper and lower case, a number and a symbol (@$!%*?&.#_-).'
    setErrors(local); setFormError('')
    if (Object.keys(local).length) return
    setBusy(true)
    try {
      await api('/api/auth/register', { method: 'POST', body: { ...f, phoneNumber, emailAddress: f.emailAddress.trim() } })
      nav('/login', { state: { registered: true } })
    } catch (err) {
      if (err.fields) setErrors(err.fields)
      else if (err.errorCode === 'ERR_EMAIL_EXISTS') setErrors({ emailAddress: err.message })
      else if (err.errorCode === 'ERR_PHONE_EXISTS') setErrors({ phoneNumber: err.message })
      else if (err.errorCode === 'ERR_NATIONAL_ID_EXISTS') setErrors({ nationalId: err.message })
      else setFormError(err.status === 429 ? 'Too many attempts. Wait a few minutes, then try again.' : err.message)
    } finally { setBusy(false) }
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="font-serif text-4xl">Create your account</h1>
      <p className="mt-2 text-ink/60">It takes a minute. You can pay or collect rent right after.</p>
      <form onSubmit={submit} className="mt-8 space-y-5">
        <div role="radiogroup" aria-label="I am a" className="grid grid-cols-2 gap-2 rounded-full bg-sand p-1.5">
          {[['TENANT', 'Tenant'], ['LANDLORD', 'Landlord']].map(([v, l]) => (
            <button type="button" role="radio" aria-checked={f.role === v} key={v} onClick={() => setF({ ...f, role: v })}
              className={`rounded-full py-2.5 text-sm font-medium transition-colors ${f.role === v ? 'bg-ink text-cream' : 'text-ink/70'}`}>{l}</button>
          ))}
        </div>
        <Field label="Full name" required maxLength={50} autoComplete="name" value={f.fullName} onChange={set('fullName')} error={errors.fullName} />
        <Field label="Email" type="email" required maxLength={120} autoComplete="email" value={f.emailAddress} onChange={set('emailAddress')} error={errors.emailAddress} />
        <Field label="M-Pesa phone number" type="tel" required autoComplete="tel" value={f.phoneNumber} onChange={set('phoneNumber')} error={errors.phoneNumber} hint="Rent prompts are sent to this number." />
        <Field label="National ID" required minLength={5} maxLength={20} value={f.nationalId} onChange={set('nationalId')} error={errors.nationalId} />
        <Field label="Password" type="password" required autoComplete="new-password" value={f.password} onChange={set('password')} error={errors.password} />
        {formError && <p role="alert" className="text-sm text-red-700">{formError}</p>}
        <button disabled={busy} className="w-full rounded-full bg-ink py-3.5 text-sm font-medium text-cream hover:bg-ink/85 disabled:opacity-60">
          {busy ? 'Creating account…' : 'Create Account'}
        </button>
      </form>
      <p className="mt-6 text-sm text-ink/60">Already registered? <Link to="/login" className="font-medium text-ink underline">Log in</Link></p>
    </main>
  )
}

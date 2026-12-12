import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth, homeFor } from '../context/AuthContext.jsx'
import Field from '../components/Field.jsx'

export default function Login() {
  const { user, signIn } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={homeFor(user.role)} replace />

  async function submit(e) {
    e.preventDefault()
    setError(''); setBusy(true)
    try {
      const me = await signIn(email, password)
      nav(loc.state?.from ?? homeFor(me.role), { replace: true })
    } catch (err) {
      setError(err.status === 401 ? 'Wrong email or password.'
        : err.status === 429 ? 'Too many attempts. Wait a few minutes, then try again.'
        : err.fields ? Object.values(err.fields)[0] : err.message)
    } finally { setBusy(false) }
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <h1 className="font-serif text-4xl">Welcome back</h1>
      <p className="mt-2 text-ink/60">Log in to pay rent or manage your units.</p>
      {loc.state?.registered && <p className="mt-6 rounded-2xl bg-sand px-4 py-3 text-sm">Account created. Log in to continue.</p>}
      <form onSubmit={submit} className="mt-8 space-y-5">
        <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="w-full rounded-full bg-ink py-3.5 text-sm font-medium text-cream hover:bg-ink/85 disabled:opacity-60">
          {busy ? 'Logging in…' : 'Log In'}
        </button>
      </form>
      <p className="mt-6 text-sm text-ink/60">New to KejaPay? <Link to="/register" className="font-medium text-ink underline">Create an account</Link></p>
    </main>
  )
}

import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-28 text-center">
      <p className="font-serif text-7xl text-taupe">404</p>
      <h1 className="mt-4 font-serif text-4xl">This page has moved out</h1>
      <p className="mt-3 text-ink/65">We couldn't find what you were looking for.</p>
      <Link to="/" className="mt-8 inline-block rounded-full bg-ink px-7 py-3.5 text-sm font-medium text-cream hover:bg-ink/85">Back to home</Link>
    </main>
  )
}

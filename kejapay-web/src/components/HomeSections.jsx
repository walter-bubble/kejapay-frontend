import { Link } from 'react-router-dom'

const steps = [
  ['01', 'Get your invoice', 'Your landlord bills the month and it appears on your dashboard.'],
  ['02', 'Approve the prompt', 'Tap Pay and enter your M-Pesa PIN when the STK Push arrives.'],
  ['03', 'Keep your receipt', 'The invoice turns Paid and your digital receipt is saved for you.'],
]
const features = [
  ['M-Pesa STK Push', 'Pay from the phone you already use. No paybill numbers or account references to type.'],
  ['Instant digital receipts', 'Every payment is recorded against its invoice, with a receipt you can open any time.'],
  ['Clear monthly invoices', 'Amounts, due dates and status in one place, with overdue invoices flagged automatically.'],
  ['A live landlord dashboard', 'See what is collected, outstanding and overdue across all your units.'],
]

export default function HomeSections() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-6 py-20">
        <p className="text-xs font-medium tracking-[0.14em] text-taupe">HOW IT WORKS</p>
        <h2 className="mt-3 max-w-xl font-serif text-4xl leading-tight">Pay rent in three simple steps</h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3">
          {steps.map(([n, h, p]) => (
            <li key={n} className="border-t border-ink/20 pt-6">
              <span className="font-serif text-3xl text-taupe">{n}</span>
              <h3 className="mt-4 text-lg font-medium">{h}</h3>
              <p className="mt-2 text-ink/65">{p}</p>
            </li>
          ))}
        </ol>
        <Link to="/how-it-works" className="mt-10 inline-block text-sm font-medium underline underline-offset-4">See the full walkthrough</Link>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <h2 className="font-serif text-4xl">Built for Kenyan rentals</h2>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2">
          {features.map(([h, p]) => (
            <li key={h} className="rounded-[2rem] bg-sand p-8">
              <h3 className="font-serif text-2xl">{h}</h3>
              <p className="mt-2 text-ink/65">{p}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="rounded-[3rem] rounded-tl-[6rem] rounded-br-[6rem] bg-ink px-8 py-14 text-center text-cream sm:px-16">
          <h2 className="mx-auto max-w-xl font-serif text-4xl leading-tight">Ready to make rent <span className="text-taupe">effortless?</span></h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/register" className="rounded-full bg-cream px-7 py-3.5 text-sm font-medium text-ink hover:bg-white">Get Started</Link>
            <Link to="/rooms" className="rounded-full border border-cream/40 px-7 py-3.5 text-sm font-medium hover:border-cream">Explore Rooms</Link>
          </div>
        </div>
      </section>
    </>
  )
}

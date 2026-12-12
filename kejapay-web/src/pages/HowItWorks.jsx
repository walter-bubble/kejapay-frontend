import { Link } from 'react-router-dom'

const tenant = [
  ['Create your account', 'Sign up as a tenant with your phone number and ID. Your landlord assigns you a unit using your email or phone.'],
  ['Get your monthly invoice', 'Each month your rent invoice appears on your dashboard with the amount and due date.'],
  ['Pay with M-Pesa', 'Tap Pay, confirm your number, and approve the STK Push prompt on your phone with your PIN.'],
  ['Receive your receipt', 'The invoice turns to Paid and your digital receipt is ready, with no follow-ups needed.'],
]
const landlord = [
  ['Add your units', 'List each property and unit with its monthly rent.'],
  ['Assign tenants', 'Attach a registered tenant to a vacant unit by email or phone number.'],
  ['Generate invoices', 'Bill every occupied unit for the month in one click and set the due date.'],
  ['Track collection', 'See what is collected, outstanding and overdue, and filter invoices by status.'],
]

function Steps({ label, title, steps }) {
  return (
    <section aria-labelledby={label}>
      <h2 id={label} className="font-serif text-3xl">{title}</h2>
      <ol className="mt-8 space-y-7">
        {steps.map(([h, p], i) => (
          <li key={h} className="flex gap-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink font-serif text-lg text-cream">{i + 1}</span>
            <div>
              <h3 className="text-lg font-medium">{h}</h3>
              <p className="mt-1 text-ink/65">{p}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function HowItWorks() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-14">
      <p className="text-xs font-medium tracking-[0.14em] text-taupe">SIMPLE BY DESIGN</p>
      <h1 className="mt-3 max-w-2xl font-serif text-5xl leading-tight">Rent, without the <span className="text-taupe">chasing.</span></h1>
      <p className="mt-4 max-w-xl text-ink/65">KejaPay connects tenants and landlords through invoices and M-Pesa, so everyone can see what is due and what is paid.</p>

      <div className="mt-16 grid gap-16 lg:grid-cols-2">
        <Steps label="tenants" title="For tenants" steps={tenant} />
        <Steps label="landlords" title="For landlords" steps={landlord} />
      </div>

      <div className="mt-20 flex flex-wrap items-center justify-between gap-6 rounded-[2rem] bg-sand p-8">
        <p className="font-serif text-2xl">Ready to try it?</p>
        <div className="flex gap-3">
          <Link to="/rooms" className="rounded-full border border-ink/25 px-6 py-3 text-sm font-medium hover:border-ink">Explore Rooms</Link>
          <Link to="/register" className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-cream hover:bg-ink/85">Get Started</Link>
        </div>
      </div>
    </main>
  )
}

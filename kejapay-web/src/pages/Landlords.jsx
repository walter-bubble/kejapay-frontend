import { Link } from 'react-router-dom'

const perks = [
  ['List every unit', 'Add properties and units with their monthly rent, and see which are vacant or occupied at a glance.'],
  ['Assign tenants in seconds', 'Attach a registered tenant to a unit using their email or phone number, and vacate the unit when they leave.'],
  ['Bill the month in one click', 'Generate invoices for all occupied units with a due date. Units already billed that month are skipped.'],
  ['Know who has paid', 'Tenants pay by M-Pesa and invoices update on their own. Filter by Unpaid, Overdue or Paid.'],
]
const sample = [['Collected', 'KES 184,000'], ['Outstanding', 'KES 46,000'], ['Overdue', 'KES 12,500']]

export default function Landlords() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-14">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <section>
          <p className="text-xs font-medium tracking-[0.14em] text-taupe">FOR LANDLORDS</p>
          <h1 className="mt-3 font-serif text-5xl leading-tight">Collect rent without the <span className="text-taupe">follow-ups.</span></h1>
          <p className="mt-5 max-w-lg text-lg text-ink/65">Run your units from one dashboard. Tenants get invoices and pay through M-Pesa, and you see the status as it changes.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="rounded-full bg-ink px-7 py-3.5 text-sm font-medium text-cream hover:bg-ink/85">Create landlord account</Link>
            <Link to="/how-it-works" className="rounded-full border border-ink/25 px-7 py-3.5 text-sm font-medium hover:border-ink">How it works</Link>
          </div>
        </section>
        <aside aria-label="Example dashboard" className="rounded-[3rem] rounded-tl-[8rem] rounded-br-[8rem] bg-sand p-8 sm:p-10">
          <p className="text-xs font-medium tracking-[0.14em] text-ink/50">EXAMPLE DASHBOARD</p>
          <dl className="mt-5 space-y-4">
            {sample.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between rounded-2xl bg-cream px-5 py-4">
                <dt className="text-ink/60">{k}</dt><dd className="font-serif text-2xl">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs text-ink/50">Sample figures for illustration.</p>
        </aside>
      </div>

      <ul className="mt-20 grid gap-5 sm:grid-cols-2">
        {perks.map(([h, p]) => (
          <li key={h} className="rounded-[2rem] border border-ink/15 p-8">
            <h2 className="font-serif text-2xl">{h}</h2>
            <p className="mt-2 text-ink/65">{p}</p>
          </li>
        ))}
      </ul>
    </main>
  )
}

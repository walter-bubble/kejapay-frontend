import { Link } from 'react-router-dom'
import Photo from '../components/Photo.jsx'
import HomeSections from '../components/HomeSections.jsx'

export default function Home() {
  return (
    <>
    <main className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-24 pt-14 lg:grid-cols-2 lg:pt-20">
      <section>
        <p className="inline-block rounded-full bg-sand px-4 py-1.5 text-xs font-medium tracking-[0.14em] text-ink/70">
          SMART RENTAL LIVING · KENYA
        </p>
        <h1 className="mt-7 font-serif text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
          A Better Place to Call <span className="text-taupe">Home.</span>
        </h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/65">
          Modern apartments and student hostels across Murang’a &amp; Nairobi. Browse vacant units,
          pay rent via M-Pesa STK Push, and get instant digital receipts.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link to="/rooms" className="rounded-full border border-ink/25 px-7 py-3.5 text-sm font-medium hover:border-ink">Explore Rooms</Link>
          <Link to="/login" className="rounded-full bg-ink px-7 py-3.5 text-sm font-medium text-cream hover:bg-ink/85">Tenant / Landlord Login</Link>
        </div>

        <Link to="/rooms" className="mt-12 flex max-w-md items-center gap-4 rounded-[2rem] bg-sand p-3 pr-5 transition-colors hover:bg-[#E8E0D4]">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl"><Photo name="room.jpg" alt="Bright bedsitter interior" /></div>
          <div className="flex-1">
            <p className="font-serif text-lg leading-snug">Spaces that fit your lifestyle</p>
            <p className="text-sm text-ink/60">Bedsitters, Studios, 1 &amp; 2 Bedroom Units</p>
          </div>
          <span aria-label="See all rooms" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-cream">
            <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8 2v12M2 8h12" /></svg>
          </span>
        </Link>
      </section>

      <section className="relative pb-10 lg:pb-12">
        <div className="aspect-[4/5] overflow-hidden rounded-[3rem] rounded-tl-[8rem] rounded-br-[8rem] bg-sand">
          <Photo name="hero.jpg" alt="Modern apartment building in Murang’a" />
        </div>
        <figure className="absolute -bottom-2 right-0 w-[78%] max-w-xs rounded-[2rem] bg-ink p-6 text-cream shadow-xl sm:right-[-1.5rem]">
          <blockquote className="font-serif text-[17px] leading-snug">
            “Seamless M-Pesa rent payments and instant receipts without landlord follow-ups.”
          </blockquote>
          <figcaption className="mt-4 text-sm">
            <span aria-label="4.9 out of 5 stars" className="tracking-widest text-[#E3C99A]">★★★★★</span>
            <span className="ml-2 font-medium">4.9/5</span>
            <span className="block text-cream/60">Trusted by Tenants &amp; Landlords</span>
          </figcaption>
        </figure>
      </section>
    </main>
    <HomeSections />
    </>
  )
}

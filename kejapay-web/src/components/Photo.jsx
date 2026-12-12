import { useState } from 'react'

// Shows /public/images/<name> when it exists; otherwise a warm architectural placeholder.
export default function Photo({ name, alt, className = '' }) {
  const [failed, setFailed] = useState(false)
  if (!failed) {
    return <img src={`/images/${name}`} alt={alt} onError={() => setFailed(true)} className={`h-full w-full object-cover ${className}`} />
  }
  return (
    <div role="img" aria-label={alt} className={`flex h-full w-full items-end justify-center bg-gradient-to-b from-sand to-[#CFC3B4] ${className}`}>
      <svg viewBox="0 0 200 160" className="w-3/4 text-ink/25" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M20 160V50h60v110M80 160V20h70v140M150 160V70h35v90" />
        {[60, 85, 110, 135].map((y) => <path key={y} d={`M92 ${y}h14m14 0h14m-34-8v-14m28 14v-14`} />)}
      </svg>
    </div>
  )
}

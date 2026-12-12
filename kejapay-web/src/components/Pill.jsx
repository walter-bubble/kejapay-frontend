const tone = {
  PAID: 'bg-emerald-100 text-emerald-900', VACANT: 'bg-emerald-100 text-emerald-900',
  UNPAID: 'bg-amber-100 text-amber-900', OVERDUE: 'bg-red-100 text-red-900',
}
export default function Pill({ value }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-medium ${tone[value] ?? 'bg-sand text-ink/70'}`}>{value}</span>
}

export const kes = (n) =>
  new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(n ?? 0)
export const date = (d) => (d ? new Date(d).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' }) : '—')
// 0712 345 678, +254712345678 and 254712345678 all become 254712345678.
export const toMsisdn = (v = '') => {
  const d = v.replace(/\D/g, '')
  return d.startsWith('0') ? '254' + d.slice(1) : d
}

import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { kes, date } from '../../lib/format.js'
import Modal from '../../components/Modal.jsx'

export default function ReceiptDialog({ invoiceId, onClose }) {
  const [r, setR] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { api(`/api/invoices/${invoiceId}/receipt`).then(setR).catch((e) => setError(e.message)) }, [invoiceId])

  const rows = r && [
    ['Receipt no.', r.receiptNumber ?? (r.confirmedViaQuery ? 'Confirming…' : '—')],
    ['Invoice', r.invoiceNumber], ['Period', r.billingMonth], ['Unit', `${r.propertyName} · ${r.unitNumber}`],
    ['Paid by', `${r.tenantName} (${r.tenantPhone})`], ['Paid on', date(r.paidAt)],
  ]
  return (
    <Modal title="Rent receipt" onClose={onClose}>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {!r && !error && <p className="text-taupe">Loading…</p>}
      {r && (
        <>
          <p className="font-serif text-4xl">{kes(r.amountPaid)}</p>
          <dl className="mt-5 divide-y divide-ink/10 text-sm">
            {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-ink/60">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
          </dl>
          {r.confirmedViaQuery && !r.receiptNumber && <p className="mt-4 text-sm text-ink/60">Your M-Pesa receipt number will appear here once Safaricom confirms it.</p>}
        </>
      )}
      <button onClick={onClose} className="mt-6 rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-cream">Close</button>
    </Modal>
  )
}

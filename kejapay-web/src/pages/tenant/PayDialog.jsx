import { useEffect, useRef, useState } from 'react'
import { api } from '../../lib/api.js'
import { kes, toMsisdn } from '../../lib/format.js'
import Modal from '../../components/Modal.jsx'
import Field from '../../components/Field.jsx'

const POLL_MS = 5000
const MAX_POLLS = 24 // about 2 minutes

export default function PayDialog({ invoice, defaultPhone, onClose, onPaid }) {
  const [phone, setPhone] = useState(defaultPhone ?? '')
  const [stage, setStage] = useState('form') // form | sending | waiting | done | failed | timeout
  const [error, setError] = useState('')
  const [ref, setRef] = useState(null)
  const polls = useRef(0)

  async function start(e) {
    e.preventDefault()
    const p = toMsisdn(phone)
    if (!/^254\d{9}$/.test(p)) return setError('Enter a valid M-Pesa number, e.g. 0712 345 678.')
    setError(''); setStage('sending')
    try {
      const r = await api('/api/payments/pay-invoice', { method: 'POST', body: { invoiceId: invoice.id, phoneNumber: p } })
      polls.current = 0; setRef(r.referenceId); setStage('waiting')
    } catch (err) { setError(err.message); setStage('form') }
  }

  useEffect(() => {
    if (stage !== 'waiting') return
    const id = setInterval(async () => {
      polls.current += 1
      try {
        const r = await api(`/api/payments/${ref}/status`)
        if (r.status === 'COMPLETED') { setStage('done'); onPaid(); return }
        if (r.status === 'FAILED') { setStage('failed'); return }
      } catch { /* transient: keep polling until the timeout */ }
      if (polls.current >= MAX_POLLS) setStage('timeout')
    }, POLL_MS)
    return () => clearInterval(id)
  }, [stage, ref, onPaid])

  const close = <button onClick={onClose} className="rounded-full border border-ink/25 px-5 py-2.5 text-sm font-medium hover:border-ink">Close</button>
  const retry = <button onClick={() => setStage('form')} className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream">Try again</button>

  return (
    <Modal title={`Pay ${kes(invoice.amountDue)}`} onClose={stage === 'waiting' ? () => {} : onClose}>
      {(stage === 'form' || stage === 'sending') && (
        <form onSubmit={start} className="space-y-5">
          <p className="text-sm text-ink/60">{invoice.propertyName} · {invoice.unitNumber} · {invoice.billingMonth}</p>
          <Field label="M-Pesa number" type="tel" autoFocus value={phone} onChange={(e) => setPhone(e.target.value)} error={error} hint="You'll get a prompt on this phone." />
          <div className="flex gap-3">
            <button disabled={stage === 'sending'} className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-cream disabled:opacity-60">
              {stage === 'sending' ? 'Sending prompt…' : 'Send M-Pesa prompt'}
            </button>
            {close}
          </div>
        </form>
      )}
      {stage === 'waiting' && (
        <div role="status" className="space-y-3">
          <p className="font-medium">Check your phone</p>
          <p className="text-ink/60">Enter your M-Pesa PIN to approve {kes(invoice.amountDue)}. This page updates by itself once it goes through.</p>
        </div>
      )}
      {stage === 'done' && <div role="status" className="space-y-5"><p className="font-medium">Payment received. Thank you!</p>{close}</div>}
      {stage === 'failed' && <div role="alert" className="space-y-5"><p>The payment was cancelled or didn't go through. You haven't been charged.</p><div className="flex gap-3">{retry}{close}</div></div>}
      {stage === 'timeout' && (
        <div role="status" className="space-y-5">
          <p>We haven't had confirmation yet. If you already entered your PIN, it may still arrive and your invoice will update.</p>
          <div className="flex gap-3">
            <button onClick={() => { polls.current = 0; setStage('waiting') }} className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream">Keep checking</button>
            {close}
          </div>
        </div>
      )}
    </Modal>
  )
}

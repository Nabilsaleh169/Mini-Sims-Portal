import { useRef, useState } from 'react'
import { showDate } from '../dates'
import type { Invoice, Payment } from '../services/sims'

export const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`

interface Props { invoice: Invoice; name: string; payments: Payment[]; onClose: () => void }

export default function Receipt({ invoice, name, payments, onClose }: Props) {
  const sheet = useRef<HTMLDivElement>(null)
  const [error, setError] = useState('')

  async function download() {
    try {
      const { default: html2pdf } = await import('html2pdf.js')
      await html2pdf().set({ margin: 10, filename: `receipt-${invoice.id}.pdf` }).from(sheet.current!).save()
    } catch {
      setError('Could not create the PDF.')
    }
  }

  // Plain hex colours here: the PDF tool cannot read Tailwind's colour format.
  return (
    <section className="rounded-lg bg-white p-4 shadow" aria-label="Receipt preview">
      <div ref={sheet} style={{ color: '#111111', background: '#ffffff', padding: 16 }}>
        <h3 style={{ fontSize: 20, fontWeight: 700 }}>Mini-SIMS Payment Receipt</h3>
        <p>Invoice #{invoice.id}</p>
        <p>Student: {name}</p>
        <ul style={{ margin: '12px 0' }}>
          {payments.map((p) => <li key={p.id}>{showDate(p.date)}: {naira(p.amount)}</li>)}
        </ul>
        <p>Total fee: {naira(invoice.amount)}</p>
        <p>Paid: {naira(invoice.paid)}</p>
        <p style={{ fontWeight: 700 }}>Balance: {naira(invoice.amount - invoice.paid)}</p>
      </div>
      <div className="mt-3 flex gap-2">
        <button onClick={download} className="rounded bg-blue-700 px-4 py-2 text-white">Download PDF</button>
        <button onClick={onClose} className="rounded border border-slate-300 px-4 py-2">Close</button>
      </div>
      {error && <p role="alert" className="mt-2 text-red-600">{error}</p>}
    </section>
  )
}

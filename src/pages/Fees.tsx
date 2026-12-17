import { useState, type FormEvent } from 'react'
import { useAuth } from '../auth'
import { showDate } from '../dates'
import Skeleton from '../components/Skeleton'
import Toast from '../components/Toast'
import { addPayment, setInvoicePaid, setPaymentStatus, type Payment } from '../services/sims'
import { finance, payments, useAppDispatch, useAppSelector } from '../store'
import Receipt, { naira } from './Receipt'

const field = 'rounded border border-slate-300 bg-white p-2'
const isConfirmed = (p: Payment) => !p.status || p.status === 'confirmed'

export default function Fees() {
  const dispatch = useAppDispatch()
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const invoices = useAppSelector((s) => s.finance)
  const history = useAppSelector((s) => s.payments)
  const students = useAppSelector((s) => s.students)
  const [invoiceId, setInvoiceId] = useState('')
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [receiptId, setReceiptId] = useState<number>()

  const nameOf = (id: number) => students.items.find((s) => s.id === id)?.name ?? 'Unknown'
  const visible = invoices.items.filter((i) => user?.role !== 'student' || i.studentId === user.studentId)
  const mine = history.items.filter((p) => visible.some((i) => i.id === p.invoiceId))
  const pending = mine.filter((p) => p.status === 'pending')
  // Balance minus money already waiting for confirmation.
  const open = (id: number) => {
    const invoice = visible.find((i) => i.id === id)
    if (!invoice) return 0
    return invoice.amount - invoice.paid - pending.filter((p) => p.invoiceId === id).reduce((n, p) => n + p.amount, 0)
  }

  // Student: send a payment for the admin to check. The balance does not change yet.
  async function pay(e: FormEvent) {
    e.preventDefault()
    const id = Number(invoiceId)
    const value = Number(amount)
    if (!id) return setError('Choose an invoice.')
    if (!(value > 0)) return setError('Enter an amount greater than zero.')
    if (value > open(id)) return setError('Amount is more than what is left to pay.')
    setError('')
    setSaving(true)
    try {
      const date = new Date().toLocaleDateString('en-CA')
      await addPayment({ invoiceId: id, amount: value, date, status: 'pending' })
      await dispatch(payments.load())
      setAmount('')
      setMessage('Payment sent. Waiting for admin confirmation.')
    } catch {
      setMessage('Could not send the payment.')
    } finally {
      setSaving(false)
    }
  }

  // Admin: confirm updates the balance, reject leaves it unchanged.
  async function review(payment: Payment, status: 'confirmed' | 'rejected') {
    const invoice = invoices.items.find((i) => i.id === payment.invoiceId)
    if (!invoice) return
    const paid = status === 'confirmed' ? invoice.paid + payment.amount : invoice.paid
    if (paid > invoice.amount) return setMessage('This is more than the balance. Reject it instead.')
    setSaving(true)
    dispatch(finance.paidSet({ id: invoice.id, paid }))
    try {
      await setInvoicePaid(invoice.id, paid)
      try {
        await setPaymentStatus(payment.id, status)
      } catch (err) {
        await setInvoicePaid(invoice.id, invoice.paid)
        throw err
      }
      await dispatch(payments.load())
      setMessage(status === 'confirmed' ? 'Payment recorded.' : 'Payment rejected.')
    } catch {
      dispatch(finance.paidSet({ id: invoice.id, paid: invoice.paid }))
      setMessage('Failed. The change was undone.')
    } finally {
      setSaving(false)
    }
  }

  if ([invoices, history, students].some((d) => d.status === 'failed'))
    return <p className="rounded-lg bg-white p-4 shadow">Fees are unavailable right now.</p>
  if (invoices.status !== 'done' || students.status !== 'done') return <Skeleton />

  const receipt = visible.find((i) => i.id === receiptId)
  const invoiceOf = (p: Payment) => invoices.items.find((i) => i.id === p.invoiceId)

  return (
    <div className="space-y-4">
      {isAdmin ? (
        <section className="rounded-lg bg-white p-4 shadow">
          <h2 className="mb-3 text-xl font-semibold">Payments awaiting confirmation</h2>
          {pending.length === 0 ? <p>No new payments.</p> : (
            <ul>
              {pending.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center gap-3 border-t border-slate-200 py-2">
                  <span>{showDate(p.date)}: {nameOf(invoiceOf(p)?.studentId ?? 0)} paid {naira(p.amount)} (invoice #{p.invoiceId})</span>
                  <button disabled={saving} onClick={() => review(p, 'confirmed')}
                    className="rounded bg-blue-700 px-3 py-1 text-white disabled:opacity-50">Record payment</button>
                  <button disabled={saving} onClick={() => review(p, 'rejected')}
                    className="rounded border border-slate-300 px-3 py-1 disabled:opacity-50">Reject</button>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <section className="rounded-lg bg-white p-4 shadow">
          <h2 className="mb-1 text-xl font-semibold">Pay fees</h2>
          <p className="mb-3 text-slate-600">Demo only: no real money is moved.</p>
          <form onSubmit={pay} noValidate className="flex flex-wrap gap-2">
            <select aria-label="Invoice" className={field} value={invoiceId} onChange={(e) => setInvoiceId(e.target.value)}>
              <option value="">Select invoice</option>
              {visible.filter((i) => open(i.id) > 0).map((i) => (
                <option key={i.id} value={i.id}>#{i.id}: {naira(open(i.id))} left</option>
              ))}
            </select>
            <input aria-label="Amount in naira" type="number" min="1" placeholder="Amount (₦)" className={field}
              value={amount} onChange={(e) => setAmount(e.target.value)} />
            <button disabled={saving} className="rounded bg-blue-700 px-4 py-2 text-white disabled:opacity-50">Pay</button>
          </form>
          {error && <p role="alert" className="mt-2 text-red-600">{error}</p>}
          <ul className="mt-3">
            {mine.filter((p) => p.status).map((p) => (
              <li key={p.id}>{showDate(p.date)}: {naira(p.amount)}, {p.status}</li>
            ))}
          </ul>
        </section>
      )}
      <Toast message={message} onClose={() => setMessage('')} />

      <section className="overflow-x-auto rounded-lg bg-white p-4 shadow">
        <h2 className="mb-3 text-xl font-semibold">Invoices</h2>
        {visible.length === 0 ? <p>No invoices yet.</p> : (
          <table className="w-full text-left">
            <thead><tr><th>Invoice</th><th>Student</th><th>Amount</th><th>Paid</th><th>Balance</th><th>Receipt</th></tr></thead>
            <tbody>
              {visible.map((i) => (
                <tr key={i.id} className="border-t border-slate-200">
                  <td className="py-2">#{i.id}</td>
                  <td>{nameOf(i.studentId)}</td>
                  <td>{naira(i.amount)}</td>
                  <td>{naira(i.paid)}</td>
                  <td>{naira(i.amount - i.paid)}</td>
                  <td>
                    {i.paid > 0 && (
                      <button className="text-blue-700 underline" onClick={() => setReceiptId(i.id)}
                        aria-label={`View receipt for invoice ${i.id}`}>View</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {receipt && (
        <Receipt invoice={receipt} name={nameOf(receipt.studentId)} onClose={() => setReceiptId(undefined)}
          payments={history.items.filter((p) => p.invoiceId === receipt.id && isConfirmed(p))} />
      )}
    </div>
  )
}

import type { Attendance, Invoice } from '../services/sims'

// Rule-based score from 0 (safe) to 100: missed classes 50, unpaid fees 30, lateness 20.
export function riskFor(records: Attendance[], invoices: Invoice[]) {
  const share = (status: Attendance['status']) =>
    records.length ? records.filter((r) => r.status === status).length / records.length : 0
  const billed = invoices.reduce((sum, i) => sum + i.amount, 0)
  const owed = invoices.reduce((sum, i) => sum + i.amount - i.paid, 0)
  const score = Math.round(share('absent') * 50 + (billed ? owed / billed : 0) * 30 + share('late') * 20)
  const tier = score >= 60 ? 'High' : score >= 30 ? 'Medium' : 'Low'
  return { score, tier } as const
}

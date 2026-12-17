import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { ClassSlot } from '../services/sims'
import Skeleton from '../components/Skeleton'
import { useAuth } from '../auth'
import { useAppSelector } from '../store'
import { naira } from './Receipt'
import { riskFor } from './risk'

const week = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const colours = { High: 'bg-red-100 text-red-800', Medium: 'bg-amber-100 text-amber-800', Low: 'bg-green-100 text-green-800' }

// Days until a class next starts; a class already started today counts as next week.
function daysAway(c: ClassSlot, now: Date) {
  const days = (week.indexOf(c.day) - now.getDay() + 7) % 7
  return days === 0 && c.start <= now.toTimeString().slice(0, 5) ? 7 : days
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg bg-white p-4 shadow">
      <h2 className="mb-2 font-semibold text-slate-600">{title}</h2>
      {children}
    </section>
  )
}

export default function Dashboard() {
  const data = useAppSelector((s) => s)
  const { user } = useAuth()
  const mine = (id: number) => user?.role !== 'student' || user.studentId === id
  const needed = [data.students, data.attendance, data.finance, data.schedule, data.notifications]

  if (needed.some((d) => d.status === 'failed'))
    return <p className="rounded-lg bg-white p-4 shadow">The the dashboard is unavailable right now.</p>
  if (needed.some((d) => d.status !== 'done')) return <Skeleton />

  const records = data.attendance.items.filter((r) => mine(r.studentId))
  const invoices = data.finance.items.filter((i) => mine(i.studentId))
  const attended = records.filter((r) => r.status !== 'absent').length
  const due = invoices.reduce((sum, i) => sum + i.amount - i.paid, 0)
  const pending = data.payments.items.filter((p) => p.status === 'pending').length
  const now = new Date()
  const next = [...data.schedule.items]
    .sort((a, b) => daysAway(a, now) - daysAway(b, now) || a.start.localeCompare(b.start))
    .slice(0, 3)
  const risks = data.students.items
    .filter((s) => mine(s.id))
    .map((s) => ({
      ...s,
      ...riskFor(records.filter((r) => r.studentId === s.id), invoices.filter((i) => i.studentId === s.id)),
    }))
    .sort((a, b) => b.score - a.score)

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card title="Fees due"><p className="text-2xl font-bold">{naira(due)}</p></Card>
        <Card title="Attendance rate">
          <p className="text-2xl font-bold">{records.length ? `${Math.round((attended / records.length) * 100)}%` : 'No data'}</p>
        </Card>
        <Card title="Next classes">
          {next.length === 0 ? <p>No classes</p> : (
            <ul>{next.map((c) => <li key={c.id}>{c.course}: {c.day} {c.start}</li>)}</ul>
          )}
        </Card>
        <Card title="Notifications">
          {user?.role === 'admin' && pending > 0 && (
            <Link to="/fees" className="mb-2 block font-semibold text-red-700 underline">
              {pending} payment(s) awaiting confirmation
            </Link>
          )}
          {data.notifications.items.length === 0 ? <p>No notifications</p> : (
            <ul>{data.notifications.items.map((n) => <li key={n.id}>{n.message}</li>)}</ul>
          )}
        </Card>
      </div>

      <section className="overflow-x-auto rounded-lg bg-white p-4 shadow">
        <h2 className="mb-1 text-xl font-semibold">{user?.role === 'student' ? 'My risk status' : 'Student risk alerts'}</h2>
        <p className="mb-3 text-slate-600">Score: missed classes (50), unpaid fees (30), lateness (20).</p>
        <table className="w-full text-left">
          <thead><tr><th>Student</th><th>Score</th><th>Risk</th></tr></thead>
          <tbody>
            {risks.map((r) => (
              <tr key={r.id} className="border-t border-slate-200">
                <td className="py-2">{r.name}</td>
                <td>{r.score}</td>
                <td><span className={`rounded px-2 py-1 ${colours[r.tier]}`}>{r.tier}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}

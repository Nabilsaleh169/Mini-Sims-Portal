import Toast from '../components/Toast'
import Skeleton from '../components/Skeleton'
import { useState, type FormEvent } from 'react'
import { useAuth } from '../auth'
import { showDate, showDateTime } from '../dates'
import { addAttendance, addAuditLog, updateAttendance, type Attendance as Row } from '../services/sims'
import { attendance, auditLogs, useAppDispatch, useAppSelector } from '../store'

const statuses: Row['status'][] = ['present', 'late', 'absent']
const field = 'rounded border border-slate-300 bg-white p-2'

export default function Attendance() {
  const dispatch = useAppDispatch()
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const records = useAppSelector((s) => s.attendance)
  const students = useAppSelector((s) => s.students)
  const logs = useAppSelector((s) => s.auditLogs)
  const courses = useAppSelector((s) => s.schedule.items.map((c) => c.course).join(','))
  const today = new Date().toLocaleDateString('en-CA')
  const [form, setForm] = useState({ course: '', status: 'present' as Row['status'] })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const nameOf = (id: number) => students.items.find((s) => s.id === id)?.name ?? 'Unknown'

  async function log(action: string) {
    try {
      await addAuditLog(action)
      dispatch(auditLogs.load())
    } catch {
      setMessage('Saved, but the audit log could not be updated.')
    }
  }

  async function mark(e: FormEvent) {
    e.preventDefault()
    // Students can only mark themselves, and only for today.
    const record = { ...form, studentId: user?.role === 'student' ? user.studentId : 0, date: today }
    if (!record.studentId || !record.course) return setError('Choose a course.')
    if (records.items.some((r) => r.studentId === record.studentId && r.course === record.course && r.date === record.date))
      return setError('You already marked this course today. Ask the admin to correct it.')
    setError('')
    setMessage('')

    const tempId = -Date.now()
    dispatch(attendance.added({ ...record, id: tempId }))
    try {
      const saved = await addAttendance(record)
      dispatch(attendance.replaced({ id: tempId, record: saved }))
      setMessage('Attendance saved.')
      await log(`Marked ${nameOf(record.studentId)} ${record.status} for ${record.course} on ${showDate(record.date)}`)
    } catch {
      dispatch(attendance.removed(tempId))
      setMessage('Save failed. The change was undone.')
    }
  }

  async function edit(row: Row, status: Row['status']) {
    setMessage('')
    dispatch(attendance.replaced({ id: row.id, record: { ...row, status } }))
    try {
      await updateAttendance(row.id, status)
      setMessage('Attendance updated.')
      await log(`Changed ${nameOf(row.studentId)} (${row.course}, ${showDate(row.date)}) from ${row.status} to ${status}`)
    } catch {
      dispatch(attendance.replaced({ id: row.id, record: row }))
      setMessage('Update failed. The change was undone.')
    }
  }

  if (records.status === 'failed' || students.status === 'failed')
    return <p className="rounded-lg bg-white p-4 shadow">Attendance is unavailable right now.</p>
  if (records.status !== 'done' || students.status !== 'done') return <Skeleton />

  const visible = records.items.filter((r) => user?.role !== 'student' || r.studentId === user.studentId)

  return (
    <div className="space-y-4">
      {!isAdmin && (
      <section className="rounded-lg bg-white p-4 shadow">
        <h2 className="mb-3 text-xl font-semibold">Mark attendance for today ({showDate(today)})</h2>
        <form onSubmit={mark} noValidate className="flex flex-wrap gap-2">
          <select aria-label="Course" className={field} value={form.course}
            onChange={(e) => setForm({ ...form, course: e.target.value })}>
            <option value="">Select course</option>
            {[...new Set(courses.split(',').filter(Boolean))].map((c) => <option key={c}>{c}</option>)}
          </select>
          <select aria-label="Status" className={field} value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as Row['status'] })}>
            {statuses.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button className="rounded bg-blue-700 px-4 py-2 text-white">Save</button>
        </form>
        {error && <p role="alert" className="mt-2 text-red-600">{error}</p>}
      </section>
      )}
      <Toast message={message} onClose={() => setMessage('')} />

      <section className="overflow-x-auto rounded-lg bg-white p-4 shadow">
        <h2 className="mb-3 text-xl font-semibold">Records</h2>
        {visible.length === 0 ? <p>No attendance yet.</p> : (
          <table className="w-full text-left">
            <thead><tr><th>Date</th><th>Student</th><th>Course</th><th>Status</th></tr></thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="py-2">{showDate(r.date)}</td>
                  <td>{nameOf(r.studentId)}</td>
                  <td>{r.course}</td>
                  <td>
                    {!isAdmin ? r.status : (
                    <select aria-label={`Status for ${nameOf(r.studentId)}, ${r.course}, ${r.date}`}
                      className={field} value={r.status} disabled={r.id < 0}
                      onChange={(e) => edit(r, e.target.value as Row['status'])}>
                      {statuses.map((s) => <option key={s}>{s}</option>)}
                    </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {isAdmin && (
      <section className="rounded-lg bg-white p-4 shadow">
        <h2 className="mb-3 text-xl font-semibold">Audit log</h2>
        {logs.items.length === 0 ? <p>No changes yet.</p> : (
          <ul className="space-y-1">
            {[...logs.items].reverse().map((l) => (
              <li key={l.id}>{showDateTime(l.time)}: {l.action}</li>
            ))}
          </ul>
        )}
      </section>
      )}
    </div>
  )
}

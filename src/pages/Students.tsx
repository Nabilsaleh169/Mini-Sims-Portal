import { useState, type FormEvent } from 'react'
import Skeleton from '../components/Skeleton'
import Toast from '../components/Toast'
import { addInvoice, addStudent, deleteStudent } from '../services/sims'
import { finance, students, useAppDispatch, useAppSelector } from '../store'

const field = 'rounded border border-slate-300 bg-white p-2'

export default function Students() {
  const dispatch = useAppDispatch()
  const { items, status } = useAppSelector((s) => s.students)
  const [name, setName] = useState('')
  const [level, setLevel] = useState('100')
  const [fee, setFee] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return setError('Enter the student name.')
    if (!(Number(fee) > 0)) return setError('Enter a fee greater than zero.')
    setError('')
    setSaving(true)
    try {
      const student = await addStudent({ name: name.trim(), level: Number(level) })
      try {
        await addInvoice({ studentId: student.id, amount: Number(fee), paid: 0 })
      } catch (err) {
        await deleteStudent(student.id)
        throw err
      }
      dispatch(students.load())
      dispatch(finance.load())
      setName('')
      setFee('')
      setMessage('Student added.')
    } catch {
      setMessage('Could not add the student.')
    } finally {
      setSaving(false)
    }
  }

  if (status === 'failed') return <p className="rounded-lg bg-white p-4 shadow">Students are unavailable right now.</p>
  if (status !== 'done' && items.length === 0) return <Skeleton />

  return (
    <div className="space-y-4">
      <section className="rounded-lg bg-white p-4 shadow">
        <h2 className="mb-3 text-xl font-semibold">Add student</h2>
        <form onSubmit={save} noValidate className="flex flex-wrap gap-2">
          <input aria-label="Full name" placeholder="Full name" className={field} value={name}
            onChange={(e) => setName(e.target.value)} />
          <select aria-label="Level" className={field} value={level} onChange={(e) => setLevel(e.target.value)}>
            {[100, 200, 300, 400, 500].map((l) => <option key={l} value={l}>{l} level</option>)}
          </select>
          <input aria-label="Fee in naira" type="number" min="1" placeholder="Fee (₦)" className={field} value={fee}
            onChange={(e) => setFee(e.target.value)} />
          <button disabled={saving} className="rounded bg-blue-700 px-4 py-2 text-white disabled:opacity-50">Add student</button>
        </form>
        {error && <p role="alert" className="mt-2 text-red-600">{error}</p>}
        <Toast message={message} onClose={() => setMessage('')} />
      </section>

      <section className="rounded-lg bg-white p-4 shadow">
        <h2 className="mb-3 text-xl font-semibold">Students</h2>
        {items.length === 0 ? <p>No students yet.</p> : (
          <ul>
            {items.map((s) => <li key={s.id} className="border-t border-slate-200 py-2">{s.name}, {s.level} level</li>)}
          </ul>
        )}
      </section>
    </div>
  )
}

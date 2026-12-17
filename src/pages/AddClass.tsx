import { useState, type FormEvent } from 'react'
import Toast from '../components/Toast'
import { addClass } from '../services/sims'
import { schedule, useAppDispatch } from '../store'

const field = 'rounded border border-slate-300 bg-white p-2'
const empty = { course: '', day: 'Monday', start: '', end: '', room: '' }

export default function AddClass({ days }: { days: string[] }) {
  const dispatch = useAppDispatch()
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const set = (key: keyof typeof empty) => (e: { target: { value: string } }) =>
    setForm({ ...form, [key]: e.target.value })

  async function save(e: FormEvent) {
    e.preventDefault()
    const slot = { ...form, course: form.course.trim().toUpperCase(), room: form.room.trim().toUpperCase() }
    if (!slot.course || !slot.room || !slot.start || !slot.end) return setError('Fill in every field.')
    if (slot.end <= slot.start) return setError('End time must be after start time.')
    setError('')
    setSaving(true)
    try {
      await addClass(slot)
      dispatch(schedule.load())
      setForm(empty)
      setMessage('Class added.')
    } catch {
      setMessage('Could not add the class.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="rounded-lg bg-white p-4 shadow">
      <h2 className="mb-3 text-xl font-semibold">Add class</h2>
      <form onSubmit={save} noValidate className="flex flex-wrap items-center gap-2">
        <input aria-label="Course code" placeholder="Course code" className={field} value={form.course} onChange={set('course')} />
        <select aria-label="Class day" className={field} value={form.day} onChange={set('day')}>
          {days.map((d) => <option key={d}>{d}</option>)}
        </select>
        <label>From <input type="time" className={field} value={form.start} onChange={set('start')} /></label>
        <label>To <input type="time" className={field} value={form.end} onChange={set('end')} /></label>
        <input aria-label="Room" placeholder="Room" className={field} value={form.room} onChange={set('room')} />
        <button disabled={saving} className="rounded bg-blue-700 px-4 py-2 text-white disabled:opacity-50">Add class</button>
      </form>
      {error && <p role="alert" className="mt-2 text-red-600">{error}</p>}
      <Toast message={message} onClose={() => setMessage('')} />
    </section>
  )
}

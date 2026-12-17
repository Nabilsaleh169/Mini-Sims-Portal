import { useState, type FormEvent } from 'react'
import { updateClass, type ClassSlot } from '../services/sims'
import { schedule, useAppDispatch } from '../store'

interface Props {
  slot: ClassSlot
  all: ClassSlot[]
  days: string[]
  clashes: (a: ClassSlot, b: ClassSlot) => boolean
}

const field = 'w-full rounded border border-slate-300 bg-white p-1'

export default function Reschedule({ slot, all, days, clashes }: Props) {
  const dispatch = useAppDispatch()
  const [form, setForm] = useState<ClassSlot | null>(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const close = () => { setForm(null); setError('') }

  if (!form)
    return (
      <button className="mt-1 text-blue-700 underline" onClick={() => setForm(slot)}
        aria-label={`Reschedule ${slot.course} on ${slot.day} at ${slot.start}`}>
        Reschedule
      </button>
    )

  async function save(e: FormEvent) {
    e.preventDefault()
    const next = { ...form!, room: form!.room.trim().toUpperCase() }
    if (!next.start || !next.end || !next.room) return setError('Fill in every field.')
    if (next.end <= next.start) return setError('End time must be after start time.')
    const busy = all.find((o) => clashes(next, o))
    if (busy) return setError(`Still clashes with ${busy.course} (${busy.start} to ${busy.end}).`)
    setSaving(true)
    try {
      await updateClass(next)
      await dispatch(schedule.load())
      close()
    } catch {
      setError('Could not save the new time.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} noValidate className="mt-2 space-y-1">
      <select aria-label="New day" className={field} value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })}>
        {days.map((d) => <option key={d}>{d}</option>)}
      </select>
      <input aria-label="New start time" type="time" className={field} value={form.start}
        onChange={(e) => setForm({ ...form, start: e.target.value })} />
      <input aria-label="New end time" type="time" className={field} value={form.end}
        onChange={(e) => setForm({ ...form, end: e.target.value })} />
      <input aria-label="New room" className={field} value={form.room}
        onChange={(e) => setForm({ ...form, room: e.target.value })} />
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <div className="flex gap-2">
        <button disabled={saving} className="rounded bg-blue-700 px-3 py-1 text-white disabled:opacity-50">Save</button>
        <button type="button" onClick={close} className="rounded border border-slate-300 px-3 py-1">Cancel</button>
      </div>
    </form>
  )
}

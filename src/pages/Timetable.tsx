import Skeleton from '../components/Skeleton'
import { useState } from 'react'
import { useAuth } from '../auth'
import AddClass from './AddClass'
import Reschedule from './Reschedule'
import type { ClassSlot } from '../services/sims'
import { useAppSelector } from '../store'

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

// A clash is two classes in the same room, on the same day, at overlapping times.
const clashes = (a: ClassSlot, b: ClassSlot) =>
  a.id !== b.id && a.day === b.day && a.room === b.room && a.start < b.end && b.start < a.end

export default function Timetable() {
  const { items, status } = useAppSelector((s) => s.schedule)
  const { user } = useAuth()
  const [view, setView] = useState<'day' | 'week'>('week')
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' })
  const [day, setDay] = useState(days.includes(today) ? today : 'Monday')

  if (status === 'failed')
    return <p className="rounded-lg bg-white p-4 shadow">The the timetable is unavailable right now.</p>
  if (status !== 'done' && items.length === 0) return <Skeleton />

  const shown = view === 'week' ? days : [day]

  return (
    <div className="space-y-4">
    {user?.role === 'admin' && <AddClass days={days} />}
    <section className="rounded-lg bg-white p-4 shadow">
      <h2 className="mb-3 text-xl font-semibold">Timetable</h2>
      <div className="mb-4 flex flex-wrap gap-2">
        {(['day', 'week'] as const).map((v) => (
          <button key={v} onClick={() => setView(v)} aria-pressed={view === v}
            className={`rounded border px-4 py-2 ${view === v ? 'border-blue-700 bg-blue-700 text-white' : 'border-slate-300'}`}>
            {v === 'day' ? 'Day' : 'Week'}
          </button>
        ))}
        {view === 'day' && (
          <select aria-label="Day" value={day} onChange={(e) => setDay(e.target.value)}
            className="rounded border border-slate-300 bg-white p-2">
            {days.map((d) => <option key={d}>{d}</option>)}
          </select>
        )}
      </div>

      <div className={view === 'week' ? 'grid gap-3 md:grid-cols-5' : ''}>
        {shown.map((d) => {
          const classes = items.filter((c) => c.day === d).sort((a, b) => a.start.localeCompare(b.start))
          return (
            <div key={d}>
              <h3 className="mb-2 font-semibold">{d}</h3>
              {classes.length === 0 ? <p className="text-slate-500">No classes</p> : (
                <ul className="space-y-2">
                  {classes.map((c) => {
                    const other = items.filter((o) => clashes(c, o))
                    return (
                      <li key={c.id}
                        className={`rounded border p-2 ${other.length ? 'border-red-500 bg-red-50' : 'border-slate-200'}`}>
                        <p className="font-medium">{c.course}</p>
                        <p>{c.start} to {c.end}</p>
                        <p>{c.room}</p>
                        {other.length > 0 && (
                          <p className="text-red-700">Clashes with {other.map((o) => o.course).join(', ')}</p>
                        )}
                        {user?.role === 'admin' && <Reschedule slot={c} all={items} days={days} clashes={clashes} />}
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        })}
      </div>
    </section>
    </div>
  )
}

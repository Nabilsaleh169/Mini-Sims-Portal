import { useState } from 'react'
import { useAuth } from '../auth'
import { useAppSelector } from '../store'

export default function Login() {
  const { setUser } = useAuth()
  const students = useAppSelector((s) => s.students.items)
  const [studentId, setStudentId] = useState('')

  return (
    <section className="mx-auto max-w-sm space-y-4 rounded-lg bg-white p-6 shadow">
      <h1 className="text-xl font-semibold">Mini-SIMS Portal</h1>
      <button onClick={() => setUser({ role: 'admin' })} className="w-full rounded bg-blue-700 px-4 py-2 text-white">
        Log in as Admin
      </button>
      <hr className="border-slate-200" />
      <select aria-label="Student name" value={studentId} onChange={(e) => setStudentId(e.target.value)}
        className="w-full rounded border border-slate-300 bg-white p-2">
        <option value="">Select your name</option>
        {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      <button disabled={!studentId} onClick={() => setUser({ role: 'student', studentId: Number(studentId) })}
        className="w-full rounded border border-blue-700 px-4 py-2 text-blue-700 disabled:opacity-50">
        Log in as Student
      </button>
    </section>
  )
}

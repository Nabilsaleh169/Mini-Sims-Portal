import { useEffect } from 'react'
import { Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import { useAuth } from './auth'
import Attendance from './pages/Attendance'
import Dashboard from './pages/Dashboard'
import Fees from './pages/Fees'
import Login from './pages/Login'
import Students from './pages/Students'
import Timetable from './pages/Timetable'
import { attendance, auditLogs, finance, notifications, payments, schedule, students, useAppDispatch, useAppSelector } from './store'

const links = [
  ['/', 'Dashboard'],
  ['/students', 'Students'],
  ['/attendance', 'Attendance'],
  ['/fees', 'Fees'],
  ['/timetable', 'Timetable'],
]

export default function App() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { user, setUser } = useAuth()
  const isAdmin = user?.role === 'admin'

  const pending = useAppSelector((s) => s.payments.items.filter((p) => p.status === 'pending').length)
  const failed = useAppSelector((s) => Object.values(s).some((d) => d.status === 'failed'))

  const loadAll = () => {
    dispatch(students.load())
    dispatch(attendance.load())
    dispatch(auditLogs.load())
    dispatch(finance.load())
    dispatch(payments.load())
    dispatch(schedule.load())
    dispatch(notifications.load())
  }

  // Reload on login and logout so new payment requests show up.
  useEffect(loadAll, [dispatch, user?.role])

  return (
    <div className="min-h-screen bg-slate-100">
      <a href="#main" className="sr-only focus:not-sr-only focus:block focus:bg-white focus:p-2">
        Skip to content
      </a>
      <nav aria-label="Main" className="flex flex-wrap gap-4 bg-blue-700 p-4 text-white">
        {user && links.filter(([to]) => isAdmin || to !== '/students').map(([to, label]) => (
          <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'font-bold underline' : '')}>
            {label}
            {isAdmin && to === '/fees' && pending > 0 && (
              <span className="ml-1 rounded-full bg-red-600 px-2 text-sm">{pending}</span>
            )}
          </NavLink>
        ))}
        {user && (
          <button className="ml-auto" onClick={() => { setUser(null); navigate('/') }}>
            Log out ({user.role})
          </button>
        )}
      </nav>
      {failed && (
        <div role="alert" className="flex flex-wrap items-center gap-3 bg-red-100 p-4 text-red-800">
          <span>Some data could not be loaded. Check that JSON Server is running.</span>
          <button onClick={loadAll} className="rounded border border-red-800 px-3 py-1">Retry</button>
        </div>
      )}
      <main id="main" tabIndex={-1} className="p-4">
        {!user ? <Login /> : (
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/students" element={isAdmin ? <Students /> : <Navigate to="/" replace />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/fees" element={<Fees />} />
          <Route path="/timetable" element={<Timetable />} />
        </Routes>
        )}
      </main>
    </div>
  )
}

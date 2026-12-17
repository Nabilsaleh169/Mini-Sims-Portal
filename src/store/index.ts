import { configureStore } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import { getAuditLogs, getNotifications, getPayments, getStudents, getTimetable } from '../services/sims'
import { attendance } from './attendance'
import { createListSlice } from './createListSlice'
import { finance } from './finance'

export { attendance }
export const students = createListSlice('students', getStudents)
export const auditLogs = createListSlice('auditLogs', getAuditLogs)
export { finance }
export const payments = createListSlice('payments', getPayments)
export const schedule = createListSlice('schedule', getTimetable)
export const notifications = createListSlice('notifications', getNotifications)

export const store = configureStore({
  reducer: {
    attendance: attendance.reducer,
    students: students.reducer,
    auditLogs: auditLogs.reducer,
    finance: finance.reducer,
    payments: payments.reducer,
    schedule: schedule.reducer,
    notifications: notifications.reducer,
  },
})

export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>()
export const useAppSelector = useSelector.withTypes<ReturnType<typeof store.getState>>()

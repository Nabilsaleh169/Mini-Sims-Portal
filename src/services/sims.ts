import { api } from './api'

export interface Attendance { id: number; studentId: number; date: string; course: string; status: 'present' | 'late' | 'absent' }
export interface Student { id: number; name: string; level: number }
export interface AuditLog { id: number; time: string; action: string }
export type NewAttendance = Omit<Attendance, 'id'>
export interface Invoice { id: number; studentId: number; amount: number; paid: number }
export interface ClassSlot { id: number; course: string; day: string; start: string; end: string; room: string }
export interface Notice { id: number; message: string; read: boolean }

const list = <T>(path: string) => async () => (await api.get<T[]>(path)).data

export const getAttendance = list<Attendance>('/attendance')
export const getInvoices = list<Invoice>('/invoices')
export const getTimetable = list<ClassSlot>('/timetable')
export const getNotifications = list<Notice>('/notifications')
export const getStudents = list<Student>('/students')
export const getAuditLogs = list<AuditLog>('/auditLogs')

export const addAttendance = async (record: NewAttendance) =>
  (await api.post<Attendance>('/attendance', record)).data
export const updateAttendance = async (id: number, status: Attendance['status']) =>
  (await api.patch<Attendance>(`/attendance/${id}`, { status })).data
export const addAuditLog = async (action: string) =>
  (await api.post<AuditLog>('/auditLogs', { time: new Date().toISOString(), action })).data

// Payments with no status are older, already confirmed ones.
export interface Payment { id: number; invoiceId: number; amount: number; date: string; status?: 'pending' | 'confirmed' | 'rejected' }
export const getPayments = list<Payment>('/payments')
export const addPayment = async (payment: Omit<Payment, 'id'>) =>
  (await api.post<Payment>('/payments', payment)).data
export const deletePayment = async (id: number) => { await api.delete(`/payments/${id}`) }
export const setInvoicePaid = async (id: number, paid: number) =>
  (await api.patch<Invoice>(`/invoices/${id}`, { paid })).data

export const addStudent = async (student: Omit<Student, 'id'>) =>
  (await api.post<Student>('/students', student)).data
export const deleteStudent = async (id: number) => { await api.delete(`/students/${id}`) }
export const addInvoice = async (invoice: Omit<Invoice, 'id'>) =>
  (await api.post<Invoice>('/invoices', invoice)).data
export const addClass = async (slot: Omit<ClassSlot, 'id'>) =>
  (await api.post<ClassSlot>('/timetable', slot)).data
export const setPaymentStatus = async (id: number, status: Payment['status']) =>
  (await api.patch<Payment>(`/payments/${id}`, { status })).data
export const updateClass = async (slot: ClassSlot) =>
  (await api.put<ClassSlot>(`/timetable/${slot.id}`, slot)).data

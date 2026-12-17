import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { getAttendance, type Attendance } from '../services/sims'
import { createListSlice, type ListState } from './createListSlice'

const base = createListSlice('attendance', getAttendance)

// Extra actions let the screen update before the server replies, and undo on failure.
const changes = createSlice({
  name: 'attendanceChanges',
  initialState: { items: [], status: 'idle' } as ListState<Attendance>,
  reducers: {
    added: (state, { payload }: PayloadAction<Attendance>) => { state.items.push(payload) },
    replaced: (state, { payload }: PayloadAction<{ id: number; record: Attendance }>) => {
      const i = state.items.findIndex((r) => r.id === payload.id)
      if (i !== -1) state.items[i] = payload.record
    },
    removed: (state, { payload }: PayloadAction<number>) => {
      state.items = state.items.filter((r) => r.id !== payload)
    },
  },
})

export const attendance = {
  load: base.load,
  ...changes.actions,
  reducer: (state: ListState<Attendance> | undefined, action: { type: string }) =>
    changes.reducer(base.reducer(state, action as never), action),
}

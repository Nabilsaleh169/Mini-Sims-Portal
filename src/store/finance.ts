import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { getInvoices, type Invoice } from '../services/sims'
import { createListSlice, type ListState } from './createListSlice'

const base = createListSlice('finance', getInvoices)

const changes = createSlice({
  name: 'financeChanges',
  initialState: { items: [], status: 'idle' } as ListState<Invoice>,
  reducers: {
    paidSet: (state, { payload }: PayloadAction<{ id: number; paid: number }>) => {
      const invoice = state.items.find((i) => i.id === payload.id)
      if (invoice) invoice.paid = payload.paid
    },
  },
})

export const finance = {
  load: base.load,
  ...changes.actions,
  reducer: (state: ListState<Invoice> | undefined, action: { type: string }) =>
    changes.reducer(base.reducer(state, action as never), action),
}

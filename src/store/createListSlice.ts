import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

export interface ListState<T> {
  items: T[]
  status: 'idle' | 'loading' | 'done' | 'failed'
}

export function createListSlice<T>(name: string, getItems: () => Promise<T[]>) {
  const load = createAsyncThunk(`${name}/load`, getItems)
  const initialState: ListState<T> = { items: [], status: 'idle' }
  const slice = createSlice({
    name,
    initialState: initialState as ListState<T>,
    reducers: {},
    extraReducers: (builder) => {
      builder
        .addCase(load.pending, (state) => { state.status = 'loading' })
        .addCase(load.fulfilled, (state, action) => {
          state.status = 'done'
          state.items = action.payload as typeof state.items
        })
        .addCase(load.rejected, (state) => { state.status = 'failed' })
    },
  })
  return { reducer: slice.reducer, load }
}

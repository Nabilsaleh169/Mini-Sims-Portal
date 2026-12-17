import type { ListState } from '../store/createListSlice'

export default function Page({ title, data }: { title: string; data: ListState<unknown> }) {
  return (
    <section className="rounded-lg bg-white p-4 shadow">
      <h2 className="mb-2 text-xl font-semibold">{title}</h2>
      {data.status === 'failed' ? (
        <p role="alert" className="text-red-600">Could not load data. Is JSON Server running?</p>
      ) : data.status !== 'done' ? (
        <p>Loading...</p>
      ) : (
        <p>{data.items.length} record(s) loaded.</p>
      )}
    </section>
  )
}

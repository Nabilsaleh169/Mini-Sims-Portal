export default function Skeleton() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse space-y-3 rounded-lg bg-white p-4 shadow">
      <div className="h-6 w-1/3 rounded bg-slate-200" />
      <div className="h-4 w-full rounded bg-slate-200" />
      <div className="h-4 w-2/3 rounded bg-slate-200" />
    </div>
  )
}

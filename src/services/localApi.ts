import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import seed from '../../db.json'

// Stands in for JSON Server on the live site: same URLs, data kept in the browser.
const KEY = 'mini-sims-db'
type Db = Record<string, { id: number; [key: string]: unknown }[]>

let memory: Db | null = null

function load(): Db {
  if (memory) return memory
  try {
    const saved = localStorage.getItem(KEY)
    if (saved) return (memory = JSON.parse(saved))
  } catch {
    /* storage blocked: use memory only */
  }
  return (memory = structuredClone(seed) as Db)
}

function save(db: Db) {
  memory = db
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    /* storage blocked: data lasts until the page closes */
  }
}

function reply(config: InternalAxiosRequestConfig, status: number, data: unknown): Promise<AxiosResponse> {
  const response = { data, status, statusText: String(status), headers: {}, config }
  return status < 400 ? Promise.resolve(response) : Promise.reject({ isAxiosError: true, config, response })
}

export const localAdapter: AxiosAdapter = (config) => {
  const [, table, rawId] = (config.url ?? '').split('/')
  const db = load()
  const rows = db[table]
  if (!rows) return reply(config, 404, {})
  const id = rawId === undefined ? undefined : Number(rawId)
  const index = id === undefined ? -1 : rows.findIndex((r) => r.id === id)
  const body = typeof config.data === 'string' ? JSON.parse(config.data) : (config.data ?? {})
  const method = (config.method ?? 'get').toLowerCase()

  if (method === 'get') {
    if (id === undefined) return reply(config, 200, rows)
    return index === -1 ? reply(config, 404, {}) : reply(config, 200, rows[index])
  }
  if (method === 'post') {
    const row = { ...body, id: rows.reduce((max, r) => Math.max(max, r.id), 0) + 1 }
    save({ ...db, [table]: [...rows, row] })
    return reply(config, 201, row)
  }
  if (index === -1) return reply(config, 404, {})
  if (method === 'delete') {
    save({ ...db, [table]: rows.filter((r) => r.id !== id) })
    return reply(config, 200, {})
  }
  const row = method === 'put' ? { ...body, id } : { ...rows[index], ...body }
  save({ ...db, [table]: rows.map((r, i) => (i === index ? row : r)) })
  return reply(config, 200, row)
}

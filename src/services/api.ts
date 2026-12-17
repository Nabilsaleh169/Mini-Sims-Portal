import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { localAdapter } from './localApi'

// Live site (built version): data is kept in the browser. On your laptop: JSON Server.
export const api = axios.create({
  baseURL: 'http://localhost:3001',
  timeout: 5000,
  ...(import.meta.env.PROD ? { adapter: localAdapter } : {}),
})

type RetryConfig = InternalAxiosRequestConfig & { retries?: number }

// Retry failed reads up to 2 times. Saves are not retried, to avoid duplicates.
api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as RetryConfig | undefined
  const temporary = !error.response || error.response.status >= 500
  if (!config || config.method !== 'get' || !temporary) throw error

  config.retries = (config.retries ?? 0) + 1
  if (config.retries > 2) throw error

  await new Promise((resolve) => setTimeout(resolve, 500 * config.retries!))
  return api(config)
})

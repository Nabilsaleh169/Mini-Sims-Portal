import { createContext, useContext, useState, type ReactNode } from 'react'

// Demo login only: no password, so this is not real security.
export type User = { role: 'admin' } | { role: 'student'; studentId: number }

const AuthContext = createContext<{ user: User | null; setUser: (u: User | null) => void }>({
  user: null,
  setUser: () => {},
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, set] = useState<User | null>(() => {
    try {
      return JSON.parse(sessionStorage.getItem('user') ?? 'null')
    } catch {
      return null
    }
  })
  const setUser = (u: User | null) => {
    sessionStorage.setItem('user', JSON.stringify(u))
    set(u)
  }
  return <AuthContext.Provider value={{ user, setUser }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

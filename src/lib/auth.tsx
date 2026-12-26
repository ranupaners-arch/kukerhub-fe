import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createContext, useContext, useState, type ReactNode } from 'react'
import { api, isDemo, post, setDemo, tokenStore, type Me } from './api'

interface AuthCtx {
  me: Me | undefined
  loading: boolean
  demo: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name: string) => Promise<void>
  enterDemo: () => void
  logout: () => void
}
const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient()
  const [token, setToken] = useState(tokenStore.get())
  const [demo, setDemoState] = useState(isDemo())
  const { data: me, isLoading } = useQuery({
    queryKey: ['me', token, demo],
    queryFn: () => api<Me>('/kukerhub/me'),
    enabled: !!token || demo,
  })
  const accept = (t: string) => { setDemo(false); setDemoState(false); tokenStore.set(t); setToken(t) }
  const value: AuthCtx = {
    me,
    demo,
    loading: (!!token || demo) && isLoading,
    login: async (email, password) => accept((await post<{ token: string }>('/kukerhub/auth/login', { email, password })).token),
    register: async (email, password, name) => accept((await post<{ token: string }>('/auth/register', { email, password, name })).token),
    enterDemo: () => { setDemo(true); setDemoState(true) },
    logout: () => { setDemo(false); setDemoState(false); tokenStore.clear(); setToken(null); qc.clear() },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

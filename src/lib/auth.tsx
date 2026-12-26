import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createContext, useContext, useState, type ReactNode } from 'react'
import { api, post, tokenStore, type Me } from './api'

interface AuthCtx {
  me: Me | undefined
  loading: boolean
  login: (email: string, password: string) => Promise<{ mfa_token: string; mfa_setup_required?: boolean } | null>
  acceptToken: (token: string) => void
  register: (email: string, password: string, name: string) => Promise<void>
  logout: () => void
}
const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient()
  const [token, setToken] = useState(tokenStore.get())
  const { data: me, isLoading } = useQuery({
    queryKey: ['me', token],
    queryFn: () => api<Me>('/kukerhub/me'),
    enabled: !!token,
  })
  const accept = (t: string) => { tokenStore.set(t); setToken(t) }
  const value: AuthCtx = {
    me,
    loading: !!token && isLoading,
    login: async (email, password) => {
      const res = await post<{ token?: string; mfa_required?: boolean; mfa_setup_required?: boolean; mfa_token?: string }>('/kukerhub/auth/login', { email, password })
      if (res.mfa_required && res.mfa_token) return { mfa_token: res.mfa_token, mfa_setup_required: res.mfa_setup_required }
      accept(res.token!)
      return null
    },
    acceptToken: accept,
    register: async (email, password, name) => accept((await post<{ token: string }>('/auth/register', { email, password, name })).token),
    logout: () => { tokenStore.clear(); setToken(null); qc.clear() },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

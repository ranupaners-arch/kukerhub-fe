import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createContext, useContext, useState, type ReactNode } from 'react'
import { api, post, tokenStore, type Me } from './api'

export type AuthStep =
  | { mfa_token: string; mfa_setup_required?: boolean }
  | { verify_email: string }
  | { already_registered: string }
  | null

interface AuthCtx {
  me: Me | undefined
  loading: boolean
  login: (email: string, password: string) => Promise<AuthStep>
  acceptToken: (token: string) => void
  register: (email: string, password: string, name: string) => Promise<AuthStep>
  logout: () => void
}
const Ctx = createContext<AuthCtx | null>(null)

interface AuthResponse {
  token?: string
  mfa_required?: boolean
  mfa_setup_required?: boolean
  mfa_token?: string
  verification_required?: boolean
  email?: string
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient()
  const [token, setToken] = useState(tokenStore.get())
  const { data: me, isLoading } = useQuery({
    queryKey: ['me', token],
    queryFn: ({ signal }) => api<Me>('/kukerhub/me', { signal }),
    enabled: !!token,
  })
  const accept = (t: string) => { tokenStore.set(t); setToken(t) }
  const step = (res: AuthResponse, email: string): AuthStep => {
    if (res.verification_required) return { verify_email: res.email ?? email }
    if (res.mfa_required && res.mfa_token) return { mfa_token: res.mfa_token, mfa_setup_required: res.mfa_setup_required }
    accept(res.token!)
    return null
  }
  const value: AuthCtx = {
    me,
    loading: !!token && isLoading,
    // Akun KukerHub terpisah dari KukerKey: semua auth lewat /kukerhub/auth/*.
    login: async (email, password) =>
      step(await post<AuthResponse>('/kukerhub/auth/login', { email, password }), email),
    acceptToken: accept,
    register: async (email, password, name) => {
      const ref = new URLSearchParams(window.location.search).get('ref')
        || sessionStorage.getItem('kukerhub.ref') || undefined
      try {
        const result = step(await post<AuthResponse>('/kukerhub/auth/register', { email, password, name, referral_code: ref }), email)
        sessionStorage.removeItem('kukerhub.ref')
        return result
      } catch (err) {
        const code = (err as { code?: string })?.code
        if (code === 'email_registered_verified') return { already_registered: email }
        if (code === 'email_registered_unverified') return { verify_email: email }
        throw err
      }
    },
    logout: () => { tokenStore.clear(); setToken(null); qc.clear() },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

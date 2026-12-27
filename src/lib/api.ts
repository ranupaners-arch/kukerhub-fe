// Klien API pelanggan KukerHub (foundation: /api/kukerhub/*).
const TOKEN_KEY = 'kukerhub.token'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export class ApiError extends Error {
  status: number
  code?: string
  body?: unknown
  constructor(status: number, message: string, body?: { error?: { code?: string } }) {
    super(message)
    this.status = status
    this.code = body?.error?.code
    this.body = body
  }
}

export interface AuthPolicy { google_login: boolean; passkey_login: boolean; mfa_required: boolean; registration: boolean; notifications: boolean }
export interface Me { id: string; email: string; name: string; created_at?: string; mfa_enabled?: boolean; has_password?: boolean; google_linked?: boolean; passkeys?: number; policy?: AuthPolicy }
export type ServiceType = 'hosting' | 'nat-vps' | 'vps'
export interface Plan {
  id: string; type: ServiceType; name: string; price_rupiah: number; specs: string
  bandwidth_gb: number; storage_gb: number; cpu_cores: number; active: boolean
}
export interface CatalogType { id: ServiceType; label: string; description: string }
export interface Service {
  id: string; label: string; type: ServiceType; status: string
  start_date: string; due_date: string; plan: Plan | null; domains: string[]; sample?: boolean
  hostname?: string | null; ip_address?: string | null; ipv6_address?: string | null
  nat_host?: string | null; nat_ports?: number[]; ssh_port?: number | null
  username?: string | null; initial_password?: string | null; password_revealed?: boolean; os?: string | null
  dns_note?: string
  location?: string | null; panel_url?: string | null; nameservers?: string[]
}
export interface Domain { id: string; domain: string; status: string; expires_at: string | null; service_id: string }
export interface Invoice {
  id: string; service_id: string; amount_rupiah: number; status: string; due_date: string
  notes: string; created_at: string; paid_at: string | null; payment_link_url: string | null
}
export interface UsageService {
  service_id: string; label: string; plan: Plan | null; period: string
  bandwidth: { used_gb: number; quota_gb: number }
  storage: { used_gb: number; quota_gb: number }
  cpu_percent: number
  series: { period: string; bandwidth_gb: number }[]
  billing?: { base_rupiah: number; overage_gb: number; overage_rupiah: number; total_rupiah: number } | null
}
export interface Dashboard {
  customer: Me
  stats: { active_services: number; domains: number; unpaid_invoices: number; unpaid_amount_rupiah: number; open_tickets: number; next_due_date: string | null; balance_rupiah?: number }
  services: Service[]
  usage: { services: UsageService[] }
  invoices: Invoice[]
}
export interface Ticket {
  id: string; subject: string; status: string; created_at: string; updated_at: string
  messages: { author: string; body: string; created_at: string }[]
}
export interface OrderResult { service: Service; domain: Domain | null; invoice: Invoice }
export interface Wallet {
  balance_rupiah: number
  transactions: { id: string; amount_rupiah: number; kind: string; notes: string; created_at: string }[]
}
export interface Affiliate {
  code: string; link: string; clicks: number; signups: number; commission_rupiah: number
  pending_rupiah: number; paid_rupiah: number
  referrals: { id: string; customer: string; service: string; commission_rupiah: number; status: string; created_at: string }[]
}
export interface ServiceActionResult { ok: boolean; executed?: boolean; status?: string; message: string; initial_password?: string | null }
export interface QrisResult { configured: boolean; reused: boolean; environment: string; payment_link_url: string | null; amount_rupiah: number; message?: string }

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = tokenStore.get()
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
  })
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 401 && token && !path.startsWith('/auth/') && !path.startsWith('/kukerhub/auth/')) tokenStore.clear()
    throw new ApiError(res.status, body?.error?.message ?? res.statusText, body)
  }
  return body as T
}
export const post = <T>(path: string, data: unknown) => api<T>(path, { method: 'POST', body: JSON.stringify(data) })
export const put = <T>(path: string, data: unknown) => api<T>(path, { method: 'PUT', body: JSON.stringify(data) })
export const del = <T>(path: string, data?: unknown) => api<T>(path, { method: 'DELETE', body: data ? JSON.stringify(data) : undefined })

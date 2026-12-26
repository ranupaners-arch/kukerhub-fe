// Klien API pelanggan KukerHub (foundation: /api/kukerhub/*).
// Mode contoh (?demo=1): data preview lokal, tanpa server.
const TOKEN_KEY = 'kukerhub.token'
const DEMO_KEY = 'kukerhub.demo'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}
export const isDemo = () => sessionStorage.getItem(DEMO_KEY) === '1'
export const setDemo = (on: boolean) => (on ? sessionStorage.setItem(DEMO_KEY, '1') : sessionStorage.removeItem(DEMO_KEY))

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export interface Me { id: string; email: string; name: string }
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
  username?: string | null; initial_password?: string | null; os?: string | null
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
export interface ServiceActionResult { ok: boolean; message: string }
export interface QrisResult { configured: boolean; reused: boolean; environment: string; payment_link_url: string | null; amount_rupiah: number; message?: string }

// ---- data contoh untuk preview ----
const d = (n: number) => new Date(Date.now() + n * 86400e3).toISOString().slice(0, 10)
const per = (m: number) => { const x = new Date(); x.setMonth(x.getMonth() - m); return x.toISOString().slice(0, 7) }
export const DEMO_PLANS: Plan[] = [
  { id: 'hosting-hemat', type: 'hosting', name: 'Hosting Hemat', price_rupiah: 25000, specs: '1 CPU · 1 GB RAM · 10 GB SSD', bandwidth_gb: 100, storage_gb: 10, cpu_cores: 1, active: true },
  { id: 'hosting-tumbuh', type: 'hosting', name: 'Hosting Tumbuh', price_rupiah: 59000, specs: '2 CPU · 2 GB RAM · 25 GB SSD', bandwidth_gb: 300, storage_gb: 25, cpu_cores: 2, active: true },
  { id: 'hosting-bisnis', type: 'hosting', name: 'Hosting Bisnis', price_rupiah: 119000, specs: '4 CPU · 4 GB RAM · 60 GB SSD', bandwidth_gb: 1000, storage_gb: 60, cpu_cores: 4, active: true },
  { id: 'nat-kecil', type: 'nat-vps', name: 'NAT Kecil', price_rupiah: 15000, specs: '1 CPU · 512 MB RAM · 10 GB SSD · IP NAT', bandwidth_gb: 200, storage_gb: 10, cpu_cores: 1, active: true },
  { id: 'nat-sedang', type: 'nat-vps', name: 'NAT Sedang', price_rupiah: 29000, specs: '2 CPU · 1 GB RAM · 20 GB SSD · IP NAT', bandwidth_gb: 500, storage_gb: 20, cpu_cores: 2, active: true },
  { id: 'vps-1c2g', type: 'vps', name: 'VPS 1C/2G', price_rupiah: 75000, specs: '1 CPU · 2 GB RAM · 30 GB SSD · IP publik', bandwidth_gb: 1000, storage_gb: 30, cpu_cores: 1, active: true },
  { id: 'vps-2c4g', type: 'vps', name: 'VPS 2C/4G', price_rupiah: 145000, specs: '2 CPU · 4 GB RAM · 60 GB SSD · IP publik', bandwidth_gb: 2000, storage_gb: 60, cpu_cores: 2, active: true },
  { id: 'vps-4c8g', type: 'vps', name: 'VPS 4C/8G', price_rupiah: 275000, specs: '4 CPU · 8 GB RAM · 120 GB SSD · IP publik', bandwidth_gb: 4000, storage_gb: 120, cpu_cores: 4, active: true },
]
const demoState = {
  customer: { id: 'demo', email: 'contoh@email.id', name: 'Pelanggan Contoh' } as Me,
  services: [
    { id: 's1', label: 'Website utama', type: 'hosting', status: 'active', start_date: d(-64), due_date: d(12), plan: DEMO_PLANS[1], domains: ['contoh-bisnis.id'], hostname: 'contoh-bisnis.id', ip_address: '103.0.113.10', username: 'contohbi', initial_password: 'contoh-password-hosting', os: 'CloudLinux 9', location: 'Jakarta', panel_url: 'https://panel.contoh.id', nameservers: ['ns1.kukerhub.id', 'ns2.kukerhub.id'] },
    { id: 's2', label: 'Bot Telegram', type: 'nat-vps', status: 'active', start_date: d(-30), due_date: d(26), plan: DEMO_PLANS[3], domains: [], hostname: 'bot-telegram', nat_host: 'nat1.kukerhub.id', ip_address: '103.0.113.20', ipv6_address: '2001:db8::20', nat_ports: [20101, 20102, 20103, 20104, 20105], ssh_port: 20101, username: 'root', initial_password: 'contoh-password-vps', os: 'Debian 13', location: 'Jakarta' },
    { id: 's3', label: 'Server aplikasi', type: 'vps', status: 'active', start_date: d(-15), due_date: d(45), plan: DEMO_PLANS[6], domains: ['app.contoh.id'], hostname: 'app.contoh.id', ip_address: '103.0.113.30', ipv6_address: '2001:db8::30', ssh_port: 22, username: 'root', initial_password: 'contoh-password-vps', os: 'Ubuntu 24.04', location: 'Jakarta' },
  ] as Service[],
  domains: [{ id: 'd1', domain: 'contoh-bisnis.id', status: 'active', expires_at: d(210), service_id: 's1' }] as Domain[],
  invoices: [
    { id: 'i1', service_id: 's1', amount_rupiah: 59000, status: 'unpaid', due_date: d(12), notes: 'Hosting Tumbuh · 1 bulan · contoh-bisnis.id', created_at: d(-3), paid_at: null, payment_link_url: null },
    { id: 'i2', service_id: 's1', amount_rupiah: 59000, status: 'paid', due_date: d(-18), notes: 'Hosting Tumbuh · 1 bulan', created_at: d(-33), paid_at: d(-20), payment_link_url: null },
    { id: 'i3', service_id: 's2', amount_rupiah: 15000, status: 'paid', due_date: d(-4), notes: 'NAT Kecil · 1 bulan', created_at: d(-30), paid_at: d(-30), payment_link_url: null },
  ] as Invoice[],
  tickets: [{
    id: 't1', subject: 'Cara arahkan domain ke hosting', status: 'answered', created_at: d(-6), updated_at: d(-5),
    messages: [
      { author: 'customer', body: 'Domain saya sudah aktif, langkah berikutnya apa?', created_at: d(-6) },
      { author: 'admin', body: 'Arahkan record A ke IP layanan, lalu kabari kami untuk cek SSL.', created_at: d(-5) },
    ],
  }] as Ticket[],
}
const demoUsage = (): UsageService[] => [
  { service_id: 's1', label: 'Website utama', plan: DEMO_PLANS[1], period: per(0), bandwidth: { used_gb: 132, quota_gb: 300 }, storage: { used_gb: 14, quota_gb: 25 }, cpu_percent: 47, series: [[5, 96], [4, 118], [3, 141], [2, 167], [1, 189], [0, 132]].map(([m, bw]) => ({ period: per(m), bandwidth_gb: bw })) },
  { service_id: 's2', label: 'Bot Telegram', plan: DEMO_PLANS[3], period: per(0), bandwidth: { used_gb: 41, quota_gb: 200 }, storage: { used_gb: 4, quota_gb: 10 }, cpu_percent: 23, series: [{ period: per(0), bandwidth_gb: 41 }] },
]

function demoApi<T>(path: string, init: RequestInit): T {
  const body = init.body ? JSON.parse(String(init.body)) : {}
  const unpaid = demoState.invoices.filter((i) => i.status !== 'paid')
  if (path === '/kukerhub/me') return demoState.customer as T
  if (path === '/kukerhub/catalog') return { types: [
    { id: 'hosting', label: 'Hosting', description: 'Untuk website dan aplikasi web, tinggal pakai domain sendiri.' },
    { id: 'nat-vps', label: 'VPS NAT', description: 'VPS hemat dengan IP bersama dan port terbatas.' },
    { id: 'vps', label: 'VPS Reguler', description: 'VPS dengan IP publik sendiri, akses penuh.' },
  ], plans: DEMO_PLANS } as T
  if (path === '/kukerhub/dashboard') return {
    customer: demoState.customer,
    stats: { active_services: demoState.services.filter((s) => s.status === 'active').length, domains: demoState.domains.length, unpaid_invoices: unpaid.length, unpaid_amount_rupiah: unpaid.reduce((a, i) => a + i.amount_rupiah, 0), open_tickets: demoState.tickets.filter((t) => t.status !== 'closed').length, next_due_date: demoState.services.map((s) => s.due_date).sort()[0], balance_rupiah: 150000 },
    services: demoState.services, usage: { services: demoUsage() }, invoices: demoState.invoices.slice(0, 5),
  } as T
  if (path === '/kukerhub/services') return { items: demoState.services } as T
  if (path === '/kukerhub/domains') return { items: demoState.domains } as T
  if (path === '/kukerhub/usage') return { services: demoUsage() } as T
  if (path === '/kukerhub/invoices') return { items: demoState.invoices } as T
  if (path === '/kukerhub/tickets' && init.method === 'POST') {
    const t: Ticket = { id: 't' + Date.now(), subject: body.subject, status: 'open', created_at: d(0), updated_at: d(0), messages: body.body ? [{ author: 'customer', body: body.body, created_at: d(0) }] : [] }
    demoState.tickets.unshift(t); return t as T
  }
  if (path === '/kukerhub/tickets') return { items: demoState.tickets } as T
  const reply = path.match(/^\/kukerhub\/tickets\/([^/]+)\/messages$/)
  if (reply) { const t = demoState.tickets.find((x) => x.id === reply[1]); t?.messages.push({ author: 'customer', body: body.body, created_at: d(0) }); if (t) t.status = 'open'; return t as T }
  if (path === '/kukerhub/orders') {
    const plan = DEMO_PLANS.find((p) => p.id === body.plan_id)!
    const months = [1, 3, 6, 12].includes(body.months) ? body.months : 1
    const service: Service = { id: 's' + Date.now(), label: body.label || body.domain || plan.name, type: body.type, status: 'pending', start_date: d(0), due_date: d(30 * months), plan, domains: body.domain ? [body.domain] : [] }
    const invoice: Invoice = { id: 'i' + Date.now(), service_id: service.id, amount_rupiah: plan.price_rupiah * months, status: 'unpaid', due_date: d(3), notes: `${plan.name} · ${months} bulan${body.domain ? ' · ' + body.domain : ''}`, created_at: d(0), paid_at: null, payment_link_url: null }
    demoState.services.unshift(service); demoState.invoices.unshift(invoice)
    if (body.domain) demoState.domains.unshift({ id: 'd' + Date.now(), domain: body.domain, status: 'pending', expires_at: null, service_id: service.id })
    return { service, domain: null, invoice } as T
  }
  const qris = path.match(/^\/kukerhub\/invoices\/([^/]+)\/qris$/)
  if (qris) { const inv = demoState.invoices.find((i) => i.id === qris[1]); return { configured: false, reused: false, environment: 'sandbox', payment_link_url: null, amount_rupiah: inv?.amount_rupiah ?? 0, message: 'Contoh data: QRIS asli muncul setelah login dan server pembayaran terkonfigurasi.' } as T }
  if (path === '/kukerhub/wallet') return {
    balance_rupiah: 150000,
    transactions: [
      { id: 'w1', amount_rupiah: 200000, kind: 'topup', notes: 'Top up saldo QRIS', created_at: d(-20) },
      { id: 'w2', amount_rupiah: -59000, kind: 'invoice', notes: 'Hosting Tumbuh · 1 bulan', created_at: d(-18) },
      { id: 'w3', amount_rupiah: 9000, kind: 'affiliate', notes: 'Komisi afiliasi', created_at: d(-7) },
    ],
  } as T
  if (path === '/kukerhub/wallet/topup') return { configured: false, reused: false, environment: 'sandbox', payment_link_url: null, amount_rupiah: Number(body.amount_rupiah) || 0, message: 'Contoh data: QRIS top up asli muncul setelah login dan server pembayaran terkonfigurasi.' } as T
  if (path === '/kukerhub/affiliate') return {
    code: 'CONTOH10', link: 'https://hub.kukerjain.dev/?ref=CONTOH10', clicks: 128, signups: 9,
    commission_rupiah: 45000, pending_rupiah: 9000, paid_rupiah: 36000,
    referrals: [
      { id: 'r1', customer: 'pelanggan@contoh.id', service: 'VPS 1C/2G', commission_rupiah: 9000, status: 'pending', created_at: d(-7) },
      { id: 'r2', customer: 'toko@contoh.id', service: 'Hosting Tumbuh', commission_rupiah: 12000, status: 'paid', created_at: d(-40) },
    ],
  } as T
  const action = path.match(/^\/kukerhub\/services\/([^/]+)\/actions$/)
  if (action) return { ok: true, message: `Contoh data: aksi ${body.action} diterima dan masuk antrean.` } as T
  throw new ApiError(404, 'Route contoh tidak ditemukan: ' + path)
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (isDemo()) return demoApi<T>(path, init)
  const token = tokenStore.get()
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
  })
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 401) tokenStore.clear()
    throw new ApiError(res.status, body?.error?.message ?? res.statusText)
  }
  return body as T
}
export const post = <T>(path: string, data: unknown) => api<T>(path, { method: 'POST', body: JSON.stringify(data) })

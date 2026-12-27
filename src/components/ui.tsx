import { Badge, Banner, LayerCard, Meter, Text } from '@cloudflare/kumo'
import type { ReactNode } from 'react'
import { bulanSingkat, pct } from '../lib/format'

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2 font-semibold tracking-tight text-kumo-strong">
      <svg viewBox="0 0 120 120" className="size-7 shrink-0" aria-hidden>
        <rect x="8" y="8" width="104" height="104" rx="28" fill="#0f766e" />
        <path d="M42 30v60M42 62l30-32M46 66l28 24" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {!compact && <span className="truncate">Kuker<span className="text-kumo-brand">Hub</span></span>}
    </span>
  )
}

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-1">
        <Text variant="heading" size="lg" as="h1">{title}</Text>
        {description && <Text variant="secondary">{description}</Text>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Panel({ title, actions, children, flush }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; flush?: boolean }) {
  return (
    <LayerCard>
      {(title || actions) && (
        <LayerCard.Secondary className="flex min-h-10 items-center justify-between gap-2">
          <span className="font-medium">{title}</span>
          {actions}
        </LayerCard.Secondary>
      )}
      <LayerCard.Primary className={flush ? 'overflow-x-auto p-0' : undefined}>{children}</LayerCard.Primary>
    </LayerCard>
  )
}

export function StatCard({ label, value, hint, icon }: { label: string; value: ReactNode; hint?: ReactNode; icon?: ReactNode }) {
  return (
    <LayerCard>
      <LayerCard.Primary className="space-y-2">
        <div className="flex items-center justify-between text-kumo-subtle">
          <Text variant="secondary" size="sm">{label}</Text>
          {icon}
        </div>
        <p className="font-mono text-2xl font-semibold text-kumo-strong">{value}</p>
        {hint && <Text variant="secondary" size="xs">{hint}</Text>}
      </LayerCard.Primary>
    </LayerCard>
  )
}

export function ErrorBanner({ error }: { error: unknown }) {
  if (!error) return null
  return <Banner variant="error">{error instanceof Error ? error.message : String(error)}</Banner>
}

const STATUS: Record<string, { label: string; variant: 'success' | 'warning' | 'error' | 'neutral' }> = {
  active: { label: 'Aktif', variant: 'success' },
  paid: { label: 'Lunas', variant: 'success' },
  answered: { label: 'Dibalas', variant: 'success' },
  unpaid: { label: 'Belum bayar', variant: 'warning' },
  pending: { label: 'Menunggu bayar', variant: 'warning' },
  open: { label: 'Terbuka', variant: 'warning' },
  suspended: { label: 'Ditangguhkan', variant: 'error' },
  stopped: { label: 'Berhenti', variant: 'neutral' },
  expired: { label: 'Kedaluwarsa', variant: 'error' },
  closed: { label: 'Selesai', variant: 'neutral' },
  terminated: { label: 'Dihentikan', variant: 'neutral' },
  provisioning_failed: { label: 'Provisioning gagal', variant: 'error' },
}
export function StatusBadge({ status }: { status: string }) {
  const s = STATUS[status] ?? { label: status, variant: 'neutral' as const }
  return (
    <span className="inline-flex items-center gap-1.5">
      {status === 'active' && <span className="size-2 shrink-0 rounded-full bg-green-500 ring-4 ring-green-500/15" aria-hidden />}
      <Badge variant={s.variant} appearance="dot">{s.label}</Badge>
    </span>
  )
}

export function QuotaMeter({ label, used, quota, unit }: { label: string; used: number; quota: number; unit: string }) {
  return (
    <Meter
      label={label}
      value={used}
      max={Math.max(quota, 1)}
      customValue={`${used} / ${quota} ${unit} · ${pct(used, quota)}%`}
      showValue
    />
  )
}

/** Grafik batang bandwidth per bulan, SVG ringan tanpa library chart. */
export function UsageChart({ series }: { series: { period: string; bandwidth_gb: number }[] }) {
  if (!series.length) return <Text variant="secondary">Belum ada data pemakaian.</Text>
  const max = Math.max(...series.map((p) => p.bandwidth_gb), 1)
  const w = 560, h = 190, pad = 28, bw = (w - pad * 2) / series.length
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block h-auto w-full" role="img" aria-label="Grafik bandwidth per bulan (GB)">
      {series.map((p, i) => {
        const bh = Math.max(4, (p.bandwidth_gb / max) * (h - 56))
        const x = pad + i * bw + bw * 0.18, y = h - 30 - bh
        const label = bulanSingkat(p.period)
        return (
          <g key={p.period}>
            <rect x={x} y={y} width={bw * 0.64} height={bh} rx="5" fill="#0f766e">
              <title>{p.period}: {p.bandwidth_gb} GB</title>
            </rect>
            <text x={x + bw * 0.32} y={y - 6} textAnchor="middle" fontSize="12" fill="currentColor">{p.bandwidth_gb}</text>
            <text x={x + bw * 0.32} y={h - 10} textAnchor="middle" fontSize="12" fill="#64748b">{label}</text>
          </g>
        )
      })}
    </svg>
  )
}

/** Page-shaped loading placeholder instead of a full-screen spinner. */
export function PageSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-kumo-tint" />
      <div className="h-4 w-80 max-w-full animate-pulse rounded bg-kumo-tint" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-xl bg-kumo-tint" />)}
      </div>
      <div className="h-64 animate-pulse rounded-xl bg-kumo-tint" />
    </div>
  )
}

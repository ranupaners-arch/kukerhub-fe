import { Button, Loader, Text } from '@cloudflare/kumo'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { ErrorBanner, PageHeader, Panel, StatCard, StatusBadge } from '../components/ui'
import { api, type Affiliate as AffiliateData } from '../lib/api'
import { rp, tgl } from '../lib/format'

export default function Affiliate() {
  const [copied, setCopied] = useState(false)
  const { data, error, isLoading } = useQuery({ queryKey: ['kukerhub-affiliate'], queryFn: () => api<AffiliateData>('/kukerhub/affiliate') })
  if (isLoading) return <div className="grid min-h-[40vh] place-items-center"><Loader size="lg" /></div>
  if (error || !data) return <ErrorBanner error={error ?? new Error('Data tidak tersedia')} />
  const copy = async () => { await navigator.clipboard.writeText(data.link).catch(() => {}); setCopied(true) }
  return (
    <>
      <PageHeader title="Afiliasi" description="Bagikan link, dapat komisi dari pesanan pelanggan baru." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Klik link" value={data.clicks} />
        <StatCard label="Pendaftaran" value={data.signups} />
        <StatCard label="Komisi menunggu" value={rp(data.pending_rupiah)} />
        <StatCard label="Komisi dibayar" value={rp(data.paid_rupiah)} hint={`Total ${rp(data.commission_rupiah)}`} />
      </div>
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        <Panel title="Link afiliasi">
          <p className="text-sm text-kumo-subtle">Kode kamu</p>
          <p className="font-mono text-xl font-semibold text-kumo-strong">{data.code}</p>
          <p className="mt-4 font-mono text-[13px] break-all">{data.link}</p>
          <Button className="mt-4" variant="primary" onClick={copy}>{copied ? 'Tersalin' : 'Salin link'}</Button>
          <Text variant="secondary" size="sm">Komisi masuk saldo setelah pesanan pelanggan baru lunas.</Text>
        </Panel>
        <Panel title="Referral terbaru">
          {data.referrals.length ? (
            <ul className="divide-y divide-kumo-hairline">
              {data.referrals.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                  <span className="min-w-0 flex-1 basis-44">
                    <span className="block font-medium break-all text-kumo-strong">{r.customer}</span>
                    <span className="block text-xs text-kumo-subtle">{r.service} · {tgl(r.created_at.slice(0, 10))}</span>
                  </span>
                  <span className="font-semibold whitespace-nowrap">{rp(r.commission_rupiah)}</span>
                  <StatusBadge status={r.status === 'paid' ? 'paid' : 'pending'} />
                </li>
              ))}
            </ul>
          ) : <Text variant="secondary">Belum ada referral.</Text>}
        </Panel>
      </div>
    </>
  )
}

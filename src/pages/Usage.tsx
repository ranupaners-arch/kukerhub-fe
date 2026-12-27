import { Loader, Text } from '@cloudflare/kumo'
import { useQuery } from '@tanstack/react-query'
import { ErrorBanner, PageHeader, Panel, QuotaMeter, UsageChart } from '../components/ui'
import { api, type UsageService } from '../lib/api'
import { rp } from '../lib/format'

export default function Usage() {
  const { data, error, isLoading } = useQuery({ queryKey: ['kukerhub-usage'], queryFn: () => api<{ services: UsageService[] }>('/kukerhub/usage') })
  if (isLoading) return <div className="grid min-h-[40vh] place-items-center"><Loader size="lg" /></div>
  if (error || !data) return <ErrorBanner error={error ?? new Error('Data tidak tersedia')} />
  return (
    <>
      <PageHeader title="Kuota & Pemakaian" description="Bandwidth, storage, dan CPU per layanan." />
      {data.services.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {data.services.map((u) => (
            <Panel key={u.service_id} title={<span className="flex items-center gap-2"><span className="size-2 rounded-full bg-green-500 ring-4 ring-green-500/15" aria-hidden />{u.label}</span>}
              actions={<span className="text-xs text-kumo-subtle">{u.period}</span>}>
              <div className="space-y-4">
                <QuotaMeter label="Bandwidth" used={u.bandwidth.used_gb} quota={u.bandwidth.quota_gb} unit="GB" />
                <QuotaMeter label="Storage" used={u.storage.used_gb} quota={u.storage.quota_gb} unit="GB" />
                <QuotaMeter label="CPU rata-rata" used={u.cpu_percent} quota={100} unit="%" />
                {u.billing && <Text variant="secondary" size="sm">Estimasi tagihan periode ini {rp(u.billing.total_rupiah)}{u.billing.overage_rupiah ? ` (termasuk kelebihan bandwidth ${rp(u.billing.overage_rupiah)})` : ''}</Text>}
                <div>
                  <Text variant="secondary" size="sm">Bandwidth per bulan (GB)</Text>
                  <UsageChart series={u.series} />
                </div>
              </div>
            </Panel>
          ))}
        </div>
      ) : <Panel><Text variant="secondary">Belum ada data pemakaian.</Text></Panel>}
    </>
  )
}

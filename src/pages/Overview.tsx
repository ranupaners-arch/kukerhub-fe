import { Button, Loader, Text } from '@cloudflare/kumo'
import { CreditCardIcon, GlobeIcon, HardDrivesIcon, LifebuoyIcon, WalletIcon } from '@phosphor-icons/react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ErrorBanner, PageHeader, Panel, QuotaMeter, StatCard, UsageChart } from '../components/ui'
import { api, type Dashboard } from '../lib/api'
import { rp, tgl } from '../lib/format'
import { InvoiceTable, ServiceCard } from './shared'

export default function Overview() {
  const { data, error, isLoading } = useQuery({ queryKey: ['kukerhub-dashboard'], queryFn: () => api<Dashboard>('/kukerhub/dashboard') })
  if (isLoading) return <div className="grid min-h-[40vh] place-items-center"><Loader size="lg" /></div>
  if (error || !data) return <ErrorBanner error={error ?? new Error('Data tidak tersedia')} />
  const main = data.usage.services[0]
  return (
    <>
      <PageHeader
        title={`Halo, ${data.customer.name || 'Pelanggan'}`}
        description="Layanan, tagihan, dan pemakaian sekilas."
        actions={<Link to="/order"><Button variant="primary">Pesan layanan</Button></Link>}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Layanan aktif" value={data.stats.active_services} hint={`${data.stats.domains} domain`} icon={<HardDrivesIcon />} />
        <StatCard label="Tagihan belum bayar" value={rp(data.stats.unpaid_amount_rupiah)} hint={`${data.stats.unpaid_invoices} tagihan`} icon={<CreditCardIcon />} />
        <StatCard label="Jatuh tempo terdekat" value={<span className="text-lg">{tgl(data.stats.next_due_date)}</span>} hint="Perpanjang sebelum tanggal ini" icon={<GlobeIcon />} />
        <StatCard label="Saldo" value={rp(data.stats.balance_rupiah ?? 0)} hint={<Link className="text-kumo-link underline" to="/saldo">Top up saldo</Link>} icon={<WalletIcon />} />
        <StatCard label="Tiket terbuka" value={data.stats.open_tickets} hint={<Link className="text-kumo-link underline" to="/support">Lihat tiket</Link>} icon={<LifebuoyIcon />} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Bandwidth per bulan (GB)">
          {main ? <>
            <UsageChart series={main.series} />
            <div className="mt-2"><QuotaMeter label={`Bandwidth bulan ini · ${main.label}`} used={main.bandwidth.used_gb} quota={main.bandwidth.quota_gb} unit="GB" /></div>
          </> : <Text variant="secondary">Belum ada data pemakaian.</Text>}
        </Panel>
        <Panel title="Tagihan terbaru" actions={<Link className="text-sm text-kumo-link underline" to="/billing">Semua tagihan</Link>}>
          <InvoiceTable invoices={data.invoices.slice(0, 3)} />
        </Panel>
      </div>
      <h2 className="mt-8 mb-3 font-semibold text-kumo-strong">Layanan saya</h2>
      {data.services.length
        ? <div className="grid gap-4 md:grid-cols-2">{data.services.map((s) => <ServiceCard key={s.id} s={s} />)}</div>
        : <Panel><Text variant="secondary">Belum ada layanan. <Link className="text-kumo-link underline" to="/order">Pesan layanan pertama</Link></Text></Panel>}
    </>
  )
}

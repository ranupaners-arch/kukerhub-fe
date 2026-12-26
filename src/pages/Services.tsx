import { Button, Loader, Text } from '@cloudflare/kumo'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ErrorBanner, PageHeader, Panel, StatusBadge } from '../components/ui'
import { api, type Domain, type Service } from '../lib/api'
import { tgl } from '../lib/format'
import { ServiceCard } from './shared'

const Loading = () => <div className="grid min-h-[40vh] place-items-center"><Loader size="lg" /></div>

export function Services() {
  const { data, error, isLoading } = useQuery({ queryKey: ['kukerhub-services'], queryFn: () => api<{ items: Service[] }>('/kukerhub/services') })
  if (isLoading) return <Loading />
  if (error || !data) return <ErrorBanner error={error ?? new Error('Data tidak tersedia')} />
  return (
    <>
      <PageHeader title="Layanan Saya" description="Hosting dan VPS yang kamu pesan."
        actions={<Link to="/order"><Button variant="primary">Pesan layanan</Button></Link>} />
      {data.items.length
        ? <div className="grid gap-4 md:grid-cols-2">{data.items.map((s) => <ServiceCard key={s.id} s={s} />)}</div>
        : <Panel><Text variant="secondary">Belum ada layanan. <Link className="text-kumo-link underline" to="/order">Pesan layanan pertama</Link></Text></Panel>}
    </>
  )
}

export function Domains() {
  const { data, error, isLoading } = useQuery({ queryKey: ['kukerhub-domains'], queryFn: () => api<{ items: Domain[] }>('/kukerhub/domains') })
  if (isLoading) return <Loading />
  if (error || !data) return <ErrorBanner error={error ?? new Error('Data tidak tersedia')} />
  return (
    <>
      <PageHeader title="Domain" description="Domain, masa aktif, dan layanan yang terhubung. Nameserver dan DNS ada di detail layanan." />
      <Panel>
        {data.items.length ? (
          <ul className="divide-y divide-kumo-hairline">
            {data.items.map((x) => (
              <li key={x.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                <span className="min-w-0 flex-1 basis-48 font-medium break-all text-kumo-strong">
                  <span className="mr-2 inline-block size-2 rounded-full bg-green-500 ring-4 ring-green-500/15" aria-hidden />{x.domain}
                </span>
                <StatusBadge status={x.status} />
                <span className="text-sm whitespace-nowrap text-kumo-subtle">Sampai {tgl(x.expires_at)}</span>
                <Link className="text-sm text-kumo-link underline" to={`/services/${x.service_id}`}>Kelola layanan</Link>
              </li>
            ))}
          </ul>
        ) : <Text variant="secondary">Belum ada domain. Domain ditambahkan saat <Link className="text-kumo-link underline" to="/order">pesan layanan</Link>.</Text>}
      </Panel>
    </>
  )
}

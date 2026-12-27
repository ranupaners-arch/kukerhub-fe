import { Loader } from '@cloudflare/kumo'
import { useQuery } from '@tanstack/react-query'
import { ErrorBanner, PageHeader, Panel } from '../components/ui'
import { api, type Invoice } from '../lib/api'
import { InvoiceTable } from './shared'

export default function Billing() {
  const { data, error, isLoading } = useQuery({ queryKey: ['kukerhub-invoices'], queryFn: () => api<{ items: Invoice[] }>('/kukerhub/invoices') })
  if (isLoading) return <div className="grid min-h-[40vh] place-items-center"><Loader size="lg" /></div>
  if (error || !data) return <ErrorBanner error={error ?? new Error('Data tidak tersedia')} />
  return (
    <>
      <PageHeader title="Tagihan" description="Bayar perpanjangan dan pesanan baru lewat QRIS." />
      <Panel title="Semua tagihan">
        <InvoiceTable invoices={data.items} />
        <p className="mt-4 text-sm text-kumo-subtle">Pembayaran lewat QRIS atau saldo KukerHub. Bila QRIS berlabel sandbox, itu pembayaran uji coba, bukan uang asli. Status berubah otomatis setelah pembayaran terkonfirmasi.</p>
      </Panel>
    </>
  )
}

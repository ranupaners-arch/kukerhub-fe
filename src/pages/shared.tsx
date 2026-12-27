import { Button, Text } from '@cloudflare/kumo'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Panel, StatusBadge } from '../components/ui'
import { post, type Invoice, type QrisResult, type Service } from '../lib/api'
import { rp, tgl } from '../lib/format'

export const TYPE_LABEL: Record<string, string> = { hosting: 'Hosting', 'nat-vps': 'VPS NAT', vps: 'VPS Reguler' }

export function ServiceCard({ s }: { s: Service }) {
  return (
    <Panel>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-kumo-strong">{s.label}</span>
          <StatusBadge status={s.status} />
          <span className="ml-auto text-sm text-kumo-subtle">{TYPE_LABEL[s.type] ?? s.type}</span>
        </div>
        <Text variant="secondary" size="sm">{s.plan ? `${s.plan.name} · ${s.plan.specs}` : '—'}</Text>
        {s.domains.length > 0 && <p className="flex flex-wrap gap-1.5">{s.domains.map((x) => <span key={x} className="rounded-full bg-kumo-tint px-2.5 py-0.5 text-xs font-medium">{x}</span>)}</p>}
        <Text variant="secondary" size="sm">Mulai {tgl(s.start_date)} · Jatuh tempo <b className="text-kumo-strong">{tgl(s.due_date)}</b></Text>
        {(s.ip_address || s.nat_host) && <Text variant="secondary" size="sm">{s.type === 'nat-vps' ? `NAT ${s.nat_host ?? s.ip_address}${s.ssh_port ? `:${s.ssh_port}` : ''}` : `IP ${s.ip_address}`}{s.os ? ` · ${s.os}` : ''}</Text>}
        {s.status === 'pending' && <Text variant="secondary" size="sm">Aktif setelah tagihan lunas. <Link className="text-kumo-link underline" to="/billing">Bayar tagihan</Link></Text>}
        <div><Link to={`/services/${s.id}`}><Button size="sm" variant="secondary">Kelola layanan</Button></Link></div>
      </div>
    </Panel>
  )
}

export function QrisButton({ invoice }: { invoice: Invoice }) {
  const qc = useQueryClient()
  const [note, setNote] = useState('')
  const pay = useMutation({
    mutationFn: () => post<QrisResult>(`/kukerhub/invoices/${invoice.id}/qris`, {}),
    onSuccess: (r) => {
      if (r.environment === 'sandbox') setNote('Mode sandbox: pembayaran uji coba, bukan uang asli.')
      if (r.payment_link_url) window.location.href = r.payment_link_url
      else setNote(r.message || 'QRIS belum tersedia.')
      qc.invalidateQueries({ queryKey: ['kukerhub-invoices'] })
      qc.invalidateQueries({ queryKey: ['kukerhub-wallet'] })
    },
    onError: (e) => setNote(e instanceof Error ? e.message : 'Gagal membuat QRIS.'),
  })
  const payBalance = useMutation({
    mutationFn: () => post<{ ok: boolean }>(`/kukerhub/invoices/${invoice.id}/pay-balance`, {}),
    onSuccess: () => { setNote('Tagihan lunas dari saldo.'); qc.invalidateQueries({ queryKey: ['kukerhub-invoices'] }); qc.invalidateQueries({ queryKey: ['kukerhub-wallet'] }); qc.invalidateQueries({ queryKey: ['kukerhub-services'] }); qc.invalidateQueries({ queryKey: ['kukerhub-dashboard'] }) },
    onError: (e) => setNote(e instanceof Error ? e.message : 'Gagal membayar dari saldo.'),
  })
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <span className="inline-flex flex-wrap gap-1">
        <Button variant="primary" size="sm" loading={pay.isPending} onClick={() => pay.mutate()}>Bayar QRIS</Button>
        <Button variant="secondary" size="sm" loading={payBalance.isPending} onClick={() => { if (window.confirm('Bayar tagihan ini dari saldo KukerHub?')) payBalance.mutate() }}>Bayar dari saldo</Button>
      </span>
      {note && <span className="max-w-56 text-xs text-kumo-subtle">{note}</span>}
    </span>
  )
}

export function InvoiceTable({ invoices }: { invoices: Invoice[] }) {
  if (!invoices.length) return <Text variant="secondary">Belum ada tagihan.</Text>
  return (
    <ul className="divide-y divide-kumo-hairline">
      {invoices.map((i) => (
        <li key={i.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
          <span className="min-w-0 flex-1 basis-44">
            <span className="block font-medium break-words text-kumo-strong">{i.notes || 'Tagihan KukerHub'}</span>
            <span className="block text-xs text-kumo-subtle">{tgl(i.created_at.slice(0, 10))} · Jatuh tempo {tgl(i.due_date)}</span>
          </span>
          <span className="font-semibold whitespace-nowrap">{rp(i.amount_rupiah)}</span>
          <StatusBadge status={i.status} />
          {i.status === 'paid'
            ? <span className="text-xs whitespace-nowrap text-kumo-subtle">Dibayar {tgl(i.paid_at?.slice(0, 10))}</span>
            : i.status === 'cancelled'
              ? <span className="text-xs whitespace-nowrap text-kumo-subtle">Dibatalkan</span>
              : <QrisButton invoice={i} />}
        </li>
      ))}
    </ul>
  )
}

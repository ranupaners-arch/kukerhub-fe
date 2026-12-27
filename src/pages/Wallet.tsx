import { Button, Input, Loader, Text } from '@cloudflare/kumo'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { ErrorBanner, PageHeader, Panel, StatCard } from '../components/ui'
import { api, post, type QrisResult, type Wallet as WalletData } from '../lib/api'
import { rp, tgl } from '../lib/format'

export default function Wallet() {
  const qc = useQueryClient()
  const [amount, setAmount] = useState('50000')
  const [note, setNote] = useState('')
  const { data, error, isLoading } = useQuery({ queryKey: ['kukerhub-wallet'], queryFn: () => api<WalletData>('/kukerhub/wallet') })
  const topup = useMutation({
    mutationFn: () => post<QrisResult>('/kukerhub/wallet/topup', { amount_rupiah: Number(amount) }),
    onSuccess: (r) => {
      if (r.environment === 'sandbox') setNote('Mode sandbox: top-up uji coba, bukan uang asli.')
      if (r.payment_link_url) window.location.href = r.payment_link_url
      else setNote(r.message || 'QRIS belum tersedia.')
      qc.invalidateQueries({ queryKey: ['kukerhub-wallet'] })
    },
    onError: (e) => setNote(e instanceof Error ? e.message : 'Top up gagal.'),
  })
  if (isLoading) return <div className="grid min-h-[40vh] place-items-center"><Loader size="lg" /></div>
  if (error || !data) return <ErrorBanner error={error ?? new Error('Data tidak tersedia')} />
  const submit = (e: FormEvent) => { e.preventDefault(); topup.mutate() }
  return (
    <>
      <PageHeader title="Saldo" description="Top up sekali, bayar perpanjangan tanpa QRIS berulang." />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <StatCard label="Saldo tersedia" value={rp(data.balance_rupiah)} hint="Dipakai untuk tagihan dan perpanjangan" />
          <form onSubmit={submit}>
            <Panel title="Top up saldo">
              <div className="space-y-4">
                <Input label="Nominal (Rp)" type="number" min={10000} step={1000} required value={amount} onChange={(e) => setAmount(e.target.value)} />
                <div className="flex flex-wrap gap-2">
                  {[25000, 50000, 100000, 250000].map((n) => (
                    <Button key={n} type="button" size="sm" variant={Number(amount) === n ? 'primary' : 'secondary'} onClick={() => setAmount(String(n))}>{rp(n)}</Button>
                  ))}
                </div>
                <Button type="submit" variant="primary" className="w-full" loading={topup.isPending}>Top up lewat QRIS</Button>
                {note && <Text variant="secondary" size="sm">{note}</Text>}
              </div>
            </Panel>
          </form>
        </div>
        <Panel title="Riwayat saldo">
          {data.transactions.length ? (
            <ul className="divide-y divide-kumo-hairline">
              {data.transactions.map((t) => (
                <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                  <span className="min-w-0 flex-1 basis-44">
                    <span className="block font-medium break-words text-kumo-strong">{t.notes}</span>
                    <span className="block text-xs text-kumo-subtle">{tgl(t.created_at.slice(0, 10))}</span>
                  </span>
                  <span className={`font-semibold whitespace-nowrap ${t.amount_rupiah >= 0 ? 'text-green-600' : ''}`}>
                    {t.amount_rupiah >= 0 ? '+' : '−'}{rp(Math.abs(t.amount_rupiah))}
                  </span>
                </li>
              ))}
            </ul>
          ) : <Text variant="secondary">Belum ada transaksi saldo.</Text>}
        </Panel>
      </div>
    </>
  )
}

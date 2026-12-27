import {Button, Input, Select, Text} from '@cloudflare/kumo'
import { CheckCircleIcon } from '@phosphor-icons/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ErrorBanner, PageHeader, Panel, PageSkeleton } from '../components/ui'
import { api, post, type CatalogType, type OrderResult, type Plan, type ServiceType } from '../lib/api'
import { rp } from '../lib/format'
import { QrisButton } from './shared'

const STEPS = ['Jenis layanan', 'Paket', 'Domain', 'Bayar QRIS']

export default function Order() {
  const qc = useQueryClient()
  const { data, error, isLoading } = useQuery({
    queryKey: ['kukerhub-catalog'],
    queryFn: ({ signal }) => api<{ types: CatalogType[]; plans: Plan[] }>('/kukerhub/catalog', { signal }),
  })
  const [step, setStep] = useState(0)
  const [type, setType] = useState<ServiceType>('hosting')
  const [planId, setPlanId] = useState('')
  const [domain, setDomain] = useState('')
  const [label, setLabel] = useState('')
  const [months, setMonths] = useState('1')
  const [result, setResult] = useState<OrderResult | null>(null)

  const plans = useMemo(() => data?.plans.filter((p) => p.type === type) ?? [], [data, type])
  const plan = plans.find((p) => p.id === planId) ?? plans[0]
  const total = (plan?.price_rupiah ?? 0) * Number(months)

  const order = useMutation({
    mutationFn: () => post<OrderResult>('/kukerhub/orders', {
      type, plan_id: plan!.id, domain: domain.trim().toLowerCase(), label: label.trim(), months: Number(months),
    }),
    onSuccess: (r) => { setResult(r); setStep(3); qc.invalidateQueries({ queryKey: ['kukerhub-services'] }); qc.invalidateQueries({ queryKey: ['kukerhub-invoices'] }); qc.invalidateQueries({ queryKey: ['kukerhub-dashboard'] }) },
  })

  if (isLoading) return <PageSkeleton />
  if (error || !data) return <ErrorBanner error={error ?? new Error('Katalog tidak tersedia')} />

  const submit = (e: FormEvent) => { e.preventDefault(); order.mutate() }
  const domainOk = type !== 'hosting' || /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(domain.trim().toLowerCase())

  return (
    <>
      <PageHeader title="Pesan Layanan" description="Pilih jenis layanan, paket, dan domain. Bayar lewat QRIS, layanan aktif setelah lunas." />
      <ol className="mb-6 flex flex-wrap gap-2">
        {STEPS.map((s, i) => (
          <li key={s} className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ${i === step ? 'bg-kumo-brand text-white' : i < step ? 'bg-kumo-tint text-kumo-strong' : 'bg-kumo-tint text-kumo-subtle'}`}>
            <span className="grid size-5 place-items-center rounded-full bg-black/15 text-xs">{i + 1}</span>{s}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          {data.types.map((t) => (
            <button key={t.id} type="button" onClick={() => { setType(t.id); setPlanId('') }}
              className={`rounded-2xl border p-5 text-left transition ${type === t.id ? 'border-kumo-brand ring-2 ring-kumo-brand/30' : 'border-kumo-line hover:border-kumo-subtle'}`}>
              <span className="text-lg font-semibold text-kumo-strong">{t.label}</span>
              <span className="mt-1 block text-sm text-kumo-subtle">{t.description}</span>
              <span className="mt-3 block text-sm font-medium text-kumo-strong">
                Mulai {rp(Math.min(...data.plans.filter((p) => p.type === t.id).map((p) => p.price_rupiah)))}/bulan
              </span>
            </button>
          ))}
          <div className="md:col-span-3"><Button variant="primary" onClick={() => setStep(1)}>Lanjut pilih paket</Button></div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            {plans.map((p) => (
              <button key={p.id} type="button" onClick={() => setPlanId(p.id)}
                className={`rounded-2xl border p-5 text-left transition ${plan?.id === p.id ? 'border-kumo-brand ring-2 ring-kumo-brand/30' : 'border-kumo-line hover:border-kumo-subtle'}`}>
                <span className="font-semibold text-kumo-strong">{p.name}</span>
                <span className="mt-1 block text-2xl font-bold text-kumo-strong">{rp(p.price_rupiah)}<span className="text-sm font-medium text-kumo-subtle"> /bulan</span></span>
                <span className="mt-2 block text-sm leading-6 text-kumo-subtle">
                  {p.specs}<br />Bandwidth {p.bandwidth_gb} GB/bulan<br />Storage {p.storage_gb} GB
                </span>
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setStep(0)}>Kembali</Button>
            <Button variant="primary" disabled={!plan} onClick={() => setStep(2)}>Lanjut isi domain</Button>
          </div>
        </div>
      )}

      {step === 2 && plan && (
        <form onSubmit={submit} className="grid gap-4 lg:grid-cols-[1fr_320px]">
          <Panel title="Domain dan label">
            <div className="space-y-4">
              <Input
                label={type === 'hosting' ? 'Domain (wajib)' : 'Domain / hostname (opsional)'}
                value={domain} onChange={(e) => setDomain(e.target.value)}
                placeholder="contoh: toko-saya.id" required={type === 'hosting'}
              />
              <Text variant="secondary" size="sm">
                {type === 'hosting'
                  ? 'Domain yang akan diarahkan ke hosting ini. Belum punya domain? Buat tiket support, kami bantu daftarkan.'
                  : 'Boleh dikosongkan. Untuk VPS NAT, akses lewat port yang diberikan setelah aktif.'}
              </Text>
              <Input label="Label layanan" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Contoh: Website utama" />
              <Select label="Durasi" className="w-full" value={months} onValueChange={(v) => setMonths(v ?? '1')}
                items={[1, 3, 6, 12].map((m) => ({ value: String(m), label: `${m} bulan` }))} />
              <ErrorBanner error={order.error} />
            </div>
          </Panel>
          <Panel title="Ringkasan">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-kumo-subtle">Paket</dt><dd className="font-medium">{plan.name}</dd></div>
              <div className="flex justify-between"><dt className="text-kumo-subtle">Spesifikasi</dt><dd className="text-right font-medium">{plan.specs}</dd></div>
              <div className="flex justify-between"><dt className="text-kumo-subtle">Domain</dt><dd className="font-medium">{domain.trim() || '—'}</dd></div>
              <div className="flex justify-between"><dt className="text-kumo-subtle">Durasi</dt><dd className="font-medium">{months} bulan</dd></div>
              <div className="flex justify-between border-t border-kumo-line pt-2 text-base"><dt className="font-semibold">Total</dt><dd className="font-bold">{rp(total)}</dd></div>
            </dl>
            <div className="mt-4 flex flex-col gap-2">
              <Button type="submit" variant="primary" className="w-full" loading={order.isPending} disabled={!domainOk}>Buat pesanan</Button>
              <Button type="button" variant="secondary" className="w-full" onClick={() => setStep(1)}>Kembali</Button>
            </div>
          </Panel>
        </form>
      )}

      {step === 3 && result && (
        <Panel>
          <div className="space-y-4">
            <p className="flex items-center gap-2 text-lg font-semibold text-kumo-strong">
              <CheckCircleIcon className="size-6 text-green-600" /> Pesanan dibuat
            </p>
            <Text variant="secondary">
              {result.invoice.notes} · Total <b className="text-kumo-strong">{rp(result.invoice.amount_rupiah)}</b>.
              Bayar lewat QRIS di bawah ini, layanan <b className="text-kumo-strong">{result.service.label}</b> aktif setelah pembayaran terkonfirmasi.
            </Text>
            <div className="flex flex-wrap items-center gap-3">
              <QrisButton invoice={result.invoice} />
              <Link to="/services"><Button variant="secondary">Lihat layanan saya</Button></Link>
              <Link to="/billing"><Button variant="ghost">Lihat tagihan</Button></Link>
            </div>
          </div>
        </Panel>
      )}
    </>
  )
}

import {Button, Text} from '@cloudflare/kumo'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type ChangeEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorBanner, PageHeader, Panel, QuotaMeter, StatusBadge, PageSkeleton } from '../components/ui'
import { api, post, type Service, type ServiceActionResult, type UsageService } from '../lib/api'
import { rp, tgl } from '../lib/format'
import { TYPE_LABEL } from './shared'

function Row({ label, value, mono }: { label: string; value?: string | number | null; mono?: boolean }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2">
      <dt className="text-kumo-subtle">{label}</dt>
      <dd className={`font-medium break-all ${mono ? 'font-mono text-[13px]' : ''}`}>{value ?? '—'}</dd>
    </div>
  )
}

export default function ServiceDetail() {
  const { id } = useParams()
  const [showPassword, setShowPassword] = useState(false)
  const [note, setNote] = useState('')
  const services = useQuery({ queryKey: ['kukerhub-services'], queryFn: ({ signal }) => api<{ items: Service[] }>('/kukerhub/services', { signal }) })
  const usage = useQuery({ queryKey: ['kukerhub-usage'], queryFn: ({ signal }) => api<{ services: UsageService[] }>('/kukerhub/usage', { signal }) })
  const qc = useQueryClient()
  const renew = useMutation({
    mutationFn: () => post<{ invoice: { id: string } }>(`/kukerhub/services/${id}/renewal-invoice`, { months: 1 }),
    onSuccess: () => { setNote('Tagihan perpanjangan dibuat. Bayar lewat QRIS atau saldo di halaman Tagihan.'); qc.invalidateQueries({ queryKey: ['kukerhub-invoices'] }); qc.invalidateQueries({ queryKey: ['kukerhub-services'] }) },
    onError: (e) => setNote(e instanceof Error ? e.message : 'Gagal membuat tagihan perpanjangan.'),
  })
  const cancelOrder = useMutation({
    mutationFn: () => post(`/kukerhub/services/${id}/cancel`, {}),
    onSuccess: () => { setNote('Pesanan dibatalkan.'); qc.invalidateQueries({ queryKey: ['kukerhub-services'] }); qc.invalidateQueries({ queryKey: ['kukerhub-invoices'] }); qc.invalidateQueries({ queryKey: ['kukerhub-dashboard'] }) },
    onError: (e) => setNote(e instanceof Error ? e.message : 'Gagal membatalkan pesanan.'),
  })
  const upload = useMutation({
    mutationFn: async (file: File) => {
      const bytes = new Uint8Array(await file.arrayBuffer())
      let binary = ''
      bytes.forEach((b) => { binary += String.fromCharCode(b) })
      return post(`/kukerhub/services/${id}/files`, { filename: file.name, content_base64: btoa(binary) })
    },
    onSuccess: () => setNote('File terunggah ke root website.'),
    onError: (e) => setNote(e instanceof Error ? e.message : 'Upload gagal.'),
  })
  const onUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) upload.mutate(file)
    e.target.value = ''
  }
  const act = useMutation({
    mutationFn: (action: string) => post<ServiceActionResult>(`/kukerhub/services/${id}/actions`, { action }),
    onSuccess: (r) => { setNote(r.message); qc.invalidateQueries({ queryKey: ['kukerhub-services'] }); qc.invalidateQueries({ queryKey: ['kukerhub-usage'] }) },
    onError: (e) => setNote(e instanceof Error ? e.message : 'Aksi gagal.'),
  })
  if (services.isLoading) return <PageSkeleton />
  if (services.error || !services.data) return <ErrorBanner error={services.error ?? new Error('Data tidak tersedia')} />
  const s = services.data.items.find((x) => x.id === id)
  if (!s) return <Panel><Text variant="secondary">Layanan tidak ditemukan. <Link className="text-kumo-link underline" to="/services">Kembali ke Layanan Saya</Link></Text></Panel>
  const u = usage.data?.services.find((x) => x.service_id === s.id)
  const isVps = s.type !== 'hosting'
  const ssh = isVps && (s.nat_host || s.ip_address)
    ? `ssh ${s.username || 'root'}@${s.nat_host || s.ip_address}${s.ssh_port && s.ssh_port !== 22 ? ` -p ${s.ssh_port}` : ''}`
    : null
  const confirm = (action: string, text: string) => { if (window.confirm(text)) act.mutate(action) }

  return (
    <>
      <PageHeader
        title={s.label}
        description={`${TYPE_LABEL[s.type] ?? s.type} · ${s.plan?.name ?? ''}`}
        actions={<><StatusBadge status={s.status} /><Link to="/services"><Button variant="secondary">Semua layanan</Button></Link></>}
      />
      {s.status === 'provisioning_failed' && <Panel><Text variant="secondary">Provisioning gagal, coba provisioning ulang atau buat tiket.</Text></Panel>}
      {s.status === 'pending' && <Panel><Text variant="secondary">Layanan aktif setelah tagihan lunas. <Link className="text-kumo-link underline" to="/billing">Bayar tagihan</Link></Text></Panel>}
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        <Panel title="Akses layanan">
          <dl className="divide-y divide-kumo-hairline text-sm">
            <Row label="Hostname" value={s.hostname} mono />
            <Row label={isVps ? 'IP node (bersama/NAT)' : 'IP node'} value={s.ip_address} mono />
            {s.ipv6_address && <Row label="IPv6" value={s.ipv6_address} mono />}
            {s.nat_host && <Row label="Host NAT" value={s.nat_host} mono />}
            {s.nat_ports?.length ? <Row label="Port NAT" value={s.nat_ports.join(', ')} mono /> : null}
            {isVps && <Row label="Port SSH" value={s.ssh_port ?? 22} mono />}
            <Row label="Username" value={s.username} mono />
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
              <dt className="text-kumo-subtle">Password awal</dt>
              <dd className="flex items-center gap-2">
                <span className="font-mono text-[13px] font-medium">{s.initial_password ? (showPassword ? s.initial_password : '••••••••••••') : '—'}</span>
                {s.initial_password && <Button size="sm" variant="ghost" onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Sembunyikan' : 'Lihat'}</Button>}
              </dd>
            </div>
            <Row label="Sistem operasi" value={s.os} />
            <Row label="Lokasi" value={s.location} />
            {ssh && <Row label="Perintah SSH" value={ssh} mono />}
            {s.panel_url && <Row label="Panel hosting" value={s.panel_url} mono />}
            {s.nameservers?.length ? <Row label="Nameserver" value={s.nameservers.join(', ')} mono /> : null}
          </dl>
          <Text variant="secondary" size="sm">
            {s.initial_password
              ? 'Password awal hanya ditampilkan sekali ini. Simpan di tempat aman, lalu ganti setelah login pertama.'
              : s.password_revealed
                ? 'Password awal sudah pernah ditampilkan dan tidak ditampilkan lagi. Pakai Reset password untuk membuat yang baru.'
                : 'Simpan password di tempat aman, lalu ganti setelah login pertama.'}
          </Text>
          {s.dns_note && <Text variant="secondary" size="sm">{s.dns_note}</Text>}
        </Panel>

        <div className="space-y-4">
          <Panel title="Paket dan masa aktif">
            <dl className="divide-y divide-kumo-hairline text-sm">
              <Row label="Paket" value={s.plan ? `${s.plan.name} · ${s.plan.specs}` : '—'} />
              <Row label="Harga" value={s.plan ? `${rp(s.plan.price_rupiah)} / bulan` : '—'} />
              <Row label="Mulai" value={tgl(s.start_date)} />
              <Row label="Jatuh tempo" value={tgl(s.due_date)} />
              <Row label="Domain" value={s.domains.join(', ') || '—'} />
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              {!['pending', 'cancelled', 'terminated'].includes(s.status) && (
                <Button variant="secondary" loading={renew.isPending} onClick={() => renew.mutate()}>Perpanjang 1 bulan</Button>
              )}
              <Link to="/billing"><Button variant="ghost">Tagihan</Button></Link>
              <Link to="/order"><Button variant="ghost">Upgrade / pesan baru</Button></Link>
            </div>
          </Panel>

          {u && (
            <Panel title="Kuota bulan ini">
              <div className="space-y-4">
                <QuotaMeter label="Bandwidth" used={u.bandwidth.used_gb} quota={u.bandwidth.quota_gb} unit="GB" />
                <QuotaMeter label="Storage" used={u.storage.used_gb} quota={u.storage.quota_gb} unit="GB" />
                <QuotaMeter label="CPU" used={u.cpu_percent} quota={100} unit="%" />
              </div>
            </Panel>
          )}

          <Panel title="Kelola server">
            <div className="flex flex-wrap gap-2">
              {isVps && <Button variant="secondary" loading={act.isPending} onClick={() => confirm('reboot', 'Reboot server sekarang? Layanan berhenti sebentar.')}>Reboot</Button>}
              {isVps && <Button variant="secondary" loading={act.isPending} onClick={() => confirm('reset-password', 'Reset password server? Password lama tidak berlaku lagi.')}>Reset password</Button>}
              {isVps && <Button variant="ghost" loading={act.isPending} onClick={() => confirm('reinstall', 'Reinstall menghapus semua data di server. Lanjutkan?')}>Reinstall OS</Button>}
              {!isVps && s.panel_url && <a href={s.panel_url} target="_blank" rel="noreferrer"><Button variant="primary">Buka situs</Button></a>}
              {!isVps && s.status === 'active' && (
                <label className="inline-flex cursor-pointer items-center rounded-lg border border-kumo-line px-3 py-1.5 text-sm font-medium hover:bg-kumo-tint">
                  {upload.isPending ? 'Mengunggah…' : 'Upload file website'}
                  <input type="file" className="hidden" onChange={onUpload} />
                </label>
              )}
              {s.status === 'pending' && (
                <Button variant="ghost" loading={cancelOrder.isPending} onClick={() => { if (window.confirm('Batalkan pesanan yang belum dibayar ini?')) cancelOrder.mutate() }}>Batalkan pesanan</Button>
              )}
              {s.status === 'active' && <Button variant="secondary" loading={act.isPending} onClick={() => confirm('suspend', 'Suspend layanan? Container berhenti, data tetap ada.')}>Suspend</Button>}
              {s.status === 'suspended' && <Button variant="primary" loading={act.isPending} onClick={() => act.mutate('unsuspend')}>Unsuspend</Button>}
              {s.status === 'provisioning_failed' && <Button variant="primary" loading={act.isPending} onClick={() => act.mutate('provision')}>Provisioning ulang</Button>}
              {s.status !== 'terminated' && s.status !== 'pending' && <Button variant="ghost" loading={act.isPending} onClick={() => confirm('terminate', 'Terminate menghapus container dan semua data layanan. Lanjutkan?')}>Terminate</Button>}
              <Link to="/support"><Button variant="ghost">Buat tiket</Button></Link>
            </div>
            {note && <p className="mt-3 text-sm text-kumo-subtle">{note}</p>}
          </Panel>
        </div>
      </div>
    </>
  )
}

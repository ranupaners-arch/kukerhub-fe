import { Button, Text } from '@cloudflare/kumo'
import { useNavigate } from 'react-router-dom'
import { PageHeader, Panel } from '../components/ui'
import { useAuth } from '../lib/auth'

export default function Settings() {
  const { me, demo, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <>
      <PageHeader title="Pengaturan" description="Profil, keamanan, dan notifikasi akun." />
      <Panel title="Profil">
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-kumo-subtle">Nama</dt><dd className="font-medium">{me?.name || '—'}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-kumo-subtle">Email</dt><dd className="font-medium break-all">{me?.email}</dd></div>
          {demo && <div className="flex justify-between gap-4"><dt className="text-kumo-subtle">Mode</dt><dd className="font-medium">Contoh data</dd></div>}
        </dl>
        <div className="mt-5">
          <Button variant="secondary" onClick={() => { logout(); navigate('/login') }}>Keluar</Button>
        </div>
      </Panel>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Keamanan">
          <Text variant="secondary" size="sm">Password akun, verifikasi dua langkah, dan sesi login.</Text>
          <div className="mt-4"><Button variant="secondary" disabled>Ganti password</Button></div>
          <Text variant="secondary" size="sm">Untuk sementara ganti password lewat tiket support.</Text>
        </Panel>
        <Panel title="Notifikasi">
          <Text variant="secondary" size="sm">Pengingat jatuh tempo, tagihan baru, dan balasan tiket dikirim ke email akun.</Text>
        </Panel>
      </div>
    </>
  )
}

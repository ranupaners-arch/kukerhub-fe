import { Button, Text } from '@cloudflare/kumo'
import { useNavigate } from 'react-router-dom'
import { PageHeader, Panel } from '../components/ui'
import { useAuth } from '../lib/auth'

export default function Settings() {
  const { me, demo, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <>
      <PageHeader title="Akun" description="Data akun pelanggan KukerHub." />
      <Panel title="Profil">
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-kumo-subtle">Nama</dt><dd className="font-medium">{me?.name || '—'}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-kumo-subtle">Email</dt><dd className="font-medium break-all">{me?.email}</dd></div>
          {demo && <div className="flex justify-between gap-4"><dt className="text-kumo-subtle">Mode</dt><dd className="font-medium">Contoh data</dd></div>}
        </dl>
        <div className="mt-5">
          <Button variant="secondary" onClick={() => { logout(); navigate('/login') }}>Keluar</Button>
        </div>
        <Text variant="secondary" size="sm">Ganti password dan data lain lewat tiket support untuk sementara.</Text>
      </Panel>
    </>
  )
}

import { Button, Input, Text } from '@cloudflare/kumo'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useActionState, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { PasswordInput } from '../components/PasswordInput'
import { TwoFactorPanel } from '../components/TwoFactor'
import { ErrorBanner, PageHeader, Panel } from '../components/ui'
import { api, del, post, put } from '../lib/api'
import { useAuth } from '../lib/auth'
import { LANGS, useI18n } from '../i18n'
import { tglPanjang } from '../lib/format'
import { listPasskeys, passkeySupported, registerPasskey } from '../lib/passkey'
import { useColorMode } from '../lib/theme'


function ProfilePanel() {
  const { me } = useAuth()
  const qc = useQueryClient()
  const [name, setName] = useState(me?.name ?? '')
  const [state, submit, busy] = useActionState<{ error: unknown; saved: boolean }, FormData>(
    async (_prev, formData) => {
      try {
        const res = await put<{ name: string }>('/kukerhub/me/profile', { name: String(formData.get('name') ?? '') })
        setName(res.name)
        await qc.invalidateQueries({ queryKey: ['me'] })
        return { error: null, saved: true }
      } catch (err) {
        return { error: err, saved: false }
      }
    },
    { error: null, saved: false },
  )
  if (!me) return null
  const dirty = name.trim() !== me.name
  return (
    <Panel title="Profil">
      <form action={submit} className="space-y-4">
        <div className="grid items-start gap-4 md:grid-cols-2">
          <Input label="Nama" name="name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder="Nama kamu" />
          <Input label="Email" value={me.email} disabled description="Email tidak bisa diubah." />
        </div>
        <Text variant="secondary" size="sm">
          {[me.created_at && `Bergabung ${tglPanjang(me.created_at)}`, me.google_linked && 'Terhubung dengan Google'].filter(Boolean).join(' · ')}
        </Text>
        <ErrorBanner error={state.error} />
        <div className="flex items-center justify-end gap-3">
          {state.saved && !dirty && <Text variant="secondary" size="sm">Tersimpan.</Text>}
          <Button type="submit" variant="primary" loading={busy} disabled={!dirty}>Simpan</Button>
        </div>
      </form>
    </Panel>
  )
}

function PasswordPanel() {
  const { me, acceptToken } = useAuth()
  const [state, submit, busy] = useActionState<{ error: unknown; done: boolean }, FormData>(
    async (_prev, formData) => {
      const next = String(formData.get('new_password') ?? '')
      if (next !== String(formData.get('confirm_password') ?? '')) return { error: new Error('Password tidak sama.'), done: false }
      try {
        const res = await post<{ token: string }>('/kukerhub/me/password', {
          current_password: String(formData.get('current_password') ?? ''),
          new_password: next,
        })
        acceptToken(res.token)
        return { error: null, done: true }
      } catch (err) {
        return { error: err, done: false }
      }
    },
    { error: null, done: false },
  )
  if (!me) return null
  if (!me.has_password) {
    return (
      <Panel title="Password">
        <Text variant="secondary" size="sm">Akun ini masuk lewat Google, belum ada password.</Text>
      </Panel>
    )
  }
  return (
    <Panel title="Password">
      <form action={submit} className="space-y-4">
        <div className="grid items-start gap-4 md:grid-cols-3">
          <PasswordInput label="Password saat ini" name="current_password" autoComplete="current-password" required />
          <PasswordInput label="Password baru" name="new_password" autoComplete="new-password" required minLength={8} description="Minimal 8 karakter" />
          <PasswordInput label="Ulangi password baru" name="confirm_password" autoComplete="new-password" required />
        </div>
        <Text variant="secondary" size="sm">Sesi di perangkat lain akan dikeluarkan.</Text>
        <ErrorBanner error={state.error} />
        <div className="flex items-center justify-end gap-3">
          {state.done && <Text variant="secondary" size="sm">Password diganti.</Text>}
          <Button type="submit" variant="primary" loading={busy}>Ganti password</Button>
        </div>
      </form>
    </Panel>
  )
}

interface Session { id: string; created_at: string; expires_at: string; current: boolean }


function PasskeyPanel() {
  const { me } = useAuth()
  const qc = useQueryClient()
  const { data } = useQuery({ queryKey: ['passkeys'], queryFn: listPasskeys })
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  if (!me) return null
  const enabled = data?.enabled ?? me.policy?.passkey_login ?? true
  const add = async () => {
    setBusy(true)
    setError(null)
    try {
      await registerPasskey(name.trim() || 'Passkey')
      setName('')
      await qc.invalidateQueries({ queryKey: ['passkeys'] })
      await qc.invalidateQueries({ queryKey: ['me'] })
    } catch (err) {
      if ((err as { name?: string })?.name !== 'NotAllowedError') setError(err)
    } finally {
      setBusy(false)
    }
  }
  const remove = async (id: string) => {
    setBusy(true)
    try {
      await del(`/kukerhub/me/passkeys/${encodeURIComponent(id)}`)
      await qc.invalidateQueries({ queryKey: ['passkeys'] })
      await qc.invalidateQueries({ queryKey: ['me'] })
    } finally {
      setBusy(false)
    }
  }
  return (
    <Panel title="Passkey">
      <div className="space-y-3">
        <Text variant="secondary" size="sm">
          {enabled
            ? 'Masuk tanpa password memakai sidik jari, wajah, atau PIN perangkat.'
            : 'Passkey sedang dimatikan admin untuk akun ini.'}
        </Text>
        {(data?.items ?? []).map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span>
              {p.name}
              <span className="block text-kumo-subtle">
                Terdaftar {tglPanjang(p.created_at)}
                {p.last_used_at ? ` · terakhir dipakai ${tglPanjang(p.last_used_at)}` : ''}
                {p.backed_up ? ' · tersinkron' : ''}
              </span>
            </span>
            <Button variant="secondary" size="sm" loading={busy} onClick={() => remove(p.id)}>Hapus</Button>
          </div>
        ))}
        {enabled && passkeySupported() && (
          <div className="flex flex-wrap items-end gap-3">
            <Input label="Nama passkey" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="HP saya" />
            <Button variant="primary" loading={busy} onClick={add}>Tambah passkey</Button>
          </div>
        )}
        {enabled && !passkeySupported() && (
          <Text variant="secondary" size="sm">Perangkat atau browser ini belum mendukung passkey.</Text>
        )}
        <ErrorBanner error={error} />
      </div>
    </Panel>
  )
}

function SessionsPanel() {
  const qc = useQueryClient()
  const { data } = useQuery({ queryKey: ['sessions'], queryFn: ({ signal }) => api<{ items: Session[] }>('/kukerhub/me/sessions', { signal }) })
  const [busy, setBusy] = useState(false)
  const act = async (fn: () => Promise<unknown>) => {
    setBusy(true)
    try {
      await fn()
      await qc.invalidateQueries({ queryKey: ['sessions'] })
    } finally {
      setBusy(false)
    }
  }
  return (
    <Panel title="Sesi login">
      <div className="space-y-3">
        {(data?.items ?? []).map((s) => (
          <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span>
              Masuk {tglPanjang(s.created_at)}
              {s.current && <span className="ml-2 font-medium text-kumo-brand">Perangkat ini</span>}
              <span className="block text-kumo-subtle">Berakhir {tglPanjang(s.expires_at)}</span>
            </span>
            {!s.current && (
              <Button variant="secondary" size="sm" loading={busy} onClick={() => act(() => del(`/kukerhub/me/sessions/${s.id}`))}>Keluarkan</Button>
            )}
          </div>
        ))}
        {(data?.items.length ?? 0) > 1 && (
          <div className="flex justify-end">
            <Button variant="secondary" loading={busy} onClick={() => act(() => post('/kukerhub/me/sessions/revoke-others', {}))}>Keluarkan perangkat lain</Button>
          </div>
        )}
      </div>
    </Panel>
  )
}

interface Prefs { low_balance_alert: boolean; low_balance_threshold_nano: number | null; default_threshold_nano: number }

function NotificationsPanel() {
  const { me } = useAuth()
  const qc = useQueryClient()
  const { data } = useQuery({ queryKey: ['notifications'], queryFn: ({ signal }) => api<Prefs>('/kukerhub/me/notifications', { signal }) })
  const [busy, setBusy] = useState(false)
  const toggle = async () => {
    if (!data) return
    setBusy(true)
    try {
      const saved = await put<Prefs>('/kukerhub/me/notifications', { low_balance_alert: !data.low_balance_alert, low_balance_threshold_nano: data.low_balance_threshold_nano })
      qc.setQueryData(['notifications'], saved)
    } finally {
      setBusy(false)
    }
  }
  if (me?.policy && !me.policy.notifications) return null
  return (
    <Panel title="Notifikasi">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Text variant="secondary" size="sm">Peringatan saldo rendah ke email akun.</Text>
        <Button variant="secondary" loading={busy} disabled={!data} onClick={toggle}>
          {data?.low_balance_alert ? 'Matikan' : 'Aktifkan'}
        </Button>
      </div>
      <Text variant="secondary" size="sm">Pengingat jatuh tempo, tagihan baru, dan balasan tiket dikirim ke email akun.</Text>
    </Panel>
  )
}

function AppearancePanel() {
  const { mode, toggle } = useColorMode()
  const { lang, t } = useI18n()
  const langLabel = LANGS.find((l) => l.value === lang)?.label ?? lang
  return (
    <Panel title={t('settings.appearance')}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Text variant="secondary" size="sm">{t(mode === 'dark' ? 'settings.themeDark' : 'settings.themeLight')} · {langLabel}</Text>
        <Button variant="secondary" onClick={toggle}>{t(mode === 'dark' ? 'settings.switchLight' : 'settings.switchDark')}</Button>
      </div>
    </Panel>
  )
}

function DeletePanel() {
  const { me, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  if (!me) return null
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await del('/me', { password, code })
      logout()
      navigate('/login')
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }
  return (
    <Panel title="Hapus akun">
      {!open ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Text variant="secondary" size="sm">Akun dan akses dashboard dihapus permanen.</Text>
          <Button variant="secondary" onClick={() => setOpen(true)}>Hapus akun</Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Text variant="secondary" size="sm">Tindakan ini tidak bisa dibatalkan. Terminate layanan aktif dulu. Saldo yang tersisa hangus dan tidak kembali.</Text>
          <div className="grid items-start gap-4 md:grid-cols-2">
            {me.has_password && <PasswordInput label="Password" autoComplete="current-password" required value={password} onChange={setPassword} />}
            {me.mfa_enabled && <Input label="Kode authenticator" required autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="123 456" />}
          </div>
          <ErrorBanner error={error} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Batal</Button>
            <Button type="submit" variant="primary" loading={busy}>Hapus permanen</Button>
          </div>
        </form>
      )}
    </Panel>
  )
}

export default function Settings() {
  return (
    <>
      <PageHeader title="Pengaturan" description="Profil, password, dan keamanan akun." />
      <div className="space-y-6">
        <ProfilePanel />
        <PasswordPanel />
        <TwoFactorPanel />
        <PasskeyPanel />
        <SessionsPanel />
        <NotificationsPanel />
        <AppearancePanel />
        <DeletePanel />
      </div>
    </>
  )
}

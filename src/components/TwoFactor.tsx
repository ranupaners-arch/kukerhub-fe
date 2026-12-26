import { Banner, Button, ClipboardText, Input, Text } from '@cloudflare/kumo'
import { DownloadSimpleIcon, ShieldCheckIcon, WarningIcon } from '@phosphor-icons/react'
import { useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { post } from '../lib/api'
import { useAuth } from '../lib/auth'
import { ErrorBanner, Panel } from './ui'

interface SetupInfo { secret: string; otpauth_uri: string; account: string; issuer: string }

export function RecoveryCodes({ codes }: { codes: string[] }) {
  const text = codes.join('\n')
  const download = () => {
    const url = URL.createObjectURL(new Blob([`KukerHub recovery codes\n\n${text}\n`], { type: 'text/plain' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'kukerhub-recovery-codes.txt'
    a.click()
    URL.revokeObjectURL(url)
  }
  return (
    <div className="space-y-3">
      <Banner variant="alert" icon={<WarningIcon weight="fill" />} title="Simpan kode pemulihan ini" description="Kode hanya ditampilkan sekali. Pakai bila authenticator hilang." />
      <ul className="grid grid-cols-2 gap-2 rounded-lg border border-kumo-hairline bg-kumo-tint p-3 font-mono text-sm text-kumo-strong">
        {codes.map((c) => <li key={c} className="text-center">{c}</li>)}
      </ul>
      <div className="flex flex-wrap gap-2">
        <ClipboardText text={text} />
        <Button type="button" variant="secondary" icon={<DownloadSimpleIcon />} onClick={download}>Unduh</Button>
      </div>
    </div>
  )
}

function CodeInput({ value, onChange, allowRecovery }: { value: string; onChange: (v: string) => void; allowRecovery?: boolean }) {
  return (
    <Input
      label="Kode authenticator"
      autoFocus
      required
      autoComplete="one-time-code"
      inputMode={allowRecovery ? 'text' : 'numeric'}
      maxLength={allowRecovery ? 11 : 7}
      placeholder="123 456"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      description={allowRecovery ? 'Atau masukkan satu kode pemulihan.' : undefined}
      className="w-full font-mono tracking-widest"
    />
  )
}

/** Langkah kedua saat masuk: masukkan kode authenticator atau kode pemulihan. */
export function MfaStep({ mfaToken, onSession }: { mfaToken: string; onSession: (token: string) => void }) {
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const res = await post<{ token: string }>('/auth/mfa/verify', { mfa_token: mfaToken, code })
      onSession(res.token)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex flex-col items-center gap-2 text-center">
        <ShieldCheckIcon className="size-10 text-kumo-brand" />
        <Text variant="heading" size="lg" as="h1">Verifikasi dua langkah</Text>
        <Text variant="secondary" size="sm">Masukkan kode dari aplikasi authenticator kamu.</Text>
      </div>
      <CodeInput value={code} onChange={setCode} allowRecovery />
      <ErrorBanner error={error} />
      <Button type="submit" variant="primary" loading={busy} className="w-full justify-center">Verifikasi</Button>
    </form>
  )
}

/** MFA wajib tapi belum aktif: setup authenticator dulu sebelum masuk. */
export function MfaSetupStep({ mfaToken, onSession }: { mfaToken: string; onSession: (token: string) => void }) {
  const [setup, setSetup] = useState<SetupInfo | null>(null)
  const [code, setCode] = useState('')
  const [codes, setCodes] = useState<string[] | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const start = async () => {
    setBusy(true); setError(null)
    try { setSetup(await post<SetupInfo>('/auth/mfa/setup', { mfa_token: mfaToken })) }
    catch (err) { setError(err) } finally { setBusy(false) }
  }
  const enable = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setError(null)
    try {
      const res = await post<{ token: string; recovery_codes?: string[] }>('/auth/mfa/verify', { mfa_token: mfaToken, code })
      setToken(res.token)
      if (res.recovery_codes?.length) setCodes(res.recovery_codes)
      else onSession(res.token)
    } catch (err) { setError(err) } finally { setBusy(false) }
  }
  if (codes && token) {
    return (
      <div className="space-y-4">
        <RecoveryCodes codes={codes} />
        <Button variant="primary" className="w-full justify-center" onClick={() => onSession(token)}>Lanjut masuk</Button>
      </div>
    )
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-2 text-center">
        <ShieldCheckIcon className="size-10 text-kumo-brand" />
        <Text variant="heading" size="lg" as="h1">Verifikasi dua langkah wajib</Text>
        <Text variant="secondary" size="sm">Aktifkan authenticator untuk akun ini sebelum masuk.</Text>
      </div>
      {!setup ? (
        <Button variant="primary" loading={busy} className="w-full justify-center" onClick={start}>Mulai pengaturan</Button>
      ) : (
        <form onSubmit={enable} className="space-y-4">
          <ol className="list-decimal space-y-1 pl-5 text-sm text-kumo-default">
            <li>Buka aplikasi authenticator (Google Authenticator, Authy, 1Password).</li>
            <li>Tambahkan akun manual dengan kunci di bawah, akun {setup.account}.</li>
            <li>Masukkan kode 6 digit yang muncul.</li>
          </ol>
          <div className="space-y-1 text-center">
            <Text variant="secondary" size="xs">Kunci manual</Text>
            <ClipboardText text={setup.secret} />
          </div>
          <CodeInput value={code} onChange={setCode} />
          <ErrorBanner error={error} />
          <Button type="submit" variant="primary" loading={busy} className="w-full justify-center">Verifikasi dan masuk</Button>
        </form>
      )}
      {!setup && <ErrorBanner error={error} />}
    </div>
  )
}

/** Panel Pengaturan: aktifkan/nonaktifkan verifikasi dua langkah. */
export function TwoFactorPanel() {
  const { me } = useAuth()
  const qc = useQueryClient()
  const [setup, setSetup] = useState<SetupInfo | null>(null)
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [codes, setCodes] = useState<string[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  if (!me) return null

  const start = async () => {
    setBusy(true)
    setError(null)
    try {
      setSetup(await post<SetupInfo>('/auth/mfa/setup', {}))
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }
  const enable = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const res = await post<{ recovery_codes: string[] }>('/auth/mfa/verify', { code })
      setCodes(res.recovery_codes)
      setSetup(null)
      setCode('')
      await qc.invalidateQueries({ queryKey: ['me'] })
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }
  const disable = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await post('/auth/mfa/disable', { password, code })
      setPassword('')
      setCode('')
      await qc.invalidateQueries({ queryKey: ['me'] })
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Panel title="Verifikasi dua langkah">
      <div className="space-y-4">
        <Text variant="secondary" size="sm">
          {me.mfa_enabled
            ? 'Aktif. Setiap masuk, kamu diminta kode dari aplikasi authenticator.'
            : 'Tambahkan lapisan keamanan: kode dari aplikasi authenticator setiap masuk.'}
        </Text>
        {codes && <RecoveryCodes codes={codes} />}
        {!me.mfa_enabled && !setup && (
          <Button variant="primary" loading={busy} onClick={start}>Aktifkan</Button>
        )}
        {setup && (
          <form onSubmit={enable} className="space-y-4">
            <ol className="list-decimal space-y-1 pl-5 text-sm text-kumo-default">
              <li>Buka aplikasi authenticator (Google Authenticator, Authy, 1Password).</li>
              <li>Tambahkan akun manual dengan kunci di bawah, akun {setup.account}.</li>
              <li>Masukkan kode 6 digit yang muncul.</li>
            </ol>
            <div className="space-y-1 text-center">
              <Text variant="secondary" size="xs">Kunci manual</Text>
              <ClipboardText text={setup.secret} />
            </div>
            <CodeInput value={code} onChange={setCode} />
            <ErrorBanner error={error} />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setSetup(null)}>Batal</Button>
              <Button type="submit" variant="primary" loading={busy}>Verifikasi dan aktifkan</Button>
            </div>
          </form>
        )}
        {me.mfa_enabled && me.policy?.mfa_required && (
          <Text variant="secondary" size="sm">Verifikasi dua langkah wajib untuk akun ini.</Text>
        )}
        {me.mfa_enabled && !me.policy?.mfa_required && (
          <form onSubmit={disable} className="space-y-4">
            <div className="grid items-start gap-4 md:grid-cols-2">
              {me.has_password && (
                <Input label="Password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              )}
              <CodeInput value={code} onChange={setCode} allowRecovery />
            </div>
            <ErrorBanner error={error} />
            <div className="flex justify-end">
              <Button type="submit" variant="secondary" loading={busy}>Nonaktifkan</Button>
            </div>
          </form>
        )}
        {!setup && !me.mfa_enabled && <ErrorBanner error={error} />}
      </div>
    </Panel>
  )
}

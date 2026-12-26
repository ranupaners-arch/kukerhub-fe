import { Banner, Button, Input, Link, Loader, Text } from '@cloudflare/kumo'
import { WarningCircleIcon } from '@phosphor-icons/react'
import { useQuery } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AuthCard, AuthLogo } from '../components/AuthCard'
import { GoogleIcon } from '../components/GoogleIcon'
import { PasswordInput } from '../components/PasswordInput'
import { ErrorBanner } from '../components/ui'
import { api, post } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useBranding } from '../lib/branding'

interface AuthMethods { email_password: boolean; registration: boolean; google: boolean; turnstile_site_key: string | null }

const GOOGLE_ERRORS: Record<string, string> = {
  google_cancelled: 'Login Google dibatalkan.',
  google_failed: 'Login Google gagal. Coba lagi.',
  google_expired: 'Sesi login kedaluwarsa. Coba lagi.',
  google_unverified: 'Email akun Google kamu belum terverifikasi.',
  google_disabled: 'Login Google sedang tidak aktif.',
  signup_disabled: 'Pendaftaran akun baru sedang ditutup.',
  account_disabled: 'Akun ini sedang di-suspend. Hubungi administrator.',
  email_not_allowed: 'Alamat email ini tidak bisa dipakai untuk mendaftar. Gunakan email utama Anda.',
}

function GoogleButton() {
  const [busy, setBusy] = useState(false)
  return (
    <Button
      type="button"
      variant="secondary"
      className="w-full justify-center"
      icon={<GoogleIcon />}
      loading={busy}
      onClick={() => {
        setBusy(true)
        sessionStorage.setItem('google-signin-pending', String(Date.now()))
        window.location.href = '/api/auth/google/start'
      }}
    >
      Lanjut dengan Google
    </Button>
  )
}

/** Pola halaman masuk/daftar sama seperti routerku-fe, branding KukerHub. */
function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const { login, register } = useAuth()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { data: methods, isLoading } = useQuery({ queryKey: ['auth-methods'], queryFn: () => api<AuthMethods>('/auth/methods') })
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)
  const isLogin = mode === 'login'
  const { site_name } = useBranding()

  const oauthError = params.get('error')
  const oauthErrorText = oauthError ? GOOGLE_ERRORS[oauthError] : null

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (isLogin) await login(email, password)
      else await register(email, password, name)
      navigate((location.state as { from?: string } | null)?.from ?? '/overview', { replace: true })
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  const registrationClosed = !isLogin && methods && !methods.registration
  const showEmailForm = isLogin || (methods?.email_password ?? true)
  const showGoogle = !!methods?.google && !registrationClosed

  const footer = isLogin
    ? methods?.registration !== false && <Text variant="secondary" size="sm">Belum punya akun? <Link href="/register">Daftar</Link></Text>
    : <Text variant="secondary" size="sm">Sudah punya akun? <Link href="/login">Masuk</Link></Text>

  return (
    <AuthCard footer={footer || undefined}>
      <div className="flex flex-col items-center gap-2 text-center">
        <AuthLogo />
        <Text variant="heading" size="lg" as="h1">{isLogin ? `Masuk ke ${site_name}` : `Buat akun ${site_name}`}</Text>
        <Text variant="secondary" size="sm">{isLogin ? 'Kelola layanan, domain, dan tagihan kamu.' : 'Hosting dan VPS, pesan dari satu dashboard.'}</Text>
      </div>

      {oauthErrorText && <Banner variant="error" icon={<WarningCircleIcon weight="fill" />} description={oauthErrorText} />}

      <div className="space-y-4">
        {isLoading ? (
          <div className="grid place-items-center py-6"><Loader /></div>
        ) : registrationClosed ? (
          <Text variant="secondary">Pendaftaran akun baru sedang ditutup.</Text>
        ) : (
          <>
            {showGoogle && <GoogleButton />}
            {showGoogle && showEmailForm && (
              <div className="flex items-center gap-3 text-xs uppercase text-kumo-subtle">
                <span className="h-px flex-1 bg-kumo-hairline" />
                atau
                <span className="h-px flex-1 bg-kumo-hairline" />
              </div>
            )}
            {showEmailForm && (
              <form onSubmit={submit} className="space-y-4">
                {!isLogin && <Input label="Nama" value={name} onChange={(e) => setName(e.target.value)} required={false} />}
                <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="kamu@contoh.com" />
                <PasswordInput
                  label="Password"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  minLength={8}
                  value={password}
                  onChange={setPassword}
                  description={isLogin ? undefined : 'Minimal 8 karakter'}
                />
                {isLogin && (
                  <div className="-mt-2 text-right text-sm">
                    <Link href="/forgot-password">Lupa password?</Link>
                  </div>
                )}
                <ErrorBanner error={error} />
                <Button type="submit" variant="primary" loading={busy} className="w-full justify-center">
                  Lanjutkan
                </Button>
              </form>
            )}
          </>
        )}
      </div>
    </AuthCard>
  )
}

export const Login = () => <AuthForm mode="login" />
export const Register = () => <AuthForm mode="register" />

export function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await post('/auth/forgot-password', { email })
      setSent(true)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }
  return (
    <AuthCard footer={<Text variant="secondary" size="sm">Ingat password? <Link href="/login">Masuk</Link></Text>}>
      <div className="flex flex-col items-center gap-2 text-center">
        <AuthLogo />
        <Text variant="heading" size="lg" as="h1">Lupa password?</Text>
        <Text variant="secondary" size="sm">Kami kirim tautan reset ke email kamu.</Text>
      </div>
      {sent ? (
        <Banner variant="default" description="Kalau email terdaftar, tautan reset sudah dikirim. Cek kotak masuk kamu." />
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="kamu@contoh.com" />
          <ErrorBanner error={error} />
          <Button type="submit" variant="primary" loading={busy} className="w-full justify-center">Kirim tautan reset</Button>
        </form>
      )}
    </AuthCard>
  )
}

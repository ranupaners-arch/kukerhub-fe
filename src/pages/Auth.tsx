import { Banner, Button, Input, Link, Loader, Text } from '@cloudflare/kumo'
import { WarningCircleIcon } from '@phosphor-icons/react'
import { useQuery } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useEffect } from 'react'
import { MfaSetupStep, MfaStep } from '../components/TwoFactor'
import { loginWithPasskey, passkeySupported } from '../lib/passkey'
import { AuthCard, AuthLogo } from '../components/AuthCard'
import { GoogleIcon } from '../components/GoogleIcon'
import { PasskeyIcon } from '../components/PasskeyIcon'
import { PasswordInput } from '../components/PasswordInput'
import { ErrorBanner } from '../components/ui'
import { api, post } from '../lib/api'
import { useI18n, type MessageKey } from '../i18n'
import { useAuth } from '../lib/auth'
import { useBranding } from '../lib/branding'

interface AuthMethods { email_password: boolean; registration: boolean; google: boolean; passkey?: boolean; turnstile_site_key: string | null }

const GOOGLE_ERRORS = ['google_cancelled', 'google_failed', 'google_expired', 'google_unverified', 'google_disabled', 'signup_disabled', 'account_disabled', 'email_not_allowed']

function GoogleButton() {
  const { t } = useI18n()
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
        window.location.href = '/api/kukerhub/auth/google/start'
      }}
    >
      {t('auth.google')}
    </Button>
  )
}

function PasskeyButton({ onMfa, onError }: { onMfa: (token: string, setup: boolean) => void; onError: (e: unknown) => void }) {
  const { t } = useI18n()
  const { acceptToken } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  if (!passkeySupported()) return null
  return (
    <Button
      type="button"
      variant="secondary"
      className="w-full justify-center"
      icon={<PasskeyIcon />}
      loading={busy}
      onClick={async () => {
        setBusy(true)
        try {
          const res = await loginWithPasskey()
          if (res.mfa_required && res.mfa_token) { onMfa(res.mfa_token, !!res.mfa_setup_required); return }
          acceptToken(res.token!)
          navigate('/overview', { replace: true })
        } catch (err) {
          if ((err as { name?: string })?.name !== 'NotAllowedError') onError(err)
        } finally {
          setBusy(false)
        }
      }}
    >
      {t('auth.passkey')}
    </Button>
  )
}

/** Pola halaman masuk/daftar sama seperti routerku-fe, branding KukerHub. */
function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const { t } = useI18n()
  const { login, register, acceptToken } = useAuth()
  const [mfaToken, setMfaToken] = useState<string | null>(null)
  const [mfaSetup, setMfaSetup] = useState(false)
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { data: methods, isLoading } = useQuery({ queryKey: ['auth-methods'], queryFn: () => api<AuthMethods>('/kukerhub/auth/methods') })
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)
  const isLogin = mode === 'login'
  const { site_name } = useBranding()

  const oauthError = params.get('error')
  const oauthErrorText = oauthError && GOOGLE_ERRORS.includes(oauthError) ? t(`auth.err.${oauthError}` as MessageKey) : null

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const step = isLogin ? await login(email, password) : await register(email, password, name)
      if (step && 'verify_email' in step) { navigate(`/verify-email?email=${encodeURIComponent(step.verify_email)}`, { replace: true }); return }
      if (step && 'already_registered' in step) { navigate('/login?registered=1', { replace: true }); return }
      if (step && 'mfa_token' in step) { setPassword(''); setMfaSetup(!!step.mfa_setup_required); setMfaToken(step.mfa_token); return }
      navigate((location.state as { from?: string } | null)?.from ?? '/overview', { replace: true })
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  if (mfaToken) {
    return (
      <AuthCard footer={<Button variant="ghost" size="sm" onClick={() => setMfaToken(null)}>{t('mfa.back')}</Button>}>
        {mfaSetup
          ? <MfaSetupStep mfaToken={mfaToken} onSession={(token) => { acceptToken(token); navigate('/overview', { replace: true }) }} />
          : <MfaStep mfaToken={mfaToken} onSession={(token) => { acceptToken(token); navigate('/overview', { replace: true }) }} />}
      </AuthCard>
    )
  }
  const registrationClosed = !isLogin && methods && !methods.registration
  const showEmailForm = isLogin || (methods?.email_password ?? true)
  const showGoogle = !!methods?.google && !registrationClosed
  const showPasskey = isLogin && !!methods?.passkey

  const footer = isLogin
    ? methods?.registration !== false && <Text variant="secondary" size="sm">{t('auth.noAccount')} <Link href="/register">{t('auth.register')}</Link></Text>
    : <Text variant="secondary" size="sm">{t('auth.haveAccount')} <Link href="/login">{t('auth.login')}</Link></Text>

  return (
    <AuthCard footer={footer || undefined}>
      <div className="flex flex-col items-center gap-2 text-center">
        <AuthLogo />
        <Text variant="heading" size="lg" as="h1">{t(isLogin ? 'auth.loginTitle' : 'auth.registerTitle', { name: site_name })}</Text>
        <Text variant="secondary" size="sm">{t(isLogin ? 'auth.loginSubtitle' : 'auth.registerSubtitle')}</Text>
      </div>

      {oauthErrorText && <Banner variant="error" icon={<WarningCircleIcon weight="fill" />} description={oauthErrorText} />}
      {isLogin && params.get('registered') && <Banner variant="default" description="Email ini sudah terdaftar dan terverifikasi. Masuk dengan akun yang sudah ada, atau reset password bila lupa." />}

      <div className="space-y-4">
        {isLoading ? (
          <div className="grid place-items-center py-6"><Loader /></div>
        ) : registrationClosed ? (
          <Text variant="secondary">{t('auth.registrationClosed')}</Text>
        ) : (
          <>
            {showGoogle && <GoogleButton />}
            {showPasskey && <PasskeyButton onMfa={(token, setup) => { setMfaSetup(setup); setMfaToken(token) }} onError={setError} />}
            {(showGoogle || showPasskey) && showEmailForm && (
              <div className="flex items-center gap-3 text-xs uppercase text-kumo-subtle">
                <span className="h-px flex-1 bg-kumo-hairline" />
                {t('auth.or')}
                <span className="h-px flex-1 bg-kumo-hairline" />
              </div>
            )}
            {showEmailForm && (
              <form onSubmit={submit} className="space-y-4">
                {!isLogin && <Input label={t('auth.name')} value={name} onChange={(e) => setName(e.target.value)} required={false} />}
                <Input label={t('auth.email')} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="kamu@contoh.com" />
                <PasswordInput
                  label={t('auth.password')}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  minLength={8}
                  value={password}
                  onChange={setPassword}
                  description={isLogin ? undefined : t('auth.passwordHint')}
                />
                {isLogin && (
                  <div className="-mt-2 text-right text-sm">
                    <Link href="/forgot-password">{t('auth.forgot')}</Link>
                  </div>
                )}
                <ErrorBanner error={error} />
                <Button type="submit" variant="primary" loading={busy} className="w-full justify-center">
                  {t('auth.continue')}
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
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await post('/kukerhub/auth/forgot-password', { email })
      setSent(true)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }
  return (
    <AuthCard footer={<Text variant="secondary" size="sm">{t('forgot.remember')} <Link href="/login">{t('auth.login')}</Link></Text>}>
      <div className="flex flex-col items-center gap-2 text-center">
        <AuthLogo />
        <Text variant="heading" size="lg" as="h1">{t('forgot.title')}</Text>
        <Text variant="secondary" size="sm">{t('forgot.subtitle')}</Text>
      </div>
      {sent ? (
        <Banner variant="default" description={t('forgot.sent')} />
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Input label={t('auth.email')} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="kamu@contoh.com" />
          <ErrorBanner error={error} />
          <Button type="submit" variant="primary" loading={busy} className="w-full justify-center">Kirim tautan reset</Button>
        </form>
      )}
    </AuthCard>
  )
}

/** Landing setelah login Google: backend menaruh token sesi di fragment URL. */
export function AuthCallback() {
  const { acceptToken, me, loading } = useAuth()
  const navigate = useNavigate()
  const [hash] = useState(() => {
    const started = Number(sessionStorage.getItem('google-signin-pending') ?? 0)
    sessionStorage.removeItem('google-signin-pending')
    return Date.now() - started < 10 * 60 * 1000 ? new URLSearchParams(window.location.hash.slice(1)) : new URLSearchParams()
  })
  const [token] = useState(() => hash.get('token'))
  const [mfaToken] = useState(() => hash.get('mfa'))
  const [mfaSetup] = useState(() => hash.get('mfa_setup') === '1')
  const [accepted, setAccepted] = useState(false)
  useEffect(() => {
    if (token) {
      acceptToken(token)
      setAccepted(true)
      window.history.replaceState(null, '', window.location.pathname)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])
  if (mfaToken && !token) {
    return (
      <AuthCard>
        {mfaSetup
          ? <MfaSetupStep mfaToken={mfaToken} onSession={(t) => { acceptToken(t); navigate('/overview', { replace: true }) }} />
          : <MfaStep mfaToken={mfaToken} onSession={(t) => { acceptToken(t); navigate('/overview', { replace: true }) }} />}
      </AuthCard>
    )
  }
  if (!token) return <Navigate to="/login?error=google_failed" replace />
  if (me) return <Navigate to="/overview" replace />
  if (accepted && !loading) return <Navigate to="/login?error=google_failed" replace />
  return (
    <div className="flex flex-col items-center gap-3 py-24">
      <Loader size="lg" />
      <Text variant="secondary">Sedang masuk…</Text>
    </div>
  )
}

/** Verifikasi email akun KukerHub: kode 6 digit atau link token dari email. */
export function VerifyEmail() {
  const { t } = useI18n()
  const { acceptToken } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [email, setEmail] = useState(params.get('email') ?? '')
  const [code, setCode] = useState('')
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)
  const [resent, setResent] = useState(false)
  const [mfaToken, setMfaToken] = useState<string | null>(null)
  const [mfaSetup, setMfaSetup] = useState(false)
  const [token] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('token'))

  const finish = (res: { token?: string; mfa_required?: boolean; mfa_setup_required?: boolean; mfa_token?: string }) => {
    if (res.mfa_required && res.mfa_token) { setMfaSetup(!!res.mfa_setup_required); setMfaToken(res.mfa_token); return }
    if (res.token) { acceptToken(res.token); navigate('/overview', { replace: true }) }
  }
  useEffect(() => {
    if (!token) return
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    setBusy(true)
    post('/kukerhub/auth/verify-email', { token })
      .then((res) => finish(res as never))
      .catch(setError)
      .finally(() => setBusy(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      finish(await post('/kukerhub/auth/verify-email', { email, code }))
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }
  const resend = async () => {
    setError(null)
    try {
      await post('/kukerhub/auth/resend-verification', { email })
      setResent(true)
    } catch (err) {
      setError(err)
    }
  }

  if (mfaToken) {
    return (
      <AuthCard>
        {mfaSetup
          ? <MfaSetupStep mfaToken={mfaToken} onSession={(t) => { acceptToken(t); navigate('/overview', { replace: true }) }} />
          : <MfaStep mfaToken={mfaToken} onSession={(t) => { acceptToken(t); navigate('/overview', { replace: true }) }} />}
      </AuthCard>
    )
  }
  return (
    <AuthCard footer={<Text variant="secondary" size="sm">{t('verify.done')} <Link href="/login">{t('auth.login')}</Link></Text>}>
      <div className="flex flex-col items-center gap-2 text-center">
        <AuthLogo />
        <Text variant="heading" size="lg" as="h1">{t('verify.title')}</Text>
        <Text variant="secondary" size="sm">{t('verify.subtitle')}</Text>
      </div>
      {resent && <Banner variant="default" description={t('verify.resent')} />}
      <form onSubmit={submit} className="space-y-4">
        <Input label={t('auth.email')} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="kamu@contoh.com" />
        <Input label={t('verify.code')} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="123456" />
        <ErrorBanner error={error} />
        <Button type="submit" variant="primary" loading={busy} className="w-full justify-center">{t('verify.submit')}</Button>
        <Button type="button" variant="ghost" className="w-full justify-center" onClick={resend}>{t('verify.resend')}</Button>
      </form>
    </AuthCard>
  )
}

/** Reset password dari link email KukerHub. */
export function ResetPassword() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [password, setPassword] = useState('')
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)
  const [token] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('token') || params.get('token') || '')
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await post('/kukerhub/auth/reset-password', { token, password })
      navigate('/login', { replace: true })
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }
  return (
    <AuthCard footer={<Text variant="secondary" size="sm">{t('forgot.remember')} <Link href="/login">{t('auth.login')}</Link></Text>}>
      <div className="flex flex-col items-center gap-2 text-center">
        <AuthLogo />
        <Text variant="heading" size="lg" as="h1">{t('reset.title')}</Text>
        <Text variant="secondary" size="sm">{t('reset.subtitle')}</Text>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <PasswordInput label={t('reset.label')} autoComplete="new-password" minLength={8} value={password} onChange={setPassword} description={t('auth.passwordHint')} />
        <ErrorBanner error={error} />
        <Button type="submit" variant="primary" loading={busy} className="w-full justify-center">{t('reset.submit')}</Button>
      </form>
    </AuthCard>
  )
}

/** Halaman privasi/ketentuan dasar KukerHub. */
export function Legal({ kind }: { kind: 'privacy' | 'terms' }) {
  const privacy = kind === 'privacy'
  return (
    <AuthCard>
      <div className="space-y-3 text-sm">
        <Text variant="heading" as="h1">{privacy ? 'Kebijakan Privasi' : 'Ketentuan Layanan'}</Text>
        {privacy ? (
          <>
            <p>KukerHub menyimpan data akun (nama, email), layanan, tagihan, saldo, tiket dukungan, dan metadata pemakaian container (CPU, bandwidth, storage).</p>
            <p>Data dipakai untuk menjalankan layanan, penagihan, dukungan, dan pencegahan penyalahgunaan. Data tidak dijual. Akun bisa dihapus dari halaman Pengaturan.</p>
            <p>Pertanyaan soal data pribadi: hubungi dukungan lewat halaman Support di dashboard.</p>
          </>
        ) : (
          <>
            <p>Hosting dan VPS KukerHub berjalan sebagai container dengan limit CPU/RAM, port khusus di IP bersama (NAT), bukan IP publik sendiri dan bukan mesin virtual.</p>
            <p>Layanan aktif setelah tagihan lunas. Jatuh tempo dihitung sejak aktivasi; layanan lewat jatuh tempo dapat di-suspend sampai diperpanjang. Reinstall dan terminate menghapus data layanan.</p>
            <p>Selama pembayaran berlabel sandbox, transaksi adalah uji coba dan bukan pembayaran uang asli. Penyalahgunaan layanan dapat menyebabkan suspend atau terminate.</p>
          </>
        )}
        <Link href="/login">Kembali masuk</Link>
      </div>
    </AuthCard>
  )
}

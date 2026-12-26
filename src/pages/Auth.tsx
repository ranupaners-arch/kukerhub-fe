import { Button, Input, Text } from '@cloudflare/kumo'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ErrorBanner } from '../components/ui'
import { useAuth } from '../lib/auth'

function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const { login, register, enterDemo } = useAuth()
  const navigate = useNavigate()
  const [f, setF] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true); setError(null)
    try {
      if (mode === 'login') await login(f.email, f.password)
      else await register(f.email, f.password, f.name)
      navigate('/overview')
    } catch (ex) { setError(ex) } finally { setBusy(false) }
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-1">
        <Text variant="heading" size="lg" as="h1">{mode === 'login' ? 'Masuk' : 'Buat akun'}</Text>
        <Text variant="secondary" size="sm">Dashboard pelanggan KukerHub</Text>
      </div>
      {mode === 'register' && <Input label="Nama" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Nama kamu" />}
      <Input label="Email" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="nama@email.id" />
      <Input label="Password" type="password" required minLength={8} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} placeholder="Minimal 8 karakter" />
      <ErrorBanner error={error} />
      <Button type="submit" variant="primary" className="w-full" loading={busy}>{mode === 'login' ? 'Masuk' : 'Daftar'}</Button>
      <Button type="button" variant="ghost" className="w-full" onClick={() => { enterDemo(); navigate('/overview') }}>Lihat contoh data</Button>
      <Text variant="secondary" size="sm">
        {mode === 'login'
          ? <>Belum punya akun? <Link className="text-kumo-link underline" to="/register">Daftar</Link></>
          : <>Sudah punya akun? <Link className="text-kumo-link underline" to="/login">Masuk</Link></>}
      </Text>
    </form>
  )
}
export const Login = () => <AuthForm mode="login" />
export const Register = () => <AuthForm mode="register" />

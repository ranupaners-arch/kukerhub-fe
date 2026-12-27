import { Loader } from '@cloudflare/kumo'
import { lazy, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppLayout, AuthLayout } from './components/Layout'
import { useAuth } from './lib/auth'
import { BrandingHead } from './lib/branding'
import { AuthCallback, ForgotPassword, Legal, Login, Register, ResetPassword, VerifyEmail } from './pages/Auth'

const Overview = lazy(() => import('./pages/Overview'))
const Order = lazy(() => import('./pages/Order'))
const Services = lazy(() => import('./pages/Services').then((m) => ({ default: m.Services })))
const Domains = lazy(() => import('./pages/Services').then((m) => ({ default: m.Domains })))
const Usage = lazy(() => import('./pages/Usage'))
const Billing = lazy(() => import('./pages/Billing'))
const Support = lazy(() => import('./pages/Support'))
const Settings = lazy(() => import('./pages/Settings'))
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'))
const Wallet = lazy(() => import('./pages/Wallet'))
const Affiliate = lazy(() => import('./pages/Affiliate'))

function FullPageLoader() {
  return <div className="grid min-h-screen place-items-center"><Loader size="lg" /></div>
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { me, loading } = useAuth()
  const location = useLocation()
  if (loading) return <FullPageLoader />
  if (!me) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return children
}

function GuestOnly({ children }: { children: ReactNode }) {
  const { me, loading } = useAuth()
  const location = useLocation()
  if (loading) return <FullPageLoader />
  if (me) return <Navigate to={(location.state as { from?: string } | null)?.from ?? '/overview'} replace />
  return children
}

function RootRedirect() {
  const { me, loading } = useAuth()
  if (loading) return <FullPageLoader />
  return <Navigate to={me ? '/overview' : '/login'} replace />
}

export default function App() {
  return (
    <>
      <BrandingHead />
      <Routes>
        <Route index element={<RootRedirect />} />
        <Route element={<AuthLayout />}>
          <Route path="login" element={<GuestOnly><Login /></GuestOnly>} />
          <Route path="register" element={<GuestOnly><Register /></GuestOnly>} />
          <Route path="auth/callback" element={<AuthCallback />} />
          <Route path="forgot-password" element={<GuestOnly><ForgotPassword /></GuestOnly>} />
          <Route path="verify-email" element={<VerifyEmail />} />
          <Route path="reset-password" element={<GuestOnly><ResetPassword /></GuestOnly>} />
          <Route path="privacy" element={<Legal kind="privacy" />} />
          <Route path="terms" element={<Legal kind="terms" />} />
        </Route>
        <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
          <Route path="overview" element={<Overview />} />
          <Route path="dashboard" element={<Navigate to="/overview" replace />} />
          <Route path="order" element={<Order />} />
          <Route path="services" element={<Services />} />
          <Route path="services/:id" element={<ServiceDetail />} />
          <Route path="domains" element={<Domains />} />
          <Route path="usage" element={<Usage />} />
          <Route path="billing" element={<Billing />} />
          <Route path="saldo" element={<Wallet />} />
          <Route path="wallet" element={<Navigate to="/saldo" replace />} />
          <Route path="afiliasi" element={<Affiliate />} />
          <Route path="affiliate" element={<Navigate to="/afiliasi" replace />} />
          <Route path="support" element={<Support />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

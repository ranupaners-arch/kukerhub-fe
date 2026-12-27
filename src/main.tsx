import { LinkProvider, Toasty, TooltipProvider } from '@cloudflare/kumo'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import { RouterLink } from './components/RouterLink.tsx'
import './index.css'
import { AuthProvider } from './lib/auth.tsx'
import { I18nProvider } from './i18n/index.tsx'

// Simpan kode referral ?ref= sampai pendaftaran selesai.
const refParam = new URLSearchParams(window.location.search).get('ref')
if (refParam) sessionStorage.setItem('kukerhub.ref', refParam)

// Simpan kode referral ?ref= sampai pendaftaran selesai.
const refParam = new URLSearchParams(window.location.search).get('ref')
if (refParam) sessionStorage.setItem('kukerhub.ref', refParam)

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <LinkProvider component={RouterLink}>
          <TooltipProvider>
            <Toasty>
              <I18nProvider>
              <AuthProvider>
                <App />
              </AuthProvider>
            </I18nProvider>
            </Toasty>
          </TooltipProvider>
        </LinkProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)

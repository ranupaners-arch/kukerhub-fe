import type { ReactNode } from 'react'

/** Logo KukerHub. */
export function AuthLogo() {
  return (
    <svg viewBox="0 0 120 120" className="size-11" aria-hidden>
      <rect x="8" y="8" width="104" height="104" rx="28" fill="#0f766e" />
      <path d="M42 30v60M42 62l30-32M46 66l28 24" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Kartu masuk/daftar bergaya Clerk, sama seperti routerku-fe: kartu berbayang lembut, badan, footer tautan. */
export function AuthCard({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="rk-auth">
      <div className="rk-auth-card overflow-hidden rounded-2xl border border-kumo-hairline bg-kumo-base">
        <div className="space-y-6 px-6 pt-8 pb-8 sm:px-8">{children}</div>
        {footer && <div className="border-t border-kumo-hairline bg-kumo-tint/60 px-6 py-4 text-center sm:px-8">{footer}</div>}
      </div>
    </div>
  )
}

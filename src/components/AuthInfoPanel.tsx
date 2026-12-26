import { HardDrivesIcon, GlobeIcon, QrCodeIcon, ChartLineUpIcon } from '@phosphor-icons/react'
import { Logo } from './ui'

/** Panel informasi di kiri halaman auth (desktop ≥ lg), pola sama seperti routerku-fe. Hanya visual. */
const POINTS = [
  { icon: HardDrivesIcon, text: 'Hosting, VPS NAT, dan VPS reguler, pesan dari satu dashboard.' },
  { icon: GlobeIcon, text: 'Domain, detail akses server, dan port NAT tercatat rapi per layanan.' },
  { icon: QrCodeIcon, text: 'Bayar tagihan dan top-up saldo pakai QRIS, tanpa kartu kredit.' },
  { icon: ChartLineUpIcon, text: 'Kuota bandwidth, storage, dan masa aktif terpantau tiap layanan.' },
]

export function AuthInfoPanel() {
  return (
    <aside className="rk-auth-panel hidden lg:flex lg:w-[46%] lg:max-w-[720px] lg:shrink-0">
      <div className="flex w-full flex-col justify-between px-10 py-10 xl:px-16 xl:py-14">
        <Logo />
        <div className="max-w-md space-y-8">
          <h2 className="text-3xl leading-tight font-bold text-kumo-strong xl:text-4xl">Hosting dan VPS, pesan dari satu dashboard.</h2>
          <ul className="space-y-4">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-kumo-base text-kumo-brand ring-1 ring-kumo-hairline">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="text-[15px] leading-6 text-kumo-default">{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-kumo-subtle">KukerHub · bagian dari Kukerverse</p>
      </div>
    </aside>
  )
}

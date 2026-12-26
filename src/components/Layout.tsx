import { Badge, Breadcrumbs, Button, DropdownMenu, Loader, Sidebar, useSidebar } from '@cloudflare/kumo'
import {
  CaretDownIcon, ChartLineUpIcon, CreditCardIcon, GearIcon, GlobeIcon, HardDrivesIcon,
  LifebuoyIcon, ListIcon, MoonIcon, PlusCircleIcon, ShareNetworkIcon, SquaresFourIcon, SunIcon, SignOutIcon, UserCircleIcon, WalletIcon,
} from '@phosphor-icons/react'
import { Fragment, Suspense, useEffect, useRef, type ComponentType } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useColorMode } from '../lib/theme'
import { Logo } from './ui'

function ThemeToggle() {
  const { isDark, toggle } = useColorMode()
  return (
    <Button variant="ghost" shape="square" size="sm" icon={isDark ? <SunIcon /> : <MoonIcon />}
      aria-label={isDark ? 'Mode terang' : 'Mode gelap'} title={isDark ? 'Mode terang' : 'Mode gelap'} onClick={toggle} />
  )
}

function UserMenu() {
  const { me, logout } = useAuth()
  const navigate = useNavigate()
  if (!me) return null
  const initial = (me.name || me.email).charAt(0).toUpperCase()
  return (
    <DropdownMenu>
      <DropdownMenu.Trigger render={
        <Button variant="ghost" size="sm" aria-label="Akun">
          <span className="grid size-6 place-items-center rounded-full bg-kumo-brand text-xs font-semibold text-white">{initial}</span>
          <span className="hidden max-w-40 truncate md:inline">{me.email}</span>
          <CaretDownIcon className="hidden md:block" />
        </Button>
      } />
      <DropdownMenu.Content>
        <DropdownMenu.Group>
          <DropdownMenu.Label>
            <span className="block">{me.name || 'Akun'}</span>
            <span className="block font-normal text-kumo-subtle">{me.email}</span>
          </DropdownMenu.Label>
        </DropdownMenu.Group>
        <DropdownMenu.Separator />
        <DropdownMenu.Item icon={UserCircleIcon} onClick={() => navigate('/settings')}>Pengaturan</DropdownMenu.Item>
        <DropdownMenu.Item icon={CreditCardIcon} onClick={() => navigate('/billing')}>Tagihan</DropdownMenu.Item>
        <DropdownMenu.Item icon={WalletIcon} onClick={() => navigate('/saldo')}>Saldo</DropdownMenu.Item>
        <DropdownMenu.Separator />
        <DropdownMenu.Item icon={SignOutIcon} variant="danger" onClick={() => { logout(); navigate('/login') }}>Keluar</DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu>
  )
}

function PageLoader() {
  return <div className="grid min-h-[40vh] place-items-center"><Loader size="lg" /></div>
}

export function AuthLayout() {
  return (
    <div className="flex min-h-dvh bg-kumo-recessed">
      <div className="hidden w-[42%] flex-col justify-between border-r border-kumo-hairline p-10 lg:flex">
        <Logo />
        <div className="space-y-3">
          <p className="text-3xl font-semibold tracking-tight text-kumo-strong">Hosting dan VPS, pesan dari satu dashboard.</p>
          <p className="text-kumo-subtle">Pilih hosting, VPS NAT, atau VPS reguler, tentukan domain, lalu bayar lewat QRIS. Layanan, kuota, dan tagihan terpantau di sini.</p>
        </div>
        <p className="text-sm text-kumo-subtle">KukerHub · bagian dari Kukerverse</p>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[58px] items-center justify-end gap-1 px-4">
          <span className="mr-auto lg:hidden"><Logo /></span>
          <ThemeToggle />
        </header>
        <main className="flex w-full flex-1 items-start justify-center px-4 pt-4 pb-16 sm:items-center sm:pt-0">
          <div className="w-full max-w-sm">
            <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
          </div>
        </main>
      </div>
    </div>
  )
}

interface NavItem { to: string; label: string; icon: ComponentType<{ className?: string }> }
const NAV: { label: string; items: NavItem[] }[] = [
  { label: 'Layanan', items: [
    { to: '/overview', label: 'Ringkasan', icon: SquaresFourIcon },
    { to: '/order', label: 'Pesan Layanan', icon: PlusCircleIcon },
    { to: '/services', label: 'Layanan Saya', icon: HardDrivesIcon },
    { to: '/domains', label: 'Domain', icon: GlobeIcon },
    { to: '/usage', label: 'Kuota & Pemakaian', icon: ChartLineUpIcon },
  ] },
  { label: 'Keuangan', items: [
    { to: '/billing', label: 'Tagihan', icon: CreditCardIcon },
    { to: '/saldo', label: 'Saldo', icon: WalletIcon },
    { to: '/afiliasi', label: 'Afiliasi', icon: ShareNetworkIcon },
  ] },
  { label: 'Akun', items: [
    { to: '/support', label: 'Tiket Support', icon: LifebuoyIcon },
    { to: '/settings', label: 'Pengaturan', icon: GearIcon },
  ] },
]
const isActive = (pathname: string, to: string) => pathname === to || pathname.startsWith(`${to}/`)

function SidebarBrand() {
  const { state, isMobile } = useSidebar()
  return <Link to="/overview" className="flex items-center"><Logo compact={state === 'collapsed' && !isMobile} /></Link>
}

function CloseMobileSidebarOnNavigate() {
  const { pathname } = useLocation()
  const { isMobile, setOpenMobile } = useSidebar()
  useEffect(() => { if (isMobile) setOpenMobile(false) }, [pathname, isMobile, setOpenMobile])
  return null
}

function AppHeader() {
  const { demo } = useAuth()
  const { pathname } = useLocation()
  const { isMobile, toggleSidebar } = useSidebar()
  const group = NAV.find((g) => g.items.some((i) => isActive(pathname, i.to)))
  const page = group?.items.find((i) => isActive(pathname, i.to))
  return (
    <header className="sticky top-0 z-10 flex h-[58px] shrink-0 items-center gap-2 border-b border-kumo-line bg-kumo-base px-4">
      {isMobile && <Button variant="ghost" shape="square" size="sm" icon={<ListIcon />} aria-label="Buka menu" onClick={toggleSidebar} />}
      {isMobile && <Link to="/overview"><Logo compact /></Link>}
      {group && page && (
        <Breadcrumbs className="ml-1 hidden min-w-0 sm:flex">
          <Breadcrumbs.Link href={group.items[0].to}>{group.label}</Breadcrumbs.Link>
          <Breadcrumbs.Separator />
          <Breadcrumbs.Current>{page.label}</Breadcrumbs.Current>
        </Breadcrumbs>
      )}
      <div className="ml-auto flex items-center gap-1">
        {demo && <Badge variant="warning">Contoh data</Badge>}
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  )
}

export function AppLayout() {
  const { pathname } = useLocation()
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => { scroller.current?.scrollTo({ top: 0 }) }, [pathname])
  return (
    <div className="flex h-screen flex-col bg-kumo-recessed">
      <Sidebar.Provider defaultOpen contained className="min-h-0 flex-1 overflow-hidden bg-kumo-recessed">
        <Sidebar>
          <Sidebar.Header><SidebarBrand /></Sidebar.Header>
          <Sidebar.Content>
            {NAV.map((g) => (
              <Fragment key={g.label}>
                <Sidebar.Group>
                  <Sidebar.GroupLabel>{g.label}</Sidebar.GroupLabel>
                  <Sidebar.Menu>
                    {g.items.map((item) => (
                      <Sidebar.MenuButton key={item.to} href={item.to} icon={item.icon} tooltip={item.label} active={isActive(pathname, item.to)}>
                        {item.label}
                      </Sidebar.MenuButton>
                    ))}
                  </Sidebar.Menu>
                </Sidebar.Group>
              </Fragment>
            ))}
          </Sidebar.Content>
          <Sidebar.Footer><Sidebar.Trigger /></Sidebar.Footer>
        </Sidebar>
        <CloseMobileSidebarOnNavigate />
        <div ref={scroller} className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          <AppHeader />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
            <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
          </main>
        </div>
      </Sidebar.Provider>
    </div>
  )
}

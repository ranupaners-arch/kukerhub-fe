import {Breadcrumbs, Button, DropdownMenu, Sidebar, useSidebar} from '@cloudflare/kumo'
import {
  CaretDownIcon, ChartLineUpIcon, CreditCardIcon, GearIcon, GlobeIcon, HardDrivesIcon,
  LifebuoyIcon, ListIcon, MoonIcon, PlusCircleIcon, ShareNetworkIcon, SquaresFourIcon, SunIcon, SignOutIcon, TranslateIcon, UserCircleIcon, WalletIcon,
} from '@phosphor-icons/react'
import { Fragment, Suspense, useEffect, useRef, type ComponentType } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LANGS, useI18n, type Lang, type MessageKey } from '../i18n'
import { useAuth } from '../lib/auth'
import { useColorMode } from '../lib/theme'
import { Logo, PageSkeleton } from './ui'
import { prefetchRoute } from '../lib/prefetch'
import { AuthInfoPanel } from './AuthInfoPanel'
import { AuthLogo } from './AuthCard'

function ThemeToggle() {
  const { isDark, toggle } = useColorMode()
  const { t } = useI18n()
  return (
    <Button variant="ghost" shape="square" size="sm" icon={isDark ? <SunIcon /> : <MoonIcon />}
      aria-label={t(isDark ? 'header.lightMode' : 'header.darkMode')} title={t(isDark ? 'header.lightMode' : 'header.darkMode')} onClick={toggle} />
  )
}

// Tombol bahasa Indonesia/English. Wajib ada di login dan dashboard,
// jangan dihapus (perintah Ranupane 27 Des 2026).
function LanguageMenu() {
  const { lang, setLang, t } = useI18n()
  return (
    <DropdownMenu>
      <DropdownMenu.Trigger
        render={
          <Button variant="ghost" size="sm" icon={<TranslateIcon />} aria-label={t('header.language')} title={t('header.language')}>
            <span className="font-medium uppercase">{lang}</span>
          </Button>
        }
      />
      <DropdownMenu.Content>
        <DropdownMenu.RadioGroup value={lang} onValueChange={(v: Lang) => setLang(v)}>
          <DropdownMenu.Label>{t('header.language')}</DropdownMenu.Label>
          {LANGS.map((l) => (
            <DropdownMenu.RadioItem key={l.value} value={l.value} closeOnClick>
              {l.label}
              <DropdownMenu.RadioItemIndicator />
            </DropdownMenu.RadioItem>
          ))}
        </DropdownMenu.RadioGroup>
      </DropdownMenu.Content>
    </DropdownMenu>
  )
}

function UserMenu() {
  const { me, logout } = useAuth()
  const { t } = useI18n()
  const navigate = useNavigate()
  if (!me) return null
  const initial = (me.name || me.email).charAt(0).toUpperCase()
  return (
    <DropdownMenu>
      <DropdownMenu.Trigger render={
        <Button variant="ghost" size="sm" aria-label={t('header.account')}>
          <span className="grid size-6 place-items-center rounded-full bg-kumo-brand text-xs font-semibold text-white">{initial}</span>
          <span className="hidden max-w-40 truncate md:inline">{me.email}</span>
          <CaretDownIcon className="hidden md:block" />
        </Button>
      } />
      <DropdownMenu.Content>
        <DropdownMenu.Group>
          <DropdownMenu.Label>
            <span className="block">{me.name || t('header.account')}</span>
            <span className="block font-normal text-kumo-subtle">{me.email}</span>
          </DropdownMenu.Label>
        </DropdownMenu.Group>
        <DropdownMenu.Separator />
        <DropdownMenu.Item icon={UserCircleIcon} onClick={() => navigate('/settings')}>{t('nav.settings')}</DropdownMenu.Item>
        <DropdownMenu.Item icon={CreditCardIcon} onClick={() => navigate('/billing')}>{t('nav.billing')}</DropdownMenu.Item>
        <DropdownMenu.Item icon={WalletIcon} onClick={() => navigate('/saldo')}>{t('nav.balance')}</DropdownMenu.Item>
        <DropdownMenu.Separator />
        <DropdownMenu.Item icon={SignOutIcon} variant="danger" onClick={() => { logout(); navigate('/login') }}>{t('nav.logout')}</DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu>
  )
}

function PageLoader() {
  return <PageSkeleton />
}

export function AuthLayout() {
  return (
    <div className="flex min-h-dvh bg-kumo-recessed">
      <AuthInfoPanel />
      <div className="flex min-w-0 flex-1 flex-col border-kumo-hairline lg:border-l">
        <header className="flex h-[58px] items-center justify-end gap-1 px-4">
          <span className="mr-auto flex items-center gap-2 lg:hidden" aria-label="KukerHub">
            <AuthLogo />
            <span className="text-base font-extrabold tracking-[-0.035em] text-kumo-strong">Kuker<span className="text-kumo-brand">Hub</span></span>
          </span>
          <LanguageMenu />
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

interface NavItem { to: string; label: MessageKey; icon: ComponentType<{ className?: string }> }
const NAV: { label: MessageKey; items: NavItem[] }[] = [
  { label: 'nav.services', items: [
    { to: '/overview', label: 'nav.overview', icon: SquaresFourIcon },
    { to: '/order', label: 'nav.order', icon: PlusCircleIcon },
    { to: '/services', label: 'nav.myServices', icon: HardDrivesIcon },
    { to: '/domains', label: 'nav.domains', icon: GlobeIcon },
    { to: '/usage', label: 'nav.usage', icon: ChartLineUpIcon },
  ] },
  { label: 'nav.finance', items: [
    { to: '/billing', label: 'nav.billing', icon: CreditCardIcon },
    { to: '/saldo', label: 'nav.balance', icon: WalletIcon },
    { to: '/afiliasi', label: 'nav.affiliate', icon: ShareNetworkIcon },
  ] },
  { label: 'nav.account', items: [
    { to: '/support', label: 'nav.support', icon: LifebuoyIcon },
    { to: '/settings', label: 'nav.settings', icon: GearIcon },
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
  const { t } = useI18n()
  const { pathname } = useLocation()
  const { isMobile, toggleSidebar } = useSidebar()
  const group = NAV.find((g) => g.items.some((i) => isActive(pathname, i.to)))
  const page = group?.items.find((i) => isActive(pathname, i.to))
  return (
    <header className="sticky top-0 z-10 flex h-[58px] shrink-0 items-center gap-2 border-b border-kumo-line bg-kumo-base px-4">
      {isMobile && <Button variant="ghost" shape="square" size="sm" icon={<ListIcon />} aria-label={t('header.openMenu')} onClick={toggleSidebar} />}
      {isMobile && <Link to="/overview"><Logo compact /></Link>}
      {group && page && (
        <Breadcrumbs className="ml-1 hidden min-w-0 sm:flex">
          <Breadcrumbs.Link href={group.items[0].to}>{t(group.label)}</Breadcrumbs.Link>
          <Breadcrumbs.Separator />
          <Breadcrumbs.Current>{t(page.label)}</Breadcrumbs.Current>
        </Breadcrumbs>
      )}
      <div className="ml-auto flex items-center gap-1">
        <LanguageMenu />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  )
}

export function AppLayout() {
  const { t } = useI18n()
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
                  <Sidebar.GroupLabel>{t(g.label)}</Sidebar.GroupLabel>
                  <Sidebar.Menu>
                    {g.items.map((item) => (
                      <Sidebar.MenuButton key={item.to} href={item.to} icon={item.icon} tooltip={t(item.label)} active={isActive(pathname, item.to)} onMouseEnter={() => prefetchRoute(item.to)} onFocus={() => prefetchRoute(item.to)}>
                        {t(item.label)}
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

const loaders: Record<string, () => Promise<unknown>> = {
  '/overview': () => import('../pages/Overview'),
  '/order': () => import('../pages/Order'),
  '/services': () => import('../pages/Services'),
  '/domains': () => import('../pages/Services'),
  '/usage': () => import('../pages/Usage'),
  '/billing': () => import('../pages/Billing'),
  '/saldo': () => import('../pages/Wallet'),
  '/afiliasi': () => import('../pages/Affiliate'),
  '/support': () => import('../pages/Support'),
  '/settings': () => import('../pages/Settings'),
}
const done = new Set<string>()
/** Warm a lazy route chunk when its nav item is hovered/focused. */
export function prefetchRoute(path: string) {
  if (done.has(path) || !loaders[path]) return
  done.add(path)
  void loaders[path]()
}

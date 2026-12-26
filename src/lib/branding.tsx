import { useEffect } from 'react'

export const BRAND = {
  site_name: 'KukerHub',
  site_title: 'KukerHub — Dashboard Pelanggan',
  site_description: 'Pesan hosting, VPS NAT, dan VPS reguler. Bayar lewat QRIS.',
}

export function useBranding() {
  return BRAND
}

export function BrandingHead() {
  useEffect(() => {
    document.title = BRAND.site_title
    let desc = document.querySelector<HTMLMetaElement>("meta[name='description']")
    if (!desc) {
      desc = document.createElement('meta')
      desc.name = 'description'
      document.head.appendChild(desc)
    }
    desc.content = BRAND.site_description
  }, [])
  return null
}

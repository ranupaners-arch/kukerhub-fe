// Cached Intl instances: building a formatter per cell/call is wasteful.
const numberFmt = new Intl.NumberFormat('id-ID')
const dateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
const longDateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
const monthFmt = new Intl.DateTimeFormat('id-ID', { month: 'short' })

export const rp = (n: number) => 'Rp' + numberFmt.format(Number(n || 0))
export const tgl = (s?: string | null) =>
  s ? dateFmt.format(new Date(s.length === 10 ? s + 'T00:00:00' : s)) : '—'
export const tglPanjang = (iso?: string) => (iso ? longDateFmt.format(new Date(iso)) : '')
export const bulanSingkat = (period: string) => monthFmt.format(new Date(period + '-02'))
export const pct = (used: number, quota: number) => (quota ? Math.min(100, Math.round((used / quota) * 100)) : 0)

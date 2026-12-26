export const rp = (n: number) => 'Rp' + Number(n || 0).toLocaleString('id-ID')
export const tgl = (s?: string | null) =>
  s ? new Date(s.length === 10 ? s + 'T00:00:00' : s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
export const pct = (used: number, quota: number) => (quota ? Math.min(100, Math.round((used / quota) * 100)) : 0)

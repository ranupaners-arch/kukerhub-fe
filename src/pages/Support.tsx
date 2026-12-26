import { Button, Input, InputArea, Loader, Text } from '@cloudflare/kumo'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { ErrorBanner, PageHeader, Panel, StatusBadge } from '../components/ui'
import { api, post, type Ticket } from '../lib/api'
import { tgl } from '../lib/format'

function ReplyForm({ ticket }: { ticket: Ticket }) {
  const qc = useQueryClient()
  const [body, setBody] = useState('')
  const reply = useMutation({
    mutationFn: () => post<Ticket>(`/kukerhub/tickets/${ticket.id}/messages`, { body }),
    onSuccess: () => { setBody(''); qc.invalidateQueries({ queryKey: ['kukerhub-tickets'] }) },
  })
  const submit = (e: FormEvent) => { e.preventDefault(); reply.mutate() }
  return (
    <form onSubmit={submit} className="mt-3 space-y-2">
      <InputArea label="Balasan" value={body} onChange={(e) => setBody(e.target.value)} placeholder="Tulis balasan…" required minRows={2} />
      <ErrorBanner error={reply.error} />
      <Button type="submit" size="sm" variant="secondary" loading={reply.isPending}>Kirim balasan</Button>
    </form>
  )
}

export default function Support() {
  const qc = useQueryClient()
  const { data, error, isLoading } = useQuery({ queryKey: ['kukerhub-tickets'], queryFn: () => api<{ items: Ticket[] }>('/kukerhub/tickets') })
  const [f, setF] = useState({ subject: '', body: '' })
  const create = useMutation({
    mutationFn: () => post<Ticket>('/kukerhub/tickets', f),
    onSuccess: () => { setF({ subject: '', body: '' }); qc.invalidateQueries({ queryKey: ['kukerhub-tickets'] }) },
  })
  const submit = (e: FormEvent) => { e.preventDefault(); create.mutate() }
  if (isLoading) return <div className="grid min-h-[40vh] place-items-center"><Loader size="lg" /></div>
  if (error || !data) return <ErrorBanner error={error ?? new Error('Data tidak tersedia')} />
  return (
    <>
      <PageHeader title="Tiket Support" description="Tanya atau laporkan kendala layananmu." />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          {data.items.length ? data.items.map((t) => (
            <Panel key={t.id}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-kumo-strong">{t.subject}</span>
                <span className="ml-auto"><StatusBadge status={t.status} /></span>
              </div>
              <div className="mt-3 space-y-2">
                {t.messages.map((m, i) => (
                  <div key={i} className={`rounded-xl border border-kumo-hairline p-3 ${m.author === 'admin' ? 'bg-kumo-tint' : ''}`}>
                    <Text variant="secondary" size="xs">{m.author === 'admin' ? 'Tim KukerHub' : 'Saya'} · {tgl(m.created_at.slice(0, 10))}</Text>
                    <p className="mt-1 text-sm">{m.body}</p>
                  </div>
                ))}
              </div>
              <ReplyForm ticket={t} />
            </Panel>
          )) : <Panel><Text variant="secondary">Belum ada tiket.</Text></Panel>}
        </div>
        <form onSubmit={submit}>
          <Panel title="Buat tiket">
            <div className="space-y-4">
              <Input label="Subjek" required maxLength={160} value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} placeholder="Contoh: Domain belum mengarah" />
              <InputArea label="Isi pesan" required minRows={5} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} placeholder="Ceritakan kendalanya…" />
              <ErrorBanner error={create.error} />
              <Button type="submit" variant="primary" className="w-full" loading={create.isPending}>Kirim tiket</Button>
            </div>
          </Panel>
        </form>
      </div>
    </>
  )
}

import {Button, Input, InputArea, Text} from '@cloudflare/kumo'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { ErrorBanner, PageHeader, Panel, StatusBadge, PageSkeleton } from '../components/ui'
import { api, post, type Ticket } from '../lib/api'
import { tgl } from '../lib/format'

function ReplyForm({ ticket }: { ticket: Ticket }) {
  const qc = useQueryClient()
  const reply = useMutation({
    mutationFn: (body: string) => post<Ticket>(`/kukerhub/tickets/${ticket.id}/messages`, { body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['kukerhub-tickets'] }),
  })
  return (
    <form action={(fd) => reply.mutate(String(fd.get('body') ?? ''))} className="mt-3 space-y-2">
      <InputArea label="Balasan" name="body" placeholder="Tulis balasan…" required minRows={2} />
      <ErrorBanner error={reply.error} />
      <Button type="submit" size="sm" variant="secondary" loading={reply.isPending}>Kirim balasan</Button>
    </form>
  )
}

export default function Support() {
  const qc = useQueryClient()
  const { data, error, isLoading } = useQuery({ queryKey: ['kukerhub-tickets'], queryFn: ({ signal }) => api<{ items: Ticket[] }>('/kukerhub/tickets', { signal }) })
  const create = useMutation({
    mutationFn: (f: { subject: string; body: string }) => post<Ticket>('/kukerhub/tickets', f),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['kukerhub-tickets'] }),
  })
  if (isLoading) return <PageSkeleton />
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
        <form action={(fd) => create.mutate({ subject: String(fd.get('subject') ?? ''), body: String(fd.get('body') ?? '') })}>
          <Panel title="Buat tiket">
            <div className="space-y-4">
              <Input label="Subjek" name="subject" required maxLength={160} placeholder="Contoh: Domain belum mengarah" />
              <InputArea label="Isi pesan" name="body" required minRows={5} placeholder="Ceritakan kendalanya…" />
              <ErrorBanner error={create.error} />
              <Button type="submit" variant="primary" className="w-full" loading={create.isPending}>Kirim tiket</Button>
            </div>
          </Panel>
        </form>
      </div>
    </>
  )
}

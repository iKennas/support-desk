'use client';

import { useEffect, useState } from 'react';

type Ticket = {
  id: string;
  subject: string;
  body: string;
  requesterEmail: string;
  priority: string;
  status: string;
  assigneeId?: string;
  slaDueAt: string;
  slaBreached: boolean;
};

type Meta = { agents: { id: string; name: string }[]; kb: { id: string; title: string; body: string }[] };

export default function Home() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [meta, setMeta] = useState<Meta>({ agents: [], kb: [] });
  const [emails, setEmails] = useState<{ to: string; subject: string }[]>([]);

  async function refresh() {
    const [t, m, e] = await Promise.all([
      fetch('/api/tickets').then((r) => r.json()),
      fetch('/api/meta').then((r) => r.json()),
      fetch('/api/emails').then((r) => r.json()),
    ]);
    setTickets(t);
    setMeta(m);
    setEmails(e);
  }

  async function createTicket(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await fetch('/api/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject: fd.get('subject'),
        body: fd.get('body'),
        requesterEmail: fd.get('email'),
        priority: fd.get('priority'),
      }),
    });
    e.currentTarget.reset();
    refresh();
  }

  async function patch(id: string, data: object) {
    await fetch(`/api/tickets/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    refresh();
  }

  useEffect(() => { refresh(); }, []);

  return (
    <main style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginTop: '1rem' }}>
      <section>
        <h2>New ticket</h2>
        <form onSubmit={createTicket} style={{ display: 'grid', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <input name="subject" placeholder="Subject" required />
          <textarea name="body" placeholder="Description" required />
          <input name="email" type="email" placeholder="your@email.com" required />
          <select name="priority" defaultValue="medium">
            <option value="low">Low (72h SLA)</option>
            <option value="medium">Medium (48h)</option>
            <option value="high">High (24h)</option>
            <option value="urgent">Urgent (4h)</option>
          </select>
          <button type="submit">Submit ticket</button>
        </form>

        <h2>Queue</h2>
        {tickets.map((t) => (
          <article key={t.id} style={{ background: '#fff', padding: '1rem', borderRadius: 8, marginBottom: '0.75rem', border: t.slaBreached ? '2px solid #ef4444' : '1px solid #e2e8f0' }}>
            <strong>{t.subject}</strong>
            <span style={{ float: 'right', fontSize: '0.8rem', color: t.slaBreached ? '#ef4444' : '#64748b' }}>
              SLA: {new Date(t.slaDueAt).toLocaleString()} {t.slaBreached && '⚠ BREACHED'}
            </span>
            <p style={{ margin: '0.5rem 0' }}>{t.body}</p>
            <small>{t.requesterEmail} · {t.priority} · {t.status}</small>
            <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
              <select defaultValue={t.assigneeId ?? ''} onChange={(e) => patch(t.id, { assigneeId: e.target.value })}>
                <option value="">Unassigned</option>
                {meta.agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
              <button onClick={() => patch(t.id, { status: 'resolved' })}>Resolve</button>
            </div>
          </article>
        ))}
      </section>

      <aside>
        <h2>Knowledge base</h2>
        {meta.kb.map((a) => (
          <div key={a.id} style={{ background: '#fff', padding: '0.75rem', borderRadius: 8, marginBottom: '0.5rem' }}>
            <strong>{a.title}</strong>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem' }}>{a.body}</p>
          </div>
        ))}

        <h2>Email stub log</h2>
        <ul style={{ fontSize: '0.85rem', paddingLeft: '1.25rem' }}>
          {emails.slice(-5).reverse().map((em, i) => (
            <li key={i}>{em.to}: {em.subject}</li>
          ))}
        </ul>
      </aside>
    </main>
  );
}

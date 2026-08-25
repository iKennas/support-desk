import { describe, it, expect, beforeEach } from 'vitest';
import {
  createStore,
  createTicket,
  assignTicket,
  updateTicketStatus,
  listTickets,
} from './store';

describe('support desk store', () => {
  let store: ReturnType<typeof createStore>;

  beforeEach(() => {
    store = createStore();
  });

  it('creates ticket with SLA and email stub', () => {
    const ticket = createTicket(store, {
      subject: 'Login issue',
      body: 'Cannot sign in',
      requesterEmail: 'user@example.com',
      priority: 'urgent',
    });
    expect(ticket.status).toBe('open');
    expect(store.emails).toHaveLength(1);
    expect(store.emails[0].to).toBe('user@example.com');
  });

  it('assigns agent and resolves ticket', () => {
    const ticket = createTicket(store, {
      subject: 'Billing',
      body: 'Wrong charge',
      requesterEmail: 'a@b.com',
      priority: 'medium',
    });
    assignTicket(store, ticket.id, 'agt_default');
    updateTicketStatus(store, ticket.id, 'resolved');
    const listed = listTickets(store);
    expect(listed[0].assigneeId).toBe('agt_default');
    expect(store.emails.some((e) => e.subject.includes('Resolved'))).toBe(true);
  });
});

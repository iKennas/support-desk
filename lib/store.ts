export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TicketStatus = 'open' | 'pending' | 'resolved' | 'closed';

export interface Agent {
  id: string;
  name: string;
  email: string;
}

export interface Ticket {
  id: string;
  subject: string;
  body: string;
  requesterEmail: string;
  priority: Priority;
  status: TicketStatus;
  assigneeId?: string;
  createdAt: string;
  slaDueAt: string;
  slaBreached: boolean;
}

export interface KBArticle {
  id: string;
  title: string;
  body: string;
}

export interface EmailStub {
  id: string;
  to: string;
  subject: string;
  body: string;
  sentAt: string;
}

export interface DeskStore {
  agents: Map<string, Agent>;
  tickets: Map<string, Ticket>;
  kb: Map<string, KBArticle>;
  emails: EmailStub[];
}

const SLA_HOURS: Record<Priority, number> = {
  low: 72,
  medium: 48,
  high: 24,
  urgent: 4,
};

export function createStore(): DeskStore {
  const store: DeskStore = {
    agents: new Map(),
    tickets: new Map(),
    kb: new Map(),
    emails: [],
  };
  seedDefaults(store);
  return store;
}

let globalStore: DeskStore | null = null;

export function getStore(): DeskStore {
  if (!globalStore) globalStore = createStore();
  return globalStore;
}

export function resetStore(): void {
  globalStore = createStore();
}

function uid(p: string): string {
  return `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function seedDefaults(store: DeskStore) {
  const agent: Agent = { id: 'agt_default', name: 'Support Bot', email: 'support@example.com' };
  store.agents.set(agent.id, agent);
  store.kb.set('kb_reset', {
    id: 'kb_reset',
    title: 'How to reset your password',
    body: 'Click Forgot Password on the login page.',
  });
}

export function createTicket(
  store: DeskStore,
  data: Pick<Ticket, 'subject' | 'body' | 'requesterEmail' | 'priority'>
): Ticket {
  const hours = SLA_HOURS[data.priority];
  const due = new Date(Date.now() + hours * 3600_000);
  const ticket: Ticket = {
    id: uid('tkt'),
    ...data,
    status: 'open',
    createdAt: new Date().toISOString(),
    slaDueAt: due.toISOString(),
    slaBreached: false,
  };
  store.tickets.set(ticket.id, ticket);
  sendEmailStub(store, ticket.requesterEmail, `Ticket created: ${ticket.subject}`, 'We received your request.');
  return ticket;
}

export function assignTicket(store: DeskStore, ticketId: string, agentId: string): Ticket {
  const ticket = store.tickets.get(ticketId);
  const agent = store.agents.get(agentId);
  if (!ticket || !agent) throw new Error('Ticket or agent not found');
  ticket.assigneeId = agentId;
  store.tickets.set(ticketId, ticket);
  sendEmailStub(store, agent.email, `Assigned: ${ticket.subject}`, ticket.body);
  return ticket;
}

export function updateTicketStatus(
  store: DeskStore,
  ticketId: string,
  status: TicketStatus
): Ticket {
  const ticket = store.tickets.get(ticketId);
  if (!ticket) throw new Error('Ticket not found');
  ticket.status = status;
  refreshSla(ticket);
  store.tickets.set(ticketId, ticket);
  if (status === 'resolved') {
    sendEmailStub(store, ticket.requesterEmail, `Resolved: ${ticket.subject}`, 'Your ticket has been resolved.');
  }
  return ticket;
}

export function refreshSla(ticket: Ticket): void {
  if (ticket.status === 'resolved' || ticket.status === 'closed') return;
  ticket.slaBreached = new Date() > new Date(ticket.slaDueAt);
}

export function sendEmailStub(
  store: DeskStore,
  to: string,
  subject: string,
  body: string
): EmailStub {
  const email: EmailStub = {
    id: uid('eml'),
    to,
    subject,
    body,
    sentAt: new Date().toISOString(),
  };
  store.emails.push(email);
  return email;
}

export function listTickets(store: DeskStore): Ticket[] {
  return [...store.tickets.values()].map((t) => {
    refreshSla(t);
    return t;
  });
}

export function listKB(store: DeskStore): KBArticle[] {
  return [...store.kb.values()];
}

export function listAgents(store: DeskStore): Agent[] {
  return [...store.agents.values()];
}

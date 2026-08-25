import { NextResponse } from 'next/server';
import { createTicket, getStore, listTickets } from '@/lib/store';

export async function GET() {
  return NextResponse.json(listTickets(getStore()));
}

export async function POST(req: Request) {
  const body = await req.json();
  const ticket = createTicket(getStore(), {
    subject: body.subject,
    body: body.body,
    requesterEmail: body.requesterEmail,
    priority: body.priority ?? 'medium',
  });
  return NextResponse.json(ticket, { status: 201 });
}

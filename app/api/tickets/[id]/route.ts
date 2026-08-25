import { NextResponse } from 'next/server';
import { assignTicket, getStore, updateTicketStatus } from '@/lib/store';
import type { TicketStatus } from '@/lib/store';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json();
  try {
    if (body.assigneeId) {
      return NextResponse.json(assignTicket(getStore(), params.id, body.assigneeId));
    }
    if (body.status) {
      return NextResponse.json(
        updateTicketStatus(getStore(), params.id, body.status as TicketStatus)
      );
    }
    return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Error' },
      { status: 400 }
    );
  }
}

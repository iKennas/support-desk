import { NextResponse } from 'next/server';
import { getStore, listAgents, listKB } from '@/lib/store';

export async function GET() {
  return NextResponse.json({ agents: listAgents(getStore()), kb: listKB(getStore()) });
}

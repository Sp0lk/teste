import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const WEBHOOK_URL = process.env.WEBHOOK_URL;
    if (!WEBHOOK_URL) {
      return NextResponse.json({ error: 'Missing WEBHOOK_URL' }, { status: 500 });
    }

    const response = await fetch(WEBHOOK_URL, { cache: 'no-store' });
    if (!response.ok) throw new Error('Failed to fetch from Webhook.site');

    const json = await response.json();
    return NextResponse.json({ requests: json.data || [] });
  } catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
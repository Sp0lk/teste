import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const WEBHOOK_URL = process.env.WEBHOOK_URL;
    const response = await fetch(WEBHOOK_URL, { cache: 'no-store' });
    const json = await response.json();
    const requests = json.data || [];

    const stats = {
      clicks: 0,
      purchases: 0,
      ic: 0,
      revenue: 0
    };

    requests.forEach(req => {
      let q = req.query || {};
      let body = {};
      try { body = JSON.parse(req.content); } catch (e) {}
      const combined = { ...q, ...body };

      // Helpers
      const getVal = (keys) => {
        for(let k of keys) if(combined[k]) return combined[k];
        return null;
      };

      const isOrder = combined.order_id || (combined.amount && combined.email);
      const isEvent = combined.event || combined.event_name;
      const isClick = !isOrder && !isEvent && (combined.utm_source || combined.ref_id);

      if (isOrder) {
        stats.purchases++;
        stats.revenue += parseFloat(combined.amount || combined.value || 0) || 0;
      } else if (isEvent) {
        const evt = (combined.event || combined.event_name || '').toLowerCase();
        if (evt.includes('initiatecheckout')) stats.ic++;
        if (evt.includes('purchase')) {
           stats.purchases++;
           stats.revenue += parseFloat(combined.value || 0) || 0;
        }
      } else if (isClick) {
        stats.clicks++;
      }
    });

    return NextResponse.json(stats);
  } catch (error) {
    return NextResponse.json({ error: 'Error' }, { status: 500 });
  }
}
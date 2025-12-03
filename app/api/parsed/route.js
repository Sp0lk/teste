import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const WEBHOOK_URL = process.env.WEBHOOK_URL;
    const response = await fetch(WEBHOOK_URL, { cache: 'no-store' });
    const json = await response.json();
    const requests = json.data || [];

    const result = {
      campaigns: [],
      adsets: [],
      creatives: [],
      events: [],
      sales: [],
      raw: requests,
      stats: { clicks: 0, revenue: 0, ic: 0, purchases: 0 }
    };

    const maps = {
      campaign: new Map(),
      adset: new Map(),
      creative: new Map()
    };

    const getOrInit = (map, name) => {
      if (!map.has(name)) map.set(name, { name, clicks: 0, ic: 0, purchases: 0, revenue: 0 });
      return map.get(name);
    };

    requests.forEach(req => {
      let q = req.query || {};
      let body = {};
      try { body = JSON.parse(req.content); } catch (e) {}
      const combined = { ...q, ...body };

      const getVal = (keys) => {
        for (let k of keys) if (combined[k] && combined[k] !== 'null') return String(combined[k]);
        return null;
      };

      // Entities
      const campName = getVal(['utm_campaign', 'campaign_name', 'sub6']);
      const adsetName = getVal(['adset_name', 'adset', 'sub7']);
      const creatName = getVal(['ad_name', 'creative', 'creative_name', 'sub8']);

      // Classification
      let isClick = false, isIC = false, isPurchase = false;
      let revenue = 0;

      const orderId = getVal(['order_id']);
      const amount = parseFloat(getVal(['amount', 'value', 'price']) || '0');
      const eventName = getVal(['event', 'event_name']);

      if (orderId || (amount > 0 && getVal(['email']))) {
        // Sale
        isPurchase = true;
        revenue = amount;
        result.sales.push({
          timestamp: req.created_at,
          order_id: orderId || 'N/A',
          offer_name: getVal(['offer_name', 'offer']) || 'N/A',
          product_name: getVal(['product_name', 'product']) || 'N/A',
          amount: revenue,
          email: getVal(['email']) || 'N/A',
          clickid: getVal(['clickid', 'ref_id'])
        });
        result.stats.purchases++;
        result.stats.revenue += revenue;

      } else if (eventName) {
        // Event
        const evtObj = {
          timestamp: req.created_at,
          event_name: eventName,
          payload: combined,
          clickid: getVal(['clickid', 'ref_id'])
        };
        result.events.push(evtObj);
        
        const lower = eventName.toLowerCase();
        if (lower.includes('initiatecheckout')) {
          isIC = true;
          result.stats.ic++;
        } else if (lower.includes('purchase')) {
          isPurchase = true;
          result.stats.purchases++;
          // Optional: add pixel value to revenue if not duplicate
        }

      } else if (getVal(['utm_source', 'ref_id', 'sub2'])) {
        // Click
        isClick = true;
        result.stats.clicks++;
      }

      // Aggregation
      const updateEntity = (entity) => {
        if (isClick) entity.clicks++;
        if (isIC) entity.ic++;
        if (isPurchase) {
          entity.purchases++;
          entity.revenue += revenue;
        }
      };

      if (campName) updateEntity(getOrInit(maps.campaign, campName));
      if (adsetName) updateEntity(getOrInit(maps.adset, adsetName));
      if (creatName) updateEntity(getOrInit(maps.creative, creatName));
    });

    // Sort function
    const sorter = (a, b) => b.revenue - a.revenue || b.clicks - a.clicks;

    result.campaigns = Array.from(maps.campaign.values()).sort(sorter);
    result.adsets = Array.from(maps.adset.values()).sort(sorter);
    result.creatives = Array.from(maps.creative.values()).sort(sorter);

    return NextResponse.json(result);

  } catch (error) {
    return NextResponse.json({ error: 'Parse Error' }, { status: 500 });
  }
}
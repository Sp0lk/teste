
import { WEBHOOK_API_URL } from '../constants';
import { WebhookRequest, ParsedData, EntityStats } from '../types';

// Mock data for preview mode
const MOCK_DATA: { data: WebhookRequest[] } = {
  data: [
    {
      uuid: "mock-click-1",
      token_uuid: "token-1",
      created_at: "2023-10-27 10:30:00",
      updated_at: "2023-10-27 10:30:00",
      method: "GET",
      url: "https://webhook.site/...",
      ip: "127.0.0.1",
      headers: { "user-agent": "Mozilla/5.0" },
      query: { 
        utm_source: "tiktok", 
        utm_campaign: "Scale_Brasil", 
        sub6: "Scale_Brasil",
        adset_name: "Broad_Fem",
        sub7: "Broad_Fem",
        ad_name: "Video_UGC_01",
        sub8: "Video_UGC_01",
        ref_id: "clk_123" 
      },
      content: "",
      size: 0
    },
    {
      uuid: "mock-event-1",
      token_uuid: "token-1",
      created_at: "2023-10-27 10:32:00",
      updated_at: "2023-10-27 10:32:00",
      method: "POST",
      url: "https://webhook.site/...",
      ip: "127.0.0.1",
      headers: { "content-type": "application/json" },
      query: {},
      content: JSON.stringify({ 
        event: "InitiateCheckout", 
        campaign_name: "Scale_Brasil",
        adset_name: "Broad_Fem",
        creative_name: "Video_UGC_01",
        clickid: "clk_123"
      }),
      size: 100
    },
    {
      uuid: "mock-sale-1",
      token_uuid: "token-1",
      created_at: "2023-10-27 10:35:00",
      updated_at: "2023-10-27 10:35:00",
      method: "POST",
      url: "https://webhook.site/...",
      ip: "127.0.0.1",
      headers: { "content-type": "application/json" },
      query: {},
      content: JSON.stringify({ 
        order_id: "ORD-999", 
        amount: 197.50, 
        email: "client@test.com",
        offer_name: "Kit 3 Frascos",
        product_name: "HairGrowth",
        utm_campaign: "Scale_Brasil", // Sometimes passed back
        clickid: "clk_123"
      }),
      size: 150
    }
  ]
};

export const fetchRawRequests = async (): Promise<WebhookRequest[]> => {
  try {
    // Added no-store to prevent caching of old webhook data
    const response = await fetch(WEBHOOK_API_URL, { cache: 'no-store' });
    if (!response.ok) {
      console.warn("Using Mock Data due to CORS or Network Error");
      return MOCK_DATA.data;
    }
    const json = await response.json();
    return json.data || [];
  } catch (error) {
    console.warn("Using Mock Data due to Fetch Error", error);
    return MOCK_DATA.data;
  }
};

/**
 * Helpers to extract data safely
 */
const getVal = (obj: any, keys: string[]): string | null => {
  if (!obj) return null;
  for (const key of keys) {
    if (obj[key]) return String(obj[key]);
  }
  return null;
};

const getJSONBody = (content: string) => {
  try {
    return JSON.parse(content);
  } catch (e) {
    return null;
  }
};

/**
 * CORE PARSING LOGIC
 */
export const parseRequests = (requests: WebhookRequest[]): ParsedData => {
  const result: ParsedData = {
    campaigns: [],
    adsets: [],
    creatives: [],
    events: {
      all: [],
      initiate_checkout: [],
      purchase: [],
      view_content: []
    },
    sales: [],
    raw: requests,
    stats: {
      totalClicks: 0,
      totalRevenue: 0,
      totalIC: 0,
      totalPurchases: 0
    }
  };

  // Maps for aggregation
  const campaignMap = new Map<string, EntityStats>();
  const adsetMap = new Map<string, EntityStats>();
  const creativeMap = new Map<string, EntityStats>();

  const getOrInitStats = (map: Map<string, EntityStats>, name: string) => {
    if (!map.has(name)) {
      map.set(name, { id: name, name, clicks: 0, initiate_checkout: 0, purchases: 0, revenue: 0 });
    }
    return map.get(name)!;
  };

  requests.forEach(req => {
    const q = req.query || {};
    const body = getJSONBody(req.content);
    const combined = { ...q, ...body }; // Flatten query and body for easier searching

    // 1. Extract Entity Names
    const campaignName = getVal(combined, ['utm_campaign', 'campaign_name', 'sub6', 'campaign']);
    const adsetName = getVal(combined, ['adset_name', 'adset', 'sub7']);
    const creativeName = getVal(combined, ['ad_name', 'creative', 'creative_name', 'sub8']);

    // 2. Identify Type of Request
    let isClick = false;
    let isIC = false;
    let isPurchase = false;
    let revenue = 0;

    // Check for Event
    const eventNameRaw = getVal(combined, ['event', 'event_name']);
    
    // Check for Sale (Cartpanda specific or generic order)
    const orderId = getVal(combined, ['order_id']);
    const amountStr = getVal(combined, ['amount', 'value', 'price']);
    
    if (orderId || (amountStr && getVal(combined, ['email']))) {
      // It is a Sale
      isPurchase = true;
      revenue = parseFloat(amountStr || '0');
      
      result.sales.push({
        id: req.uuid,
        timestamp: req.created_at,
        order_id: orderId || 'N/A',
        offer_name: getVal(combined, ['offer_name', 'offer']) || 'N/A',
        product_name: getVal(combined, ['product_name', 'product']) || 'N/A',
        amount: revenue,
        email: getVal(combined, ['email']) || 'N/A',
        clickid: getVal(combined, ['clickid', 'ref_id']),
        raw_body: body || q
      });

    } else if (eventNameRaw) {
      // It is a Pixel Event
      const evtName = eventNameRaw;
      const evtObj = {
        id: req.uuid,
        timestamp: req.created_at,
        event_name: evtName,
        pixel_id: getVal(combined, ['pixel_id']),
        clickid: getVal(combined, ['clickid', 'ref_id']),
        payload: body || q
      };

      result.events.all.push(evtObj);

      if (evtName.toLowerCase().includes('initiatecheckout')) {
        isIC = true;
        result.events.initiate_checkout.push(evtObj);
      } else if (evtName.toLowerCase().includes('purchase')) {
        isPurchase = true;
        result.events.purchase.push(evtObj);
      } else if (evtName.toLowerCase().includes('viewcontent')) {
        result.events.view_content.push(evtObj);
      }

    } else if (getVal(q, ['utm_source', 'ref_id', 'sub2'])) {
      // It is likely a Click (RedTrack / UTMs)
      isClick = true;
      result.stats.totalClicks++;
    }

    // 3. Aggregate Stats
    if (campaignName && campaignName !== 'null') {
      const s = getOrInitStats(campaignMap, campaignName);
      if (isClick) s.clicks++;
      if (isIC) s.initiate_checkout++;
      if (isPurchase) { s.purchases++; s.revenue += revenue; }
    }

    if (adsetName && adsetName !== 'null') {
      const s = getOrInitStats(adsetMap, adsetName);
      if (isClick) s.clicks++;
      if (isIC) s.initiate_checkout++;
      if (isPurchase) { s.purchases++; s.revenue += revenue; }
    }

    if (creativeName && creativeName !== 'null') {
      const s = getOrInitStats(creativeMap, creativeName);
      if (isClick) s.clicks++;
      if (isIC) s.initiate_checkout++;
      if (isPurchase) { s.purchases++; s.revenue += revenue; }
    }

    // Global Stats update
    if (isIC) result.stats.totalIC++;
    if (isPurchase) {
      result.stats.totalPurchases++;
      result.stats.totalRevenue += revenue;
    }
  });

  // Convert Maps to Arrays
  result.campaigns = Array.from(campaignMap.values()).sort((a, b) => b.revenue - a.revenue || b.clicks - a.clicks);
  result.adsets = Array.from(adsetMap.values()).sort((a, b) => b.revenue - a.revenue || b.clicks - a.clicks);
  result.creatives = Array.from(creativeMap.values()).sort((a, b) => b.revenue - a.revenue || b.clicks - a.clicks);

  return result;
};

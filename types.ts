
export interface WebhookRequest {
  uuid: string;
  token_uuid: string;
  created_at: string;
  updated_at: string;
  method: string;
  url: string;
  ip: string;
  headers: Record<string, string | string[]>;
  query: Record<string, any>;
  content: string; // The raw body
  size: number;
}

export interface EntityStats {
  id: string; // The name (e.g., Campaign Name) acting as ID
  name: string;
  clicks: number;
  initiate_checkout: number;
  purchases: number;
  revenue: number;
}

export interface ParsedSale {
  id: string;
  timestamp: string;
  order_id: string;
  offer_name: string;
  product_name: string;
  amount: number;
  email: string;
  clickid?: string;
  raw_body: any;
}

export interface ParsedEvent {
  id: string;
  timestamp: string;
  event_name: string; // InitiateCheckout, Purchase, etc.
  pixel_id?: string;
  clickid?: string;
  payload: any;
}

export interface ParsedData {
  campaigns: EntityStats[];
  adsets: EntityStats[];
  creatives: EntityStats[];
  events: {
    all: ParsedEvent[];
    initiate_checkout: ParsedEvent[];
    purchase: ParsedEvent[];
    view_content: ParsedEvent[];
  };
  sales: ParsedSale[];
  raw: WebhookRequest[];
  stats: {
    totalClicks: number;
    totalRevenue: number;
    totalIC: number;
    totalPurchases: number;
  }
}

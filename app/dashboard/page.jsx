
'use client';

import React, { useEffect, useState } from 'react';
import { MousePointer2, ShoppingCart, Activity, DollarSign, Database, RefreshCw } from 'lucide-react';
import Card from '../../components/Card';
import SalesTable from '../../components/SalesTable';
import EventsTable from '../../components/EventsTable';
import RawTable from '../../components/RawTable';
import Table from '../../components/Table';

const MOCK_DATA = {
  campaigns: [
    { id: 'c1', name: 'Scale_Brasil_V2', clicks: 1250, ic: 45, purchases: 12, revenue: 2350.00 },
    { id: 'c2', name: 'Retargeting_Oferta', clicks: 300, ic: 20, purchases: 8, revenue: 1100.00 },
  ],
  adsets: [
    { id: 'a1', name: 'Broad_Fem_25+', clicks: 800, ic: 30, purchases: 9, revenue: 1800.00 },
    { id: 'a2', name: 'Interests_Beauty', clicks: 450, ic: 15, purchases: 3, revenue: 550.00 },
  ],
  creatives: [
    { id: 'cr1', name: 'Video_UGC_Depoimento_01', clicks: 600, ic: 25, purchases: 8, revenue: 1600.00 },
    { id: 'cr2', name: 'Static_AntesDepois', clicks: 400, ic: 10, purchases: 2, revenue: 350.00 },
  ],
  events: [
    { id: 'e1', timestamp: new Date().toISOString(), event_name: 'InitiateCheckout', payload: { content_ids: ['123'], value: 99 }, clickid: 'clk_001' },
    { id: 'e2', timestamp: new Date(Date.now() - 100000).toISOString(), event_name: 'Purchase', payload: { value: 197, currency: 'BRL' }, clickid: 'clk_002' },
    { id: 'e3', timestamp: new Date(Date.now() - 200000).toISOString(), event_name: 'ViewContent', payload: { page: 'landing' }, clickid: 'clk_003' },
  ],
  sales: [
    { id: 's1', timestamp: new Date().toISOString(), order_id: 'ORD-9882', offer_name: 'Kit 3 Frascos', product_name: 'HairGrowth', amount: 197.90, email: 'cliente@email.com', clickid: 'clk_002' },
    { id: 's2', timestamp: new Date(Date.now() - 5000000).toISOString(), order_id: 'ORD-9881', offer_name: 'Kit 1 Frasco', product_name: 'HairGrowth', amount: 97.90, email: 'teste@email.com', clickid: 'clk_005' },
  ],
  raw: [
    { uuid: 'req-1', method: 'POST', created_at: new Date().toISOString(), headers: {}, query: { utm_source: 'tiktok' }, content: '{"event": "Purchase"}' }
  ],
  stats: {
    clicks: 1550,
    ic: 65,
    purchases: 20,
    revenue: 3450.00
  }
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [isMock, setIsMock] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/parsed');
      
      // Check if response is JSON (API exists)
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType || !contentType.includes("application/json")) {
        throw new Error("API not available (Preview Mode)");
      }

      const json = await res.json();
      setData(json);
      setIsMock(false);
    } catch (e) {
      console.warn("Using Mock Data due to:", e.message);
      setData(MOCK_DATA);
      setIsMock(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (!data) return <div className="p-10 text-center text-slate-500 font-sans">Carregando Dashboard...</div>;

  return (
    <div className="min-h-screen bg-slate-100 pb-20 font-sans">
      {isMock && (
        <div className="bg-amber-100 border-b border-amber-200 px-4 py-2 text-center text-xs text-amber-800 font-medium">
          ⚠️ Modo Preview: Exibindo dados simulados. A API funcionará corretamente após o deploy no Vercel.
        </div>
      )}
      
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Database className="text-blue-600" /> TikTok Ads Tracker
          </h1>
          <div className="flex gap-2">
            <button 
              onClick={() => setActiveTab('overview')} 
              className={`px-3 py-1.5 rounded text-sm font-medium ${activeTab === 'overview' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              Visão Geral
            </button>
            <button 
              onClick={() => setActiveTab('raw')} 
              className={`px-3 py-1.5 rounded text-sm font-medium ${activeTab === 'raw' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              Logs Brutos
            </button>
            <button onClick={fetchData} disabled={loading} className="p-2 rounded hover:bg-slate-100 text-slate-600">
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* KPI CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card title="Cliques" value={data.stats.clicks} icon={MousePointer2} color="blue" />
          <Card title="Checkout (IC)" value={data.stats.ic} icon={ShoppingCart} color="orange" />
          <Card title="Compras" value={data.stats.purchases} icon={Activity} color="green" />
          <Card title="Receita" value={`R$ ${data.stats.revenue.toFixed(2)}`} icon={DollarSign} color="purple" />
        </div>

        {activeTab === 'overview' ? (
          <div className="space-y-8">
            <SalesTable sales={data.sales} />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Table 
                title="Top Campanhas" 
                icon="📢"
                data={data.campaigns} 
                columns={[
                  { header: 'Nome', key: 'name', className: 'font-bold' },
                  { header: 'Cliques', key: 'clicks', className: 'text-right' },
                  { header: 'Vendas', key: 'purchases', className: 'text-right font-bold text-green-600' },
                  { header: 'Receita', key: 'revenue', className: 'text-right', render: (r) => `R$ ${r.revenue.toFixed(2)}` }
                ]}
              />
              <Table 
                title="Top Criativos" 
                icon="🎨"
                data={data.creatives} 
                columns={[
                  { header: 'Nome', key: 'name' },
                  { header: 'Cliques', key: 'clicks', className: 'text-right' },
                  { header: 'Vendas', key: 'purchases', className: 'text-right font-bold text-green-600' },
                  { header: 'Receita', key: 'revenue', className: 'text-right', render: (r) => `R$ ${r.revenue.toFixed(2)}` }
                ]}
              />
            </div>

            <EventsTable events={data.events} />
          </div>
        ) : (
          <RawTable requests={data.raw} />
        )}
      </main>
    </div>
  );
}

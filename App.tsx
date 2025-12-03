
import React, { useEffect, useState } from 'react';
import { 
  LayoutDashboard, 
  Database, 
  Server,
  RefreshCw,
  MousePointer2,
  ShoppingCart,
  Activity,
  Archive,
  AlertTriangle,
  DollarSign,
  TrendingUp
} from 'lucide-react';

import StatCard from './components/StatCard';
import ParsedTables from './components/ParsedTables';
import RawTable from './components/RawTable';
import NextJsInstructions from './components/NextJsInstructions';

import { fetchRawRequests, parseRequests } from './services/dataService';
import { WebhookRequest, ParsedData } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'raw' | 'code'>('overview');
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isMock, setIsMock] = useState(false);

  // Data
  const [rawRequests, setRawRequests] = useState<WebhookRequest[]>([]);
  const [parsedData, setParsedData] = useState<ParsedData>({ 
    campaigns: [], 
    adsets: [], 
    creatives: [], 
    events: { all: [], initiate_checkout: [], purchase: [], view_content: [] }, 
    sales: [], 
    raw: [],
    stats: { totalClicks: 0, totalRevenue: 0, totalIC: 0, totalPurchases: 0 }
  });

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Fetch RAW data
      const raw = await fetchRawRequests();
      
      // Check if mock
      if (raw.length > 0 && (raw[0].uuid === 'mock-1' || raw[0].uuid === 'mock-click-1')) {
        setIsMock(true);
      } else {
        setIsMock(false);
      }

      setRawRequests(raw);

      // 2. Parse data
      const parsed = parseRequests(raw);
      setParsedData(parsed);

      setLastUpdated(new Date());
    } catch (e) {
      console.error("Critical error loading data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 pb-20 font-sans">
      
      {/* Preview Warning */}
      {isMock && (
        <div className="bg-amber-100 border-b border-amber-200 px-4 py-3 text-center text-sm text-amber-900 flex items-center justify-center gap-2">
          <AlertTriangle size={16} />
          <span>
            <strong>Modo Preview:</strong> Exibindo dados de exemplo. O Webhook.site real será conectado após o deploy no Vercel.
          </span>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-slate-900 text-white p-2 rounded-lg">
                <Database size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">Ads Dashboard</h1>
                <p className="text-xs text-slate-500">Analytics & Pixel Tracker</p>
              </div>
            </div>
            
            {/* Nav Tabs */}
            <div className="flex items-center bg-slate-100 p-1 rounded-lg">
              <button 
                onClick={() => setActiveTab('overview')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'overview' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
              >
                <LayoutDashboard size={16} />
                Dashboard
              </button>
              <button 
                onClick={() => setActiveTab('raw')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'raw' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
              >
                <Archive size={16} />
                Logs Brutos
              </button>
              <button 
                onClick={() => setActiveTab('code')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'code' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
              >
                <Server size={16} />
                Deploy
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Controls */}
        <div className="flex justify-between items-center mb-6">
          <div className="text-sm text-slate-500">
            {lastUpdated && <span>Última sincronização: {lastUpdated.toLocaleTimeString()}</span>}
          </div>
          <button 
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded border border-slate-300 shadow-sm transition-all hover:bg-slate-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            {loading ? 'Sincronizando...' : 'Atualizar Agora'}
          </button>
        </div>

        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <StatCard title="Cliques Totais" value={parsedData.stats.totalClicks} icon={MousePointer2} color="blue" />
              <StatCard title="Initiate Checkout" value={parsedData.stats.totalIC} icon={ShoppingCart} color="orange" />
              <StatCard title="Compras (Pixel)" value={parsedData.stats.totalPurchases} icon={Activity} color="green" />
              <StatCard title="Vendas (Cartpanda)" value={parsedData.sales.length} icon={Database} color="green" />
              <StatCard title="Receita Total" value={`R$ ${parsedData.stats.totalRevenue.toFixed(2)}`} icon={DollarSign} color="purple" />
            </div>

            {/* Main Data Tables */}
            <ParsedTables data={parsedData} />
          </div>
        )}

        {activeTab === 'raw' && (
          <div>
            <RawTable requests={rawRequests} />
          </div>
        )}

        {activeTab === 'code' && (
           <NextJsInstructions />
        )}

      </main>
    </div>
  );
}

export default App;

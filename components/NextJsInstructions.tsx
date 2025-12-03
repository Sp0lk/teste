
import React from 'react';
import { FileCode, Copy, Check, Terminal, Info } from 'lucide-react';

const NextJsInstructions: React.FC = () => {
  const [copied, setCopied] = React.useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const codeFiles = [
    {
      name: 'app/api/webhook/route.js',
      description: 'Fetch de dados brutos do Webhook.site.',
      code: `import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const WEBHOOK_URL = process.env.WEBHOOK_URL;
    const response = await fetch(WEBHOOK_URL, { cache: 'no-store' });
    
    if (!response.ok) throw new Error('Failed to fetch');

    const json = await response.json();
    return NextResponse.json({ requests: json.data || [] });
  } catch (error) {
    return NextResponse.json({ error: 'Fetch failed' }, { status: 500 });
  }
}`
    },
    {
      name: 'app/api/parsed/route.js',
      description: 'Lógica avançada de extração de Campanhas, Adsets, Criativos e Vendas.',
      code: `import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const WEBHOOK_URL = process.env.WEBHOOK_URL;
    const response = await fetch(WEBHOOK_URL, { cache: 'no-store' });
    const json = await response.json();
    const requests = json.data || [];

    const result = {
      campaigns: [], adsets: [], creatives: [],
      events: { all: [], initiate_checkout: [], purchase: [] },
      sales: [], stats: { totalClicks: 0, totalRevenue: 0 }
    };

    const campaignMap = new Map();

    const getVal = (obj, keys) => {
      if (!obj) return null;
      for (const key of keys) if (obj[key]) return String(obj[key]);
      return null;
    };

    requests.forEach(req => {
      let content = {};
      try { content = JSON.parse(req.content); } catch (e) {}
      const combined = { ...req.query, ...content };

      const campaign = getVal(combined, ['utm_campaign', 'campaign_name', 'sub6']);
      const isPurchase = combined.event === 'Purchase' || combined.order_id;
      
      // Lógica de Agregação simplificada para exemplo
      if (campaign) {
        if (!campaignMap.has(campaign)) campaignMap.set(campaign, { name: campaign, clicks: 0, sales: 0 });
        const c = campaignMap.get(campaign);
        if (isPurchase) c.sales++; else c.clicks++;
      }
      
      // (Adicione aqui a lógica completa igual ao dataService.ts do frontend)
    });

    result.campaigns = Array.from(campaignMap.values());

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: 'Parse failed' }, { status: 500 });
  }
}`
    }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 text-slate-300 p-6 rounded-lg">
        <h3 className="text-white text-lg font-semibold flex items-center gap-2 mb-4">
          <Terminal size={20} />
          Instruções de Deploy (Vercel)
        </h3>
        <p className="mb-4 text-sm">
          Este projeto usa API Routes do Next.js para processar os dados server-side.
        </p>
        
        <div className="bg-amber-900/30 border border-amber-700/50 p-3 rounded mb-4 text-xs text-amber-200 flex gap-2">
            <Info size={16} className="shrink-0 mt-0.5" />
            <span>
                <strong>Atenção:</strong> Configure a variável <code>WEBHOOK_URL</code> no Vercel usando a URL da API (Token), que lista todas as requisições.
            </span>
        </div>

        <div className="p-3 bg-slate-800 rounded border border-slate-700 text-xs font-mono mb-6 overflow-x-auto">
          WEBHOOK_URL="https://webhook.site/token/74c65430-0c01-472e-b663-6d3bc2a3d88f/requests?sorting=newest"
        </div>
      </div>

      {codeFiles.map((file) => (
        <div key={file.name} className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
          <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <FileCode size={16} className="text-slate-500" />
              <span className="font-mono text-sm font-semibold text-slate-700">{file.name}</span>
            </div>
            <button
              onClick={() => copyToClipboard(file.code, file.name)}
              className="p-1.5 hover:bg-slate-200 rounded transition-colors text-slate-500 hover:text-slate-700"
            >
              {copied === file.name ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
            </button>
          </div>
          <div className="p-4 bg-slate-50 overflow-x-auto">
            <pre className="text-xs font-mono text-slate-700 leading-relaxed whitespace-pre">
              {file.code}
            </pre>
          </div>
        </div>
      ))}
    </div>
  );
};

export default NextJsInstructions;

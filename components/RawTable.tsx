
import React, { useState } from 'react';
import { WebhookRequest } from '../types';
import { ChevronDown, ChevronRight, Code, Globe } from 'lucide-react';

interface RawTableProps {
  requests: WebhookRequest[];
}

const RawTable: React.FC<RawTableProps> = ({ requests }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Globe size={20} className="text-slate-500" />
          Log Bruto (Todas as Requisições)
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Mostrando as últimas {requests.length} requisições diretamente do Webhook.site
        </p>
      </div>
      <div className="divide-y divide-slate-200">
        {requests.length === 0 ? (
           <div className="p-8 text-center text-slate-500">Nenhuma requisição encontrada.</div>
        ) : (
          requests.map((req) => <RawRequestRow key={req.uuid} req={req} />)
        )}
      </div>
    </div>
  );
};

const RawRequestRow: React.FC<{ req: WebhookRequest }> = ({ req }) => {
  const [expanded, setExpanded] = useState(false);
  
  const isPost = req.method === 'POST' || req.method === 'PUT';
  const methodColor = isPost ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700';

  return (
    <div className="text-sm">
      <div 
        onClick={() => setExpanded(!expanded)}
        className="px-6 py-3 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-4">
          {expanded ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronRight size={16} className="text-slate-400" />}
          <span className={`px-2 py-0.5 rounded text-xs font-bold ${methodColor} w-16 text-center`}>
            {req.method}
          </span>
          <span className="text-slate-600 font-mono text-xs">{req.created_at}</span>
          <span className="text-slate-800 font-medium truncate max-w-[200px] md:max-w-md">
             {Object.keys(req.query).length > 0 ? 'Query Params Detectados' : (req.content ? 'Payload Detectado' : 'Requisição Vazia')}
          </span>
        </div>
        <span className="text-xs text-slate-400 font-mono hidden md:block">{req.uuid.split('-')[0]}...</span>
      </div>
      
      {expanded && (
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
             <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Query & Headers</h4>
             <div className="bg-white p-3 rounded border border-slate-200 font-mono text-xs text-slate-600 overflow-x-auto h-full max-h-60 overflow-y-auto">
               <div className="mb-2">
                 <span className="font-bold text-slate-800">IP:</span> {req.ip}
               </div>
               {Object.keys(req.query).length > 0 && (
                 <div className="mb-2">
                   <div className="font-bold text-slate-800 mb-1">Query Params:</div>
                   <pre>{JSON.stringify(req.query, null, 2)}</pre>
                 </div>
               )}
               <div className="font-bold text-slate-800 mb-1">Headers:</div>
               <pre>{JSON.stringify(req.headers, null, 2)}</pre>
             </div>
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Conteúdo do Body (Payload)</h4>
            <div className="bg-slate-900 text-slate-300 p-3 rounded border border-slate-800 font-mono text-xs overflow-x-auto h-full max-h-60 overflow-y-auto">
              <pre>
                {req.content 
                  ? (isValidJson(req.content) ? JSON.stringify(JSON.parse(req.content), null, 2) : req.content) 
                  : <span className="text-slate-500 opacity-50">// Body vazio</span>}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function isValidJson(str: string) {
  try {
    JSON.parse(str);
    return true;
  } catch (e) {
    return false;
  }
}

export default RawTable;

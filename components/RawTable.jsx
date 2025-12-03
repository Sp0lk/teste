import React from 'react';
import { ChevronRight } from 'lucide-react';

export default function RawTable({ requests }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
        <h3 className="text-lg font-bold text-slate-800">Log Bruto</h3>
      </div>
      <div className="divide-y divide-slate-200">
        {requests.map((req, idx) => (
          <details key={idx} className="group">
            <summary className="flex items-center justify-between px-6 py-3 cursor-pointer hover:bg-slate-50">
              <div className="flex items-center gap-3">
                <ChevronRight size={16} className="text-slate-400 group-open:rotate-90 transition-transform" />
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${req.method === 'POST' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                  {req.method}
                </span>
                <span className="text-slate-600 font-mono text-xs">{req.created_at}</span>
              </div>
              <span className="text-xs text-slate-400 font-mono hidden md:block">{req.uuid}</span>
            </summary>
            <div className="px-6 py-4 bg-slate-50 text-xs font-mono grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <strong className="block mb-2 text-slate-500">HEADERS & QUERY</strong>
                <pre className="bg-white p-2 rounded border border-slate-200 overflow-x-auto">
                  {JSON.stringify({ headers: req.headers, query: req.query }, null, 2)}
                </pre>
              </div>
              <div>
                <strong className="block mb-2 text-slate-500">BODY</strong>
                <pre className="bg-slate-900 text-slate-300 p-2 rounded border border-slate-800 overflow-x-auto">
                  {req.content || "// Empty Body"}
                </pre>
              </div>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
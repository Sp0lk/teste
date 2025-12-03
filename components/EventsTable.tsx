
import React from 'react';
import { ParsedEvent } from '../types';
import { Activity } from 'lucide-react';

interface EventsTableProps {
  events: ParsedEvent[];
}

const EventsTable: React.FC<EventsTableProps> = ({ events }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden mb-8">
      <div className="px-6 py-4 border-b border-slate-200 bg-purple-50 flex items-center gap-2">
        <Activity className="text-purple-600" size={20} />
        <h3 className="text-lg font-bold text-purple-800">Feed de Eventos (Pixel)</h3>
      </div>
      <div className="overflow-x-auto max-h-[400px]">
        <table className="min-w-full divide-y divide-slate-200 relative">
          <thead className="bg-slate-50 sticky top-0">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Data</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Evento</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Payload Detalhado</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Ref/Click ID</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {events.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                  Nenhum evento de pixel recebido.
                </td>
              </tr>
            ) : (
              events.map((evt) => (
                <tr key={evt.id} className="hover:bg-purple-50/30 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {evt.timestamp}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      evt.event_name === 'Purchase' ? 'bg-green-100 text-green-700' :
                      evt.event_name === 'InitiateCheckout' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      {evt.event_name}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-mono max-w-xs truncate">
                    {JSON.stringify(evt.payload)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-slate-400 font-mono text-xs">
                    {evt.clickid || '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EventsTable;

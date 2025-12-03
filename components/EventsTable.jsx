import React from 'react';
import Table from './Table';

export default function EventsTable({ events }) {
  const columns = [
    { 
      header: 'Data', 
      key: 'timestamp',
      render: (row) => new Date(row.timestamp).toLocaleString()
    },
    { 
      header: 'Evento', 
      key: 'event_name',
      render: (row) => (
        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
          row.event_name === 'Purchase' ? 'bg-green-100 text-green-700' :
          row.event_name === 'InitiateCheckout' ? 'bg-yellow-100 text-yellow-700' :
          'bg-slate-100 text-slate-600'
        }`}>
          {row.event_name}
        </span>
      )
    },
    { 
      header: 'Payload (Resumo)', 
      key: 'payload',
      render: (row) => (
        <span className="text-xs font-mono text-slate-500 block max-w-xs truncate">
          {JSON.stringify(row.payload)}
        </span>
      )
    },
    { header: 'Click ID', key: 'clickid', className: 'text-right text-xs text-slate-400 font-mono' }
  ];

  return <Table title="Feed de Eventos (Pixel)" icon="⚡" columns={columns} data={events} />;
}
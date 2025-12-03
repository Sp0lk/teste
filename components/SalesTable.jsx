import React from 'react';
import Table from './Table';

export default function SalesTable({ sales }) {
  const columns = [
    { 
      header: 'Data', 
      key: 'timestamp',
      render: (row) => new Date(row.timestamp).toLocaleString() 
    },
    { header: 'Order ID', key: 'order_id', className: 'font-mono' },
    { header: 'Oferta', key: 'offer_name' },
    { header: 'Email', key: 'email' },
    { 
      header: 'Valor', 
      key: 'amount', 
      className: 'text-right font-bold text-green-600',
      render: (row) => `R$ ${row.amount.toFixed(2)}`
    },
    { header: 'Click ID', key: 'clickid', className: 'text-right text-xs text-slate-400 font-mono' }
  ];

  return <Table title="Últimas Vendas (Cartpanda)" icon="🛍️" columns={columns} data={sales} />;
}
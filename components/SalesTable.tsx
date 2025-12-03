
import React from 'react';
import { ParsedSale } from '../types';
import { ShoppingBag } from 'lucide-react';

interface SalesTableProps {
  sales: ParsedSale[];
}

const SalesTable: React.FC<SalesTableProps> = ({ sales }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden mb-8">
      <div className="px-6 py-4 border-b border-slate-200 bg-green-50 flex items-center gap-2">
        <ShoppingBag className="text-green-600" size={20} />
        <h3 className="text-lg font-bold text-green-800">Últimas Vendas</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Data</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Order ID</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Oferta / Produto</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Email</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Valor</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Click ID</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {sales.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                  Nenhuma venda registrada.
                </td>
              </tr>
            ) : (
              sales.map((sale) => (
                <tr key={sale.id} className="hover:bg-green-50/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {new Date(sale.timestamp).toLocaleTimeString()} <span className="text-xs text-slate-400">{new Date(sale.timestamp).toLocaleDateString()}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-800">
                    #{sale.order_id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                    <div className="font-medium">{sale.offer_name}</div>
                    <div className="text-xs text-slate-500">{sale.product_name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {sale.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-bold text-green-600">
                    R$ {sale.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-slate-400 font-mono text-xs">
                    {sale.clickid || '-'}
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

export default SalesTable;

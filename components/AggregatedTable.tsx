
import React from 'react';
import { EntityStats } from '../types';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface AggregatedTableProps {
  title: string;
  data: EntityStats[];
  type: 'campaign' | 'adset' | 'creative';
}

const AggregatedTable: React.FC<AggregatedTableProps> = ({ title, data, type }) => {
  
  const getIcon = () => {
    switch (type) {
      case 'campaign': return '📢';
      case 'adset': return '🎯';
      case 'creative': return '🎨';
      default: return '📊';
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden mb-8">
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-800">
          {getIcon()} {title}
        </h3>
        <span className="text-xs text-slate-500 bg-white border border-slate-200 px-2 py-1 rounded-full">
          Top {data.length}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Nome</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Cliques</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Checkout (IC)</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Vendas</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Receita</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">ROAS (Est.)</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {data.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-slate-400 italic">
                  Nenhum dado atribuído a {type}s encontrado ainda.
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                    {item.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-slate-600">
                    {item.clicks}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-slate-600">
                    {item.initiate_checkout}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-bold text-green-600">
                    {item.purchases}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-slate-600">
                    R$ {item.revenue.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                    {/* Fake generic calculation for ROAS visual */}
                    {item.revenue > 0 ? (
                      <span className="text-green-600 font-bold flex items-center justify-end gap-1">
                        <TrendingUp size={14} /> {(item.revenue / (item.clicks * 1.5 || 1)).toFixed(2)}x
                      </span>
                    ) : (
                      <span className="text-slate-300 flex items-center justify-end gap-1">
                        <Minus size={14} /> -
                      </span>
                    )}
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

export default AggregatedTable;

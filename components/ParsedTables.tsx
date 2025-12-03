
import React from 'react';
import { ParsedData } from '../types';
import AggregatedTable from './AggregatedTable';
import SalesTable from './SalesTable';
import EventsTable from './EventsTable';

interface ParsedTablesProps {
  data: ParsedData;
}

const ParsedTables: React.FC<ParsedTablesProps> = ({ data }) => {
  return (
    <div className="space-y-8">
      {/* Sales Section */}
      <SalesTable sales={data.sales} />

      {/* Aggregated Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <AggregatedTable title="Top Campanhas" data={data.campaigns} type="campaign" />
        <AggregatedTable title="Top Criativos" data={data.creatives} type="creative" />
      </div>
      <AggregatedTable title="Performance por Conjunto (Adset)" data={data.adsets} type="adset" />

      {/* Events Log */}
      <EventsTable events={data.events.all} />
    </div>
  );
};

export default ParsedTables;

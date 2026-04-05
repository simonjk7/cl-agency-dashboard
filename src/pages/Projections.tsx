import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine, ComposedChart, Bar, Area } from 'recharts';
import { useAgency } from '../context/AgencyContext';
import { useProjections } from '../hooks/useProjections';
import { Input } from '../components/ui/Input';

export function Projections() {
  const { data } = useAgency();
  const [scenarioClients, setScenarioClients] = useState(0);
  const [scenarioRetainer, setScenarioRetainer] = useState(5000);

  const projections = useProjections({
    clients: data.clients,
    contractors: data.contractors,
    fixedCosts: data.fixedCosts,
  });

  // Combine historical and projected data
  const combinedData = [
    ...projections.historicalSnapshots.map(s => ({ ...s, type: 'historical' })),
    ...projections.projectionSnapshots.map(s => ({ ...s, type: 'projected' })),
  ];

  // Apply scenario adjustments to projections
  const scenarioData = projections.projectionSnapshots.map(s => ({
    ...s,
    scenarioRevenue: s.revenue + (scenarioClients * scenarioRetainer),
    scenarioProfit: s.profit + (scenarioClients * scenarioRetainer),
    scenarioMargin: s.revenue + (scenarioClients * scenarioRetainer) > 0
      ? ((s.profit + (scenarioClients * scenarioRetainer)) / (s.revenue + (scenarioClients * scenarioRetainer))) * 100
      : 0,
  }));

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatShortCurrency = (value: number) => {
    if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}k`;
    }
    return `$${value}`;
  };

  // Calculate scenario impact
  const additionalRevenue = scenarioClients * scenarioRetainer;
  const projectedAnnualRevenue = projections.projectionSnapshots.reduce((sum, s) => sum + s.revenue, 0);
  const scenarioAnnualRevenue = projectedAnnualRevenue + (additionalRevenue * 12);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Projections</h1>
        <p className="text-gray-500 mt-1">12-month forward outlook and scenario modeling</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Current Monthly Revenue</p>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(projections.currentRevenue)}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Projected Annual Revenue</p>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(projectedAnnualRevenue)}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Break-even Revenue</p>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(projections.breakEvenRevenue)}/mo</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-500">Current Margin</p>
          <p className={`text-2xl font-bold ${projections.currentMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {projections.currentMargin.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Revenue Projection Chart */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">12-Month Revenue Projection</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={combinedData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: '#6b7280' }}
                tickLine={false}
                axisLine={{ stroke: '#e5e7eb' }}
              />
              <YAxis
                tickFormatter={formatShortCurrency}
                tick={{ fontSize: 12, fill: '#6b7280' }}
                tickLine={false}
                axisLine={{ stroke: '#e5e7eb' }}
              />
              <Tooltip
                formatter={(value: number, name: string) => [
                  formatCurrency(value),
                  name === 'revenue' ? 'Revenue' : name === 'costs' ? 'Costs' : 'Profit'
                ]}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <ReferenceLine y={projections.breakEvenRevenue} stroke="#f59e0b" strokeDasharray="5 5" label="Break-even" />
              <Bar dataKey="revenue" name="Revenue" fill="#3b82f6" opacity={0.8} />
              <Line type="monotone" dataKey="costs" name="Costs" stroke="#ef4444" strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Profit Projection Chart */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Profit Projection</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={combinedData}>
              <defs>
                <linearGradient id="profitGradientPos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: '#6b7280' }}
                tickLine={false}
                axisLine={{ stroke: '#e5e7eb' }}
              />
              <YAxis
                tickFormatter={formatShortCurrency}
                tick={{ fontSize: 12, fill: '#6b7280' }}
                tickLine={false}
                axisLine={{ stroke: '#e5e7eb' }}
              />
              <Tooltip
                formatter={(value: number) => [formatCurrency(value), 'Profit']}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                }}
              />
              <ReferenceLine y={0} stroke="#374151" strokeWidth={1} />
              <Area
                type="monotone"
                dataKey="profit"
                stroke="#10b981"
                strokeWidth={2}
                fill="url(#profitGradientPos)"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Scenario Modeling */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Scenario Modeling</h3>
        <p className="text-gray-500 mb-6">See how adding new clients would impact your projections</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Input
            label="Additional Clients"
            type="number"
            min="0"
            value={scenarioClients.toString()}
            onChange={(e) => setScenarioClients(parseInt(e.target.value) || 0)}
          />
          <Input
            label="Average Retainer ($)"
            type="number"
            min="0"
            step="500"
            value={scenarioRetainer.toString()}
            onChange={(e) => setScenarioRetainer(parseInt(e.target.value) || 0)}
          />
          <div>
            <p className="text-sm font-medium text-gray-700 mb-1">Additional Monthly Revenue</p>
            <p className="text-2xl font-bold text-green-600">{formatCurrency(additionalRevenue)}</p>
          </div>
        </div>

        {scenarioClients > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 p-4 bg-blue-50 rounded-lg">
              <div>
                <p className="text-sm text-blue-700">Scenario Monthly Revenue</p>
                <p className="text-xl font-bold text-blue-900">
                  {formatCurrency(projections.currentRevenue + additionalRevenue)}
                </p>
              </div>
              <div>
                <p className="text-sm text-blue-700">Scenario Annual Revenue</p>
                <p className="text-xl font-bold text-blue-900">{formatCurrency(scenarioAnnualRevenue)}</p>
              </div>
              <div>
                <p className="text-sm text-blue-700">Scenario Profit Margin</p>
                <p className="text-xl font-bold text-blue-900">
                  {((projections.currentProfit + additionalRevenue) / (projections.currentRevenue + additionalRevenue) * 100).toFixed(1)}%
                </p>
              </div>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={scenarioData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    tickLine={false}
                    axisLine={{ stroke: '#e5e7eb' }}
                  />
                  <YAxis
                    tickFormatter={formatShortCurrency}
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                    tickLine={false}
                    axisLine={{ stroke: '#e5e7eb' }}
                  />
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      formatCurrency(value),
                      name === 'revenue' ? 'Base Revenue' : 'With Scenario'
                    ]}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    name="Base Revenue"
                    stroke="#94a3b8"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="scenarioRevenue"
                    name="With Scenario"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>

      {/* Monthly Breakdown Table */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Projection Details</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Month</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Revenue</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Costs</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Profit</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Margin</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Clients</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {projections.projectionSnapshots.map((month) => (
                <tr key={month.month} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{month.month}</td>
                  <td className="px-4 py-3 text-right text-gray-900">{formatCurrency(month.revenue)}</td>
                  <td className="px-4 py-3 text-right text-gray-500">{formatCurrency(month.costs)}</td>
                  <td className={`px-4 py-3 text-right font-medium ${month.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(month.profit)}
                  </td>
                  <td className={`px-4 py-3 text-right ${month.margin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {month.margin.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3 text-right text-gray-500">{month.clientCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

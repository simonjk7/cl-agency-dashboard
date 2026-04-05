import { useAgency } from '../context/AgencyContext';
import { useProjections } from '../hooks/useProjections';
import { MetricCard } from '../components/dashboard/MetricCard';
import { RevenueChart } from '../components/dashboard/RevenueChart';
import { ProfitChart } from '../components/dashboard/ProfitChart';
import { ClientBreakdown } from '../components/dashboard/ClientBreakdown';

export function Dashboard() {
  const { data } = useAgency();
  const projections = useProjections({
    clients: data.clients,
    contractors: data.contractors,
    fixedCosts: data.fixedCosts,
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your agency's performance</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Monthly Revenue"
          value={formatCurrency(projections.currentRevenue)}
          change={projections.revenueChange}
          icon={DollarIcon}
          color="blue"
        />
        <MetricCard
          title="Monthly Profit"
          value={formatCurrency(projections.currentProfit)}
          subtitle={`${projections.currentMargin.toFixed(1)}% margin`}
          icon={TrendingIcon}
          color="green"
        />
        <MetricCard
          title="Active Clients"
          value={projections.activeClientCount.toString()}
          subtitle={`Avg. ${formatCurrency(projections.averageRetainer)}/mo`}
          icon={UsersIcon}
          color="purple"
        />
        <MetricCard
          title="Team Cost"
          value={formatCurrency(projections.contractorCosts)}
          subtitle={`${projections.activeContractorCount} contractors`}
          icon={BriefcaseIcon}
          color="orange"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart data={projections.historicalSnapshots} />
        <ProfitChart data={projections.historicalSnapshots} />
      </div>

      {/* Client Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ClientBreakdown data={projections.clientBreakdown} />
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Team by Role</h3>
          {projections.roleBreakdown.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-gray-500">
              No active contractors
            </div>
          ) : (
            <div className="space-y-4">
              {projections.roleBreakdown.map((role) => (
                <div key={role.name} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="font-medium text-gray-900">{role.name}</p>
                    <p className="text-sm text-gray-500">{role.count} {role.count === 1 ? 'person' : 'people'}</p>
                  </div>
                  <p className="font-semibold text-gray-900">{formatCurrency(role.value)}/mo</p>
                </div>
              ))}
              <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                <p className="font-semibold text-gray-900">Total Team Cost</p>
                <p className="font-bold text-gray-900">{formatCurrency(projections.contractorCosts)}/mo</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-sm text-gray-500">Fixed Costs</p>
            <p className="text-xl font-semibold text-gray-900">{formatCurrency(data.fixedCosts)}/mo</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Costs</p>
            <p className="text-xl font-semibold text-gray-900">{formatCurrency(projections.currentCosts)}/mo</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Break-even Revenue</p>
            <p className="text-xl font-semibold text-gray-900">{formatCurrency(projections.breakEvenRevenue)}/mo</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Profit per Client</p>
            <p className="text-xl font-semibold text-gray-900">
              {projections.activeClientCount > 0
                ? formatCurrency(projections.currentProfit / projections.activeClientCount)
                : '$0'}
              /mo
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function DollarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function TrendingIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  );
}

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  );
}

function BriefcaseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );
}

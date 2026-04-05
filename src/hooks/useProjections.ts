import { useMemo } from 'react';
import { format, parseISO, startOfMonth, endOfMonth, addMonths, subMonths } from 'date-fns';
import type { Client, Contractor, MonthlySnapshot } from '../types';

interface ProjectionParams {
  clients: Client[];
  contractors: Contractor[];
  fixedCosts: number;
}

function isActiveInMonth(
  item: { startDate: string; endDate?: string; status: string },
  monthStart: Date,
  monthEnd: Date,
  activeStatuses: string[]
): boolean {
  if (!activeStatuses.includes(item.status)) return false;

  const itemStart = parseISO(item.startDate);
  const itemEnd = item.endDate ? parseISO(item.endDate) : new Date(2100, 0, 1);

  return itemStart <= monthEnd && itemEnd >= monthStart;
}

export function useProjections({ clients, contractors, fixedCosts }: ProjectionParams) {
  const calculations = useMemo(() => {
    const now = new Date();
    const currentMonthStart = startOfMonth(now);
    const currentMonthEnd = endOfMonth(now);

    // Current month metrics
    const activeClients = clients.filter(c =>
      isActiveInMonth(c, currentMonthStart, currentMonthEnd, ['active'])
    );
    const activeContractors = contractors.filter(c =>
      isActiveInMonth(c, currentMonthStart, currentMonthEnd, ['active'])
    );

    const currentRevenue = activeClients.reduce((sum, c) => sum + c.monthlyRetainer, 0);
    const contractorCosts = activeContractors.reduce((sum, c) => sum + c.monthlyRate, 0);
    const currentCosts = contractorCosts + fixedCosts;
    const currentProfit = currentRevenue - currentCosts;
    const currentMargin = currentRevenue > 0 ? (currentProfit / currentRevenue) * 100 : 0;

    // Previous month for comparison
    const prevMonthStart = startOfMonth(subMonths(now, 1));
    const prevMonthEnd = endOfMonth(subMonths(now, 1));

    const prevActiveClients = clients.filter(c =>
      isActiveInMonth(c, prevMonthStart, prevMonthEnd, ['active'])
    );
    const prevRevenue = prevActiveClients.reduce((sum, c) => sum + c.monthlyRetainer, 0);
    const revenueChange = prevRevenue > 0
      ? ((currentRevenue - prevRevenue) / prevRevenue) * 100
      : currentRevenue > 0 ? 100 : 0;

    // Historical data (past 12 months)
    const historicalSnapshots: MonthlySnapshot[] = [];
    for (let i = 11; i >= 0; i--) {
      const monthDate = subMonths(now, i);
      const mStart = startOfMonth(monthDate);
      const mEnd = endOfMonth(monthDate);

      const monthClients = clients.filter(c =>
        isActiveInMonth(c, mStart, mEnd, ['active'])
      );
      const monthContractors = contractors.filter(c =>
        isActiveInMonth(c, mStart, mEnd, ['active'])
      );

      const revenue = monthClients.reduce((sum, c) => sum + c.monthlyRetainer, 0);
      const teamCosts = monthContractors.reduce((sum, c) => sum + c.monthlyRate, 0);
      const costs = teamCosts + fixedCosts;
      const profit = revenue - costs;
      const margin = revenue > 0 ? (profit / revenue) * 100 : 0;

      historicalSnapshots.push({
        month: format(monthDate, 'MMM yyyy'),
        revenue,
        costs,
        profit,
        margin,
        clientCount: monthClients.length,
        contractorCount: monthContractors.length,
      });
    }

    // Future projections (next 12 months)
    const projectionSnapshots: MonthlySnapshot[] = [];
    for (let i = 1; i <= 12; i++) {
      const monthDate = addMonths(now, i);
      const mStart = startOfMonth(monthDate);
      const mEnd = endOfMonth(monthDate);

      const monthClients = clients.filter(c =>
        isActiveInMonth(c, mStart, mEnd, ['active', 'prospect'])
      );
      const monthContractors = contractors.filter(c =>
        isActiveInMonth(c, mStart, mEnd, ['active'])
      );

      const revenue = monthClients.reduce((sum, c) => sum + c.monthlyRetainer, 0);
      const teamCosts = monthContractors.reduce((sum, c) => sum + c.monthlyRate, 0);
      const costs = teamCosts + fixedCosts;
      const profit = revenue - costs;
      const margin = revenue > 0 ? (profit / revenue) * 100 : 0;

      projectionSnapshots.push({
        month: format(monthDate, 'MMM yyyy'),
        revenue,
        costs,
        profit,
        margin,
        clientCount: monthClients.length,
        contractorCount: monthContractors.length,
      });
    }

    // Client breakdown
    const clientBreakdown = activeClients.map(c => ({
      name: c.name,
      value: c.monthlyRetainer,
    }));

    // Role breakdown
    const roleBreakdown = activeContractors.reduce((acc, c) => {
      const existing = acc.find(r => r.name === c.role);
      if (existing) {
        existing.value += c.monthlyRate;
        existing.count += 1;
      } else {
        acc.push({ name: c.role, value: c.monthlyRate, count: 1 });
      }
      return acc;
    }, [] as { name: string; value: number; count: number }[]);

    // Average retainer
    const averageRetainer = activeClients.length > 0
      ? currentRevenue / activeClients.length
      : 0;

    // Break-even
    const breakEvenRevenue = currentCosts;
    const monthsToBreakEven = currentProfit < 0 && currentRevenue > 0
      ? Math.ceil(Math.abs(currentProfit) / currentRevenue)
      : 0;

    return {
      currentRevenue,
      currentCosts,
      currentProfit,
      currentMargin,
      revenueChange,
      activeClientCount: activeClients.length,
      activeContractorCount: activeContractors.length,
      contractorCosts,
      historicalSnapshots,
      projectionSnapshots,
      clientBreakdown,
      roleBreakdown,
      averageRetainer,
      breakEvenRevenue,
      monthsToBreakEven,
    };
  }, [clients, contractors, fixedCosts]);

  return calculations;
}

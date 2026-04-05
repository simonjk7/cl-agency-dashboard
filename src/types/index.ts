export interface Client {
  id: string;
  name: string;
  startDate: string;
  endDate?: string;
  monthlyRetainer: number;
  status: 'active' | 'churned' | 'prospect';
}

export interface Contractor {
  id: string;
  name: string;
  role: string;
  startDate: string;
  endDate?: string;
  monthlyRate: number;
  status: 'active' | 'inactive';
}

export interface AgencyData {
  clients: Client[];
  contractors: Contractor[];
  fixedCosts: number;
}

export interface MonthlySnapshot {
  month: string;
  revenue: number;
  costs: number;
  profit: number;
  margin: number;
  clientCount: number;
  contractorCount: number;
}

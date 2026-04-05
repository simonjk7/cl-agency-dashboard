import React, { createContext, useContext, useReducer, useEffect } from 'react';
import type { Client, Contractor, AgencyData } from '../types';

type Action =
  | { type: 'ADD_CLIENT'; payload: Client }
  | { type: 'UPDATE_CLIENT'; payload: Client }
  | { type: 'DELETE_CLIENT'; payload: string }
  | { type: 'ADD_CONTRACTOR'; payload: Contractor }
  | { type: 'UPDATE_CONTRACTOR'; payload: Contractor }
  | { type: 'DELETE_CONTRACTOR'; payload: string }
  | { type: 'SET_FIXED_COSTS'; payload: number }
  | { type: 'LOAD_DATA'; payload: AgencyData }
  | { type: 'CLEAR_DATA' };

interface AgencyContextType {
  data: AgencyData;
  dispatch: React.Dispatch<Action>;
  addClient: (client: Omit<Client, 'id'>) => void;
  updateClient: (client: Client) => void;
  deleteClient: (id: string) => void;
  addContractor: (contractor: Omit<Contractor, 'id'>) => void;
  updateContractor: (contractor: Contractor) => void;
  deleteContractor: (id: string) => void;
  setFixedCosts: (costs: number) => void;
  exportData: () => string;
  importData: (jsonString: string) => boolean;
  clearData: () => void;
}

const initialData: AgencyData = {
  clients: [],
  contractors: [],
  fixedCosts: 0,
};

const STORAGE_KEY = 'agency-dashboard-data';

function agencyReducer(state: AgencyData, action: Action): AgencyData {
  switch (action.type) {
    case 'ADD_CLIENT':
      return { ...state, clients: [...state.clients, action.payload] };
    case 'UPDATE_CLIENT':
      return {
        ...state,
        clients: state.clients.map(c => c.id === action.payload.id ? action.payload : c),
      };
    case 'DELETE_CLIENT':
      return {
        ...state,
        clients: state.clients.filter(c => c.id !== action.payload),
      };
    case 'ADD_CONTRACTOR':
      return { ...state, contractors: [...state.contractors, action.payload] };
    case 'UPDATE_CONTRACTOR':
      return {
        ...state,
        contractors: state.contractors.map(c => c.id === action.payload.id ? action.payload : c),
      };
    case 'DELETE_CONTRACTOR':
      return {
        ...state,
        contractors: state.contractors.filter(c => c.id !== action.payload),
      };
    case 'SET_FIXED_COSTS':
      return { ...state, fixedCosts: action.payload };
    case 'LOAD_DATA':
      return action.payload;
    case 'CLEAR_DATA':
      return initialData;
    default:
      return state;
  }
}

function loadInitialData(): AgencyData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading data from localStorage:', error);
  }
  return initialData;
}

const AgencyContext = createContext<AgencyContextType | null>(null);

export function AgencyProvider({ children }: { children: React.ReactNode }) {
  const [data, dispatch] = useReducer(agencyReducer, null, loadInitialData);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving data to localStorage:', error);
    }
  }, [data]);

  const generateId = () => crypto.randomUUID();

  const addClient = (client: Omit<Client, 'id'>) => {
    dispatch({ type: 'ADD_CLIENT', payload: { ...client, id: generateId() } });
  };

  const updateClient = (client: Client) => {
    dispatch({ type: 'UPDATE_CLIENT', payload: client });
  };

  const deleteClient = (id: string) => {
    dispatch({ type: 'DELETE_CLIENT', payload: id });
  };

  const addContractor = (contractor: Omit<Contractor, 'id'>) => {
    dispatch({ type: 'ADD_CONTRACTOR', payload: { ...contractor, id: generateId() } });
  };

  const updateContractor = (contractor: Contractor) => {
    dispatch({ type: 'UPDATE_CONTRACTOR', payload: contractor });
  };

  const deleteContractor = (id: string) => {
    dispatch({ type: 'DELETE_CONTRACTOR', payload: id });
  };

  const setFixedCosts = (costs: number) => {
    dispatch({ type: 'SET_FIXED_COSTS', payload: costs });
  };

  const exportData = () => {
    return JSON.stringify(data, null, 2);
  };

  const importData = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.clients && parsed.contractors && typeof parsed.fixedCosts === 'number') {
        dispatch({ type: 'LOAD_DATA', payload: parsed });
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const clearData = () => {
    dispatch({ type: 'CLEAR_DATA' });
  };

  return (
    <AgencyContext.Provider
      value={{
        data,
        dispatch,
        addClient,
        updateClient,
        deleteClient,
        addContractor,
        updateContractor,
        deleteContractor,
        setFixedCosts,
        exportData,
        importData,
        clearData,
      }}
    >
      {children}
    </AgencyContext.Provider>
  );
}

export function useAgency() {
  const context = useContext(AgencyContext);
  if (!context) {
    throw new Error('useAgency must be used within an AgencyProvider');
  }
  return context;
}

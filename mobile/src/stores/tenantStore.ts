import { create } from 'zustand';
import { Tenant, Location } from '../types/models';

interface TenantState {
  tenant: Tenant | null;
  locations: Location[];
  setTenant: (tenant: Tenant | null) => void;
  setLocations: (locations: Location[]) => void;
}

export const useTenantStore = create<TenantState>((set) => ({
  tenant: null,
  locations: [],
  
  setTenant: (tenant) => set({ tenant }),
  
  setLocations: (locations) => set({ locations }),
}));

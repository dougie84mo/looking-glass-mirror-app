import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface BusinessMembership {
  id: string
  businessId: string
  businessName: string
  businessType: 'BARBER' | 'SALON' | 'SPA'
  logoUrl?: string
  role: 'OWNER' | 'MANAGER' | 'EMPLOYEE' | 'ADMIN'
  joinedAt: string
  isActive: boolean
}

interface BusinessState {
  currentBusiness: BusinessMembership | null
  businesses: BusinessMembership[]
  setCurrentBusiness: (business: BusinessMembership | null) => void
  setBusinesses: (businesses: BusinessMembership[]) => void
  addBusiness: (business: BusinessMembership) => void
  removeBusiness: (businessId: string) => void
  clearBusinessContext: () => void
}

export const useBusinessStore = create<BusinessState>()(
  persist(
    (set) => ({
      currentBusiness: null,
      businesses: [],
      
      setCurrentBusiness: (business) => set({ currentBusiness: business }),
      
      setBusinesses: (businesses) => {
        set({ businesses })
        // Auto-select first business if none selected
        set((state) => {
          if (!state.currentBusiness && businesses.length > 0) {
            return { currentBusiness: businesses[0] }
          }
          return {}
        })
      },
      
      addBusiness: (business) => set((state) => ({
        businesses: [...state.businesses, business],
        currentBusiness: state.currentBusiness || business
      })),
      
      removeBusiness: (businessId) => set((state) => ({
        businesses: state.businesses.filter(b => b.businessId !== businessId),
        currentBusiness: state.currentBusiness?.businessId === businessId 
          ? null 
          : state.currentBusiness
      })),
      
      clearBusinessContext: () => set({ 
        currentBusiness: null, 
        businesses: [] 
      }),
    }),
    {
      name: 'business-storage',
    }
  )
)

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const API_BASE_URL = `${import.meta.env.VITE_API_URL}/api`;

type CreditContextType = {
  credits: number;
  loading: boolean;
  refreshCredits: () => Promise<void>;
  deductCredit: () => Promise<boolean>;
};

const CreditContext = createContext<CreditContextType | undefined>(undefined);

export const CreditProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [credits, setCredits] = useState<number>(5);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  const refreshCredits = async () => {
    if (!isAuthenticated) {
      setCredits(5);
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('auth:token');
      const response = await fetch(`${API_BASE_URL}/payment/credits`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCredits(data.credits);
      }
    } catch (error) {
      console.error('Failed to fetch credits:', error);
    } finally {
      setLoading(false);
    }
  };

  const deductCredit = async (): Promise<boolean> => {
    try {
      const token = localStorage.getItem('auth:token');
      const response = await fetch(`${API_BASE_URL}/payment/deduct-credit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCredits(data.credits);
        return true;
      } else {
        const errorData = await response.json();
        if (errorData.insufficientCredits) {
          return false;
        }
        throw new Error(errorData.message || 'Failed to deduct credit');
      }
    } catch (error) {
      console.error('Failed to deduct credit:', error);
      return false;
    }
  };

  useEffect(() => {
    refreshCredits();
  }, [isAuthenticated]);

  return (
    <CreditContext.Provider value={{ credits, loading, refreshCredits, deductCredit }}>
      {children}
    </CreditContext.Provider>
  );
};

export const useCredits = () => {
  const context = useContext(CreditContext);
  if (!context) {
    throw new Error('useCredits must be used within a CreditProvider');
  }
  return context;
};

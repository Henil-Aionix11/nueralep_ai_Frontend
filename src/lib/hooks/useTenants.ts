'use client';

import { useState, useEffect } from 'react';
import { tenantsApi } from '@/lib/api/tenants';
import { Tenant } from '@/lib/types/tenant';
import { toast } from 'sonner';

export function useTenants() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTenants = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await tenantsApi.getAll();
      
      
      // ✅ FIXED: Handle the nested response structure
      const data = response.result?.data;
      
      if (data && data.tenants) {
        setTenants(data.tenants);
      } else if (Array.isArray(data)) {
        // In case backend returns array directly
        setTenants(data as any);
      } else {
        setTenants([]);
      }
      
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch tenants';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  return {
    tenants,
    loading,
    error,
    refetch: fetchTenants,
  };
}

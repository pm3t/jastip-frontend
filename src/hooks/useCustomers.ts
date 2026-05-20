import { useState, useCallback } from 'react';
import api from '../services/api';

export interface CustomerInput {
  name: string;
  email: string;
  phone: string;
  address?: string;
  instagram?: string;
  notes?: string;
}

export const useCustomers = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [currentCustomer, setCurrentCustomer] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/customers');
      setCustomers(response.data.data || []);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat daftar pelanggan');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCustomerById = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/customers/${id}`);
      setCurrentCustomer(response.data.data || null);
      return response.data.data;
    } catch (err: any) {
      setError(err.message || 'Gagal memuat detail pelanggan');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const createCustomer = async (data: CustomerInput) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/customers', data);
      await fetchCustomers();
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal menambahkan pelanggan');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateCustomer = async (id: number, data: Partial<CustomerInput>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.put(`/customers/${id}`, data);
      setCurrentCustomer(response.data.data);
      await fetchCustomers();
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal memperbarui pelanggan');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    customers,
    currentCustomer,
    loading,
    error,
    fetchCustomers,
    fetchCustomerById,
    createCustomer,
    updateCustomer,
  };
};

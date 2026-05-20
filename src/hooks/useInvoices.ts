import { useState, useCallback } from 'react';
import api from '../services/api';

export const useInvoices = () => {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [currentInvoice, setCurrentInvoice] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInvoices = useCallback(async (filters?: { status?: string }) => {
    setLoading(true);
    setError(null);
    try {
      const params: any = {};
      if (filters?.status) params.status = filters.status;
      const response = await api.get('/invoices', { params });
      setInvoices(response.data.data || []);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat daftar tagihan');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchInvoiceById = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      // The backend detail endpoint GET /invoices/:id
      const response = await api.get(`/invoices/${id}`);
      setCurrentInvoice(response.data.data || null);
      return response.data.data;
    } catch (err: any) {
      setError(err.message || 'Gagal memuat detail tagihan');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const markAsPaid = useCallback(async (invoiceId: number, paymentMethod: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.patch(`/invoices/${invoiceId}/pay`, { paymentMethod });
      // Update state for single page detail if applicable
      if (currentInvoice && currentInvoice.id === invoiceId) {
        setCurrentInvoice(response.data.data);
      }
      // Refresh list
      await fetchInvoices();
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal membayar tagihan');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [currentInvoice, fetchInvoices]);

  return {
    invoices,
    currentInvoice,
    loading,
    error,
    fetchInvoices,
    fetchInvoiceById,
    markAsPaid,
  };
};

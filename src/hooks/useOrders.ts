import { useState, useCallback } from 'react';
import api from '../services/api';

export interface CreateOrderData {
  customerId: number;
  tripId: number;
  feePct: number;
}

export interface OrderItemData {
  itemName: string;
  url?: string;
  qty: number;
  priceOriginal: number;
  currency: string;
  priceIdr: number;
  notes?: string;
}

export const useOrders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [currentOrder, setCurrentOrder] = useState<any | null>(null);
  const [trips, setTrips] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async (filters?: { status?: string; tripId?: number; customerId?: number }) => {
    setLoading(true);
    setError(null);
    try {
      const params: any = {};
      if (filters?.status) params.status = filters.status;
      if (filters?.tripId) params.trip_id = filters.tripId;
      if (filters?.customerId) params.customer_id = filters.customerId;

      const response = await api.get('/orders', { params });
      setOrders(response.data.data || []);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat daftar pesanan');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchOrderById = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/orders/${id}`);
      setCurrentOrder(response.data.data || null);
      return response.data.data;
    } catch (err: any) {
      setError(err.message || 'Gagal memuat detail pesanan');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTrips = useCallback(async () => {
    try {
      const response = await api.get('/trips');
      setTrips(response.data.data || []);
    } catch (err: any) {
      console.error('Error fetching trips:', err);
    }
  }, []);

  const fetchCustomers = useCallback(async () => {
    try {
      const response = await api.get('/customers');
      setCustomers(response.data.data || []);
    } catch (err: any) {
      console.error('Error fetching customers:', err);
    }
  }, []);

  const createOrder = async (data: CreateOrderData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/orders', data);
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal membuat pesanan');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: number, status: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.patch(`/orders/${orderId}/status`, { status });
      if (currentOrder && currentOrder.id === orderId) {
        setCurrentOrder((prev: any) => ({ ...prev, status }));
      }
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal memperbarui status');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const addOrderItem = async (orderId: number, item: OrderItemData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post(`/orders/${orderId}/items`, item);
      // Refresh current order detail to reflect correct items and total price
      await fetchOrderById(orderId);
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal menambah barang');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateOrderItem = async (orderId: number, itemId: number, item: Partial<OrderItemData>) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.put(`/orders/${orderId}/items/${itemId}`, item);
      // Refresh current order detail
      await fetchOrderById(orderId);
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal mengubah barang');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteOrderItem = async (orderId: number, itemId: number) => {
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/orders/${orderId}/items/${itemId}`);
      // Refresh current order detail
      await fetchOrderById(orderId);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal menghapus barang');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const generateInvoice = async (orderId: number) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/invoices', { orderId });
      // Refresh current order detail to load invoice relations
      await fetchOrderById(orderId);
      return response.data.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal membuat invoice');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    orders,
    currentOrder,
    trips,
    customers,
    loading,
    error,
    fetchOrders,
    fetchOrderById,
    fetchTrips,
    fetchCustomers,
    createOrder,
    updateOrderStatus,
    addOrderItem,
    updateOrderItem,
    deleteOrderItem,
    generateInvoice,
  };
};

import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

export interface DashboardStats {
  totalOrders: number;
  activeOrders: number;
  monthlyRevenue: number;
  unpaidCount: number;
  unpaidAmount: number;
}

export const useDashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    activeOrders: 0,
    monthlyRevenue: 0,
    unpaidCount: 0,
    unpaidAmount: 0,
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ordersRes, invoicesRes] = await Promise.all([
        api.get('/orders'),
        api.get('/invoices'),
      ]);

      const orders = ordersRes.data.data || [];
      const invoices = invoicesRes.data.data || [];

      // Calculate stats
      const totalOrders = orders.length;
      const activeOrders = orders.filter((o: any) => o.status === 'processing').length;

      // Monthly revenue from paid invoices in current month/year
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth();
      const monthlyRevenue = invoices
        .filter((inv: any) => {
          if (inv.status !== 'paid' || !inv.paidAt) return false;
          const paidDate = new Date(inv.paidAt);
          return paidDate.getFullYear() === currentYear && paidDate.getMonth() === currentMonth;
        })
        .reduce((sum: number, inv: any) => sum + parseFloat(inv.amountIdr.toString()), 0);

      // Unpaid invoices stats
      const unpaidInvoices = invoices.filter((inv: any) => inv.status === 'unpaid');
      const unpaidCount = unpaidInvoices.length;
      const unpaidAmount = unpaidInvoices.reduce((sum: number, inv: any) => sum + parseFloat(inv.amountIdr.toString()), 0);

      setStats({
        totalOrders,
        activeOrders,
        monthlyRevenue,
        unpaidCount,
        unpaidAmount,
      });

      // Get last 10 orders (sorted by id desc)
      const sortedOrders = [...orders].sort((a: any, b: any) => b.id - a.id);
      setRecentOrders(sortedOrders.slice(0, 10));
    } catch (err: any) {
      setError(err.message || 'Gagal memuat data dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return { stats, recentOrders, loading, error, refresh: fetchDashboardData };
};

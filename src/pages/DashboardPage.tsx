import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDashboard } from '../hooks/useDashboard';
import api from '../services/api';

const DashboardPage: React.FC = () => {
  const { stats, recentOrders, loading, error } = useDashboard();

  // Mini Calculator State
  const [calcInput, setCalcInput] = useState({
    priceOriginal: 1000,
    currency: 'JPY',
    qty: 1,
    feePct: 10,
    shippingIdr: 25000,
  });

  const [calcResult, setCalcResult] = useState<any>(null);
  const [calcLoading, setCalcLoading] = useState(false);

  useEffect(() => {
    const runCalculation = async () => {
      if (calcInput.priceOriginal <= 0 || calcInput.qty <= 0) return;
      setCalcLoading(true);
      try {
        const response = await api.post('/calculator/estimate', {
          priceOriginal: Number(calcInput.priceOriginal),
          currency: calcInput.currency,
          qty: Number(calcInput.qty),
          feePct: Number(calcInput.feePct),
          shippingIdr: Number(calcInput.shippingIdr),
        });
        setCalcResult(response.data.data);
      } catch (err) {
        console.error('Calculator error:', err);
      } finally {
        setCalcLoading(false);
      }
    };

    const handler = setTimeout(() => {
      runCalculation();
    }, 400); // Debounce API requests

    return () => clearTimeout(handler);
  }, [calcInput]);

  const handleCalcChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCalcInput((prev) => ({
      ...prev,
      [name]: name === 'currency' ? value : Number(value),
    }));
  };

  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">Pending</span>;
      case 'processing':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">Processing</span>;
      case 'arrived':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-teal-100 text-teal-800">Arrived</span>;
      case 'done':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Done</span>;
      default:
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px] text-gray-500 font-medium">
        Memuat data dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-[12px]">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 4-Column Stat Cards without shadow */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white border border-gray-200 rounded-[12px] p-6">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Pesanan</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalOrders}</p>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-[12px] p-6">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pesanan Aktif</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">{stats.activeOrders}</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-[12px] p-6">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pendapatan Bulan Ini</p>
          <p className="text-2xl font-bold text-green-600 mt-2.5">{formatIDR(stats.monthlyRevenue)}</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-[12px] p-6">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Tagihan Belum Lunas</p>
          <p className="text-2xl font-bold text-red-500 mt-2.5">{formatIDR(stats.unpaidAmount)}</p>
          <p className="text-xs text-gray-400 mt-1">{stats.unpaidCount} invoice unpaid</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders Table (Col span 2) */}
        <div className="bg-white border border-gray-200 rounded-[12px] p-6 lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-md font-bold text-gray-800 tracking-tight">Pesanan Terbaru</h3>
            <Link to="/orders" className="text-xs font-semibold text-primary hover:text-primary-hover">
              Lihat Semua &rarr;
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">No</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Pelanggan</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Tujuan</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Total</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-sm text-gray-400">Belum ada pesanan</td>
                  </tr>
                ) : (
                  recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        #{order.id}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700 font-medium">
                        {order.customer?.user?.name || '-'}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                        {order.trip?.destinationCountry || '-'}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 font-bold">
                        {formatIDR(order.totalIdr)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        {getStatusBadge(order.status)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-right text-sm">
                        <Link
                          to={`/orders/${order.id}`}
                          className="text-primary hover:text-primary-hover font-semibold transition duration-150"
                        >
                          Detail
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mini Calculator Panel */}
        <div className="bg-white border border-gray-200 rounded-[12px] p-6 h-fit space-y-4">
          <h3 className="text-md font-bold text-gray-800 tracking-tight">Kalkulator Estimasi</h3>
          
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Mata Uang</label>
              <select
                name="currency"
                value={calcInput.currency}
                onChange={handleCalcChange}
                className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
              >
                <option value="JPY">JPY (Yen Jepang)</option>
                <option value="KRW">KRW (Won Korea)</option>
                <option value="USD">USD (Dolar AS)</option>
                <option value="IDR">IDR (Rupiah)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Harga Asli</label>
                <input
                  type="number"
                  name="priceOriginal"
                  value={calcInput.priceOriginal}
                  onChange={handleCalcChange}
                  className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Jumlah (Qty)</label>
                <input
                  type="number"
                  name="qty"
                  value={calcInput.qty}
                  onChange={handleCalcChange}
                  className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Jasa Titip (Fee %)</label>
                <input
                  type="number"
                  name="feePct"
                  value={calcInput.feePct}
                  onChange={handleCalcChange}
                  className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Ongkir (IDR)</label>
                <input
                  type="number"
                  name="shippingIdr"
                  value={calcInput.shippingIdr}
                  onChange={handleCalcChange}
                  className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>

          {/* Real-time Calculation Result Screen */}
          <div className="border-t border-gray-100 pt-4 space-y-2.5">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Harga dalam Rupiah:</span>
              <span className="font-semibold text-gray-700">
                {calcLoading ? '...' : calcResult ? formatIDR(calcResult.price_idr) : '-'}
              </span>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>Subtotal:</span>
              <span className="font-semibold text-gray-700">
                {calcLoading ? '...' : calcResult ? formatIDR(calcResult.subtotal) : '-'}
              </span>
            </div>
            <div className="flex justify-between text-xs text-gray-500">
              <span>Jasa Titip (Fee):</span>
              <span className="font-semibold text-gray-700">
                {calcLoading ? '...' : calcResult ? formatIDR(calcResult.fee) : '-'}
              </span>
            </div>
            <div className="flex justify-between text-sm font-bold text-gray-900 border-t border-dashed border-gray-200 pt-2.5">
              <span>Total Estimasi:</span>
              <span className="text-primary">
                {calcLoading ? '...' : calcResult ? formatIDR(calcResult.total) : '-'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;

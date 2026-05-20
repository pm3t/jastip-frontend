import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrders } from '../hooks/useOrders';

const OrdersPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    orders,
    trips,
    customers,
    loading,
    error,
    fetchOrders,
    fetchTrips,
    fetchCustomers,
    createOrder,
  } = useOrders();

  // Filters State
  const [filters, setFilters] = useState({
    status: '',
    tripId: '',
    customerId: '',
    searchName: '',
  });

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newOrder, setNewOrder] = useState({
    customerId: '',
    tripId: '',
    feePct: 10,
  });
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    fetchOrders();
    fetchTrips();
    fetchCustomers();
  }, [fetchOrders, fetchTrips, fetchCustomers]);

  // Handle filter changes
  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
    setCurrentPage(1); // Reset page on filter
  };

  // Perform filtering client-side for searchName, and optional api filters
  const filteredOrders = orders.filter((order) => {
    // 1. Status Filter
    if (filters.status && order.status !== filters.status) return false;
    // 2. Trip Filter
    if (filters.tripId && String(order.trip?.id) !== filters.tripId) return false;
    // 3. Customer Filter
    if (filters.customerId && String(order.customer?.id) !== filters.customerId) return false;
    // 4. Search Customer Name
    if (filters.searchName) {
      const name = order.customer?.user?.name || '';
      if (!name.toLowerCase().includes(filters.searchName.toLowerCase())) return false;
    }
    return true;
  });

  // Pagination calculation
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirstItem, indexOfLastItem);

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

  const handleCreateOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!newOrder.customerId || !newOrder.tripId) {
      setModalError('Pelanggan dan Trip wajib dipilih');
      return;
    }

    setModalLoading(true);
    try {
      const created = await createOrder({
        customerId: Number(newOrder.customerId),
        tripId: Number(newOrder.tripId),
        feePct: Number(newOrder.feePct),
      });
      setIsModalOpen(false);
      // Navigate to order detail page so agent can add items
      navigate(`/orders/${created.id}`);
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Gagal membuat pesanan');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Actions */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800 tracking-tight">Daftar Pesanan (Orders)</h2>
        <button
          onClick={() => {
            setNewOrder({ customerId: '', tripId: '', feePct: 10 });
            setModalError(null);
            setIsModalOpen(true);
          }}
          className="bg-primary hover:bg-primary-hover text-white font-medium px-4 py-2 rounded-[8px] text-sm transition duration-200"
        >
          + Tambah Pesanan
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-gray-200 rounded-[12px] p-4 grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Cari Pelanggan</label>
          <input
            type="text"
            name="searchName"
            value={filters.searchName}
            onChange={handleFilterChange}
            placeholder="Ketik nama..."
            className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary bg-gray-50/50"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Status</label>
          <select
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
            className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary bg-gray-50/50"
          >
            <option value="">Semua Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="arrived">Arrived</option>
            <option value="done">Done</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Trip Tujuan</label>
          <select
            name="tripId"
            value={filters.tripId}
            onChange={handleFilterChange}
            className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary bg-gray-50/50"
          >
            <option value="">Semua Trip</option>
            {trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.destinationCountry} ({trip.destinationCity})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Pelanggan</label>
          <select
            name="customerId"
            value={filters.customerId}
            onChange={handleFilterChange}
            className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary bg-gray-50/50"
          >
            <option value="">Semua Pelanggan</option>
            {customers.map((cust) => (
              <option key={cust.id} value={cust.id}>
                {cust.user?.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-gray-200 rounded-[12px] p-6 space-y-4">
        {loading ? (
          <div className="text-center py-8 text-sm text-gray-400">Memuat pesanan...</div>
        ) : error ? (
          <div className="text-center py-8 text-sm text-red-500">{error}</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">ID</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Pelanggan</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Trip Tujuan</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Jasa (Fee %)</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Total (IDR)</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Aksi</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {currentOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-sm text-gray-400">
                        Tidak ada pesanan yang sesuai filter
                      </td>
                    </tr>
                  ) : (
                    currentOrders.map((order) => (
                      <tr
                        key={order.id}
                        onClick={() => navigate(`/orders/${order.id}`)}
                        className="hover:bg-gray-50/50 cursor-pointer transition duration-150"
                      >
                        <td className="px-4 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                          #{order.id}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700 font-medium">
                          {order.customer?.user?.name || '-'}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                          {order.trip?.destinationCountry} ({order.trip?.destinationCity})
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                          {order.feePct}%
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 font-bold">
                          {formatIDR(order.totalIdr)}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap">
                          {getStatusBadge(order.status)}
                        </td>
                        <td className="px-4 py-4 whitespace-nowrap text-right text-sm">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/orders/${order.id}`);
                            }}
                            className="text-primary hover:text-primary-hover font-semibold"
                          >
                            Detail
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                <span className="text-xs text-gray-500">
                  Menampilkan {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredOrders.length)} dari {filteredOrders.length} pesanan
                </span>
                <div className="flex space-x-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                    className="border border-gray-200 text-gray-600 disabled:opacity-50 hover:bg-gray-50 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition"
                  >
                    Sebelumnya
                  </button>
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                    className="border border-gray-200 text-gray-600 disabled:opacity-50 hover:bg-gray-50 px-3 py-1.5 rounded-[8px] text-xs font-semibold transition"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Tambah Pesanan Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-gray-200 rounded-[12px] w-full max-w-md p-6 space-y-6">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="text-md font-bold text-gray-800">Tambah Pesanan Baru</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 font-bold"
              >
                &times;
              </button>
            </div>

            {modalError && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-[8px]">
                {modalError}
              </div>
            )}

            <form onSubmit={handleCreateOrderSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Pelanggan (Customer)
                </label>
                <select
                  value={newOrder.customerId}
                  onChange={(e) => setNewOrder((p) => ({ ...p, customerId: e.target.value }))}
                  className="w-full border border-gray-200 rounded-[8px] p-2.5 text-sm focus:outline-none focus:border-primary"
                >
                  <option value="">Pilih Pelanggan...</option>
                  {customers.map((cust) => (
                    <option key={cust.id} value={cust.id}>
                      {cust.user?.name} (@{cust.instagram || '-'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Trip Tujuan
                </label>
                <select
                  value={newOrder.tripId}
                  onChange={(e) => setNewOrder((p) => ({ ...p, tripId: e.target.value }))}
                  className="w-full border border-gray-200 rounded-[8px] p-2.5 text-sm focus:outline-none focus:border-primary"
                >
                  <option value="">Pilih Trip...</option>
                  {trips.map((trip) => (
                    <option key={trip.id} value={trip.id}>
                      {trip.destinationCountry} ({trip.destinationCity}) - {trip.departDate}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Jasa Titip (Fee %)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={newOrder.feePct}
                  onChange={(e) => setNewOrder((p) => ({ ...p, feePct: Number(e.target.value) }))}
                  className="w-full border border-gray-200 rounded-[8px] p-2.5 text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-1/2 border border-gray-200 hover:bg-gray-50 text-gray-700 py-2.5 rounded-[8px] text-sm font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="w-1/2 bg-primary hover:bg-primary-hover disabled:bg-primary/50 text-white py-2.5 rounded-[8px] text-sm font-semibold transition"
                >
                  {modalLoading ? 'Memproses...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersPage;

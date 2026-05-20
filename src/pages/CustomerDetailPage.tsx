import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCustomers } from '../hooks/useCustomers';
import type { CustomerInput } from '../hooks/useCustomers';

const CustomerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const customerId = Number(id);

  const { currentCustomer, loading, error, fetchCustomerById, updateCustomer } = useCustomers();

  // Edit State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editInput, setEditInput] = useState<CustomerInput>({
    name: '',
    email: '',
    phone: '',
    address: '',
    instagram: '',
    notes: '',
  });
  const [editError, setEditError] = useState<string | null>(null);
  const [editLoading, setEditLoading] = useState(false);

  useEffect(() => {
    if (customerId) {
      fetchCustomerById(customerId);
    }
  }, [customerId, fetchCustomerById]);

  // Sync state when details load
  useEffect(() => {
    if (currentCustomer) {
      setEditInput({
        name: currentCustomer.user?.name || '',
        email: currentCustomer.user?.email || '',
        phone: currentCustomer.user?.phone || '',
        address: currentCustomer.address || '',
        instagram: currentCustomer.instagram || '',
        notes: currentCustomer.notes || '',
      });
    }
  }, [currentCustomer]);

  if (loading && !currentCustomer) {
    return <div className="text-center py-8 text-sm text-gray-500">Memuat profil pelanggan...</div>;
  }

  if (error || !currentCustomer) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-[12px]">
        {error || 'Pelanggan tidak ditemukan'}
      </div>
    );
  }

  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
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

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditInput((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditError(null);

    if (!editInput.name || !editInput.email || !editInput.phone) {
      setEditError('Nama, Email, dan No HP wajib diisi');
      return;
    }

    setEditLoading(true);
    try {
      await updateCustomer(customerId, editInput);
      setIsEditOpen(false);
    } catch (err: any) {
      setEditError(err.response?.data?.message || 'Gagal memperbarui data pelanggan');
    } finally {
      setEditLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <Link to="/customers" className="text-sm font-semibold text-primary hover:text-primary-hover">
          &larr; Kembali
        </Link>
        <span className="text-gray-300">|</span>
        <h2 className="text-xl font-bold text-gray-800 tracking-tight">Detail Profil Pelanggan</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer Info Card (Col span 1) */}
        <div className="bg-white border border-gray-200 rounded-[12px] p-6 space-y-6 h-fit">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Profil Pelanggan</h3>
            <button
              onClick={() => setIsEditOpen(true)}
              className="text-primary hover:text-primary-hover text-xs font-bold"
            >
              Edit Profil
            </button>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase">Nama Lengkap</p>
              <p className="font-bold text-gray-800 mt-0.5">{currentCustomer.user?.name}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase">Email</p>
              <p className="text-gray-700 mt-0.5">{currentCustomer.user?.email}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase">No HP</p>
              <p className="text-gray-700 mt-0.5">{currentCustomer.user?.phone || '-'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase">Instagram</p>
              <p className="text-primary font-medium mt-0.5">
                {currentCustomer.instagram ? `@${currentCustomer.instagram}` : '-'}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase">Alamat</p>
              <p className="text-gray-700 mt-0.5 max-w-xs">{currentCustomer.address || '-'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase">Catatan</p>
              <p className="text-gray-600 mt-0.5 italic">
                {currentCustomer.notes ? `"${currentCustomer.notes}"` : '-'}
              </p>
            </div>
          </div>
        </div>

        {/* Order History (Col span 2) */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-[12px] p-6 space-y-4">
          <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Riwayat Pesanan</h3>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">ID</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Tujuan</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Tanggal Dibuat</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Total (IDR)</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100 text-sm">
                {!currentCustomer.orders || currentCustomer.orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-sm text-gray-400">
                      Belum ada riwayat pesanan
                    </td>
                  </tr>
                ) : (
                  currentCustomer.orders.map((ord: any) => (
                    <tr key={ord.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-4 whitespace-nowrap font-semibold text-gray-900">
                        #{ord.id}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-gray-600">
                        {ord.trip?.destinationCountry} ({ord.trip?.destinationCity})
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-gray-500">
                        {formatDate(ord.createdAt)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-gray-900 font-bold">
                        {formatIDR(ord.totalIdr)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        {getStatusBadge(ord.status)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-right text-sm">
                        <Link
                          to={`/orders/${ord.id}`}
                          className="text-primary hover:text-primary-hover font-semibold"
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
      </div>

      {/* Edit Customer Modal */}
      {isEditOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-gray-200 rounded-[12px] w-full max-w-md p-6 space-y-6">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="text-md font-bold text-gray-800">Ubah Data Pelanggan</h3>
              <button
                onClick={() => setIsEditOpen(false)}
                className="text-gray-400 hover:text-gray-600 font-bold"
              >
                &times;
              </button>
            </div>

            {editError && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-[8px]">
                {editError}
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  name="name"
                  value={editInput.name}
                  onChange={handleEditChange}
                  className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={editInput.email}
                    onChange={handleEditChange}
                    className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">No HP</label>
                  <input
                    type="text"
                    name="phone"
                    value={editInput.phone}
                    onChange={handleEditChange}
                    className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Instagram</label>
                  <input
                    type="text"
                    name="instagram"
                    value={editInput.instagram}
                    onChange={handleEditChange}
                    className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Alamat</label>
                  <input
                    type="text"
                    name="address"
                    value={editInput.address}
                    onChange={handleEditChange}
                    className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Catatan Tambahan</label>
                <textarea
                  name="notes"
                  value={editInput.notes}
                  onChange={handleEditChange}
                  rows={2}
                  className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary resize-none"
                />
              </div>

              <div className="flex space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="w-1/2 border border-gray-200 hover:bg-gray-50 text-gray-700 py-2.5 rounded-[8px] text-sm font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="w-1/2 bg-primary hover:bg-primary-hover disabled:bg-primary/50 text-white py-2.5 rounded-[8px] text-sm font-semibold transition"
                >
                  {editLoading ? 'Memproses...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDetailPage;

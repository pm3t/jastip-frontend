import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCustomers } from '../hooks/useCustomers';

const CustomersPage: React.FC = () => {
  const navigate = useNavigate();
  const { customers, loading, error, fetchCustomers, createCustomer } = useCustomers();

  // Create Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formInput, setFormInput] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    instagram: '',
    notes: '',
  });
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormInput((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!formInput.name || !formInput.email || !formInput.phone) {
      setModalError('Nama, Email, dan No HP wajib diisi');
      return;
    }

    setModalLoading(true);
    try {
      await createCustomer(formInput);
      setIsModalOpen(false);
      setFormInput({
        name: '',
        email: '',
        phone: '',
        address: '',
        instagram: '',
        notes: '',
      });
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Gagal menambahkan pelanggan');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Actions */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-800 tracking-tight">Daftar Pelanggan (Customers)</h2>
          <p className="text-sm text-gray-500 mt-1">Kelola data profil pelanggan Jastip Anda</p>
        </div>
        <button
          onClick={() => {
            setFormInput({ name: '', email: '', phone: '', address: '', instagram: '', notes: '' });
            setModalError(null);
            setIsModalOpen(true);
          }}
          className="bg-primary hover:bg-primary-hover text-white font-medium px-4 py-2 rounded-[8px] text-sm transition duration-200"
        >
          + Tambah Customer
        </button>
      </div>

      {/* Customers Table */}
      <div className="bg-white border border-gray-200 rounded-[12px] p-6">
        {loading && customers.length === 0 ? (
          <div className="text-center py-8 text-sm text-gray-400">Memuat data pelanggan...</div>
        ) : error ? (
          <div className="text-center py-8 text-sm text-red-500">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Nama</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">No HP</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Instagram</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Order</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-sm text-gray-400">
                      Belum ada data pelanggan
                    </td>
                  </tr>
                ) : (
                  customers.map((cust) => (
                    <tr
                      key={cust.id}
                      onClick={() => navigate(`/customers/${cust.id}`)}
                      className="hover:bg-gray-50/50 cursor-pointer transition duration-150"
                    >
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                        {cust.user?.name}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                        {cust.user?.email}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-600">
                        {cust.user?.phone || '-'}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-primary font-medium">
                        {cust.instagram ? `@${cust.instagram}` : '-'}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-center text-sm font-bold text-gray-800">
                        {cust.orders?.length || 0}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-right text-sm">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/customers/${cust.id}`);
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
        )}
      </div>

      {/* Add Customer Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-gray-200 rounded-[12px] w-full max-w-md p-6 space-y-6">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="text-md font-bold text-gray-800">Tambah Pelanggan Baru</h3>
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

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  name="name"
                  value={formInput.name}
                  onChange={handleFormChange}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formInput.email}
                    onChange={handleFormChange}
                    placeholder="budi@email.com"
                    className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">No HP</label>
                  <input
                    type="text"
                    name="phone"
                    value={formInput.phone}
                    onChange={handleFormChange}
                    placeholder="08123456789"
                    className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Instagram (Opsional)</label>
                  <input
                    type="text"
                    name="instagram"
                    value={formInput.instagram}
                    onChange={handleFormChange}
                    placeholder="budisantoso"
                    className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Alamat (Opsional)</label>
                  <input
                    type="text"
                    name="address"
                    value={formInput.address}
                    onChange={handleFormChange}
                    placeholder="Jalan Merdeka No. 10"
                    className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Catatan Tambahan (Opsional)</label>
                <textarea
                  name="notes"
                  value={formInput.notes}
                  onChange={handleFormChange}
                  placeholder="Catatan belanja, preferensi kurir, dll."
                  rows={2}
                  className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary resize-none"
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

export default CustomersPage;

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInvoices } from '../hooks/useInvoices';

const InvoicesPage: React.FC = () => {
  const navigate = useNavigate();
  const { invoices, loading, error, fetchInvoices, markAsPaid } = useInvoices();

  // Tab filter: 'all', 'unpaid', 'paid'
  const [activeTab, setActiveTab] = useState<'all' | 'unpaid' | 'paid'>('all');

  // Modal payment lunas state
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('Transfer Bank');
  const [payError, setPayError] = useState<string | null>(null);
  const [payLoading, setPayLoading] = useState(false);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    
    setPayError(null);
    setPayLoading(true);
    try {
      await markAsPaid(selectedInvoice.id, paymentMethod);
      setSelectedInvoice(null);
    } catch (err: any) {
      setPayError(err.response?.data?.message || 'Gagal mengubah status tagihan');
    } finally {
      setPayLoading(false);
    }
  };

  const filteredInvoices = invoices.filter((invoice) => {
    if (activeTab === 'paid') return invoice.status === 'paid';
    if (activeTab === 'unpaid') return invoice.status === 'unpaid';
    return true;
  });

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-800 tracking-tight">Daftar Tagihan (Invoices)</h2>
        <p className="text-sm text-gray-500 mt-1">Kelola status pembayaran dan cetak tagihan pelanggan</p>
      </div>

      {/* Tabs Filter */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-6 py-3 text-sm font-semibold border-b-2 transition duration-150 ${
            activeTab === 'all'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          Semua Tagihan ({invoices.length})
        </button>
        <button
          onClick={() => setActiveTab('unpaid')}
          className={`px-6 py-3 text-sm font-semibold border-b-2 transition duration-150 ${
            activeTab === 'unpaid'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          Belum Lunas ({invoices.filter((i) => i.status === 'unpaid').length})
        </button>
        <button
          onClick={() => setActiveTab('paid')}
          className={`px-6 py-3 text-sm font-semibold border-b-2 transition duration-150 ${
            activeTab === 'paid'
              ? 'border-primary text-primary'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          Lunas ({invoices.filter((i) => i.status === 'paid').length})
        </button>
      </div>

      {/* Invoices List Table */}
      <div className="bg-white border border-gray-200 rounded-[12px] p-6">
        {loading ? (
          <div className="text-center py-8 text-sm text-gray-400">Memuat tagihan...</div>
        ) : error ? (
          <div className="text-center py-8 text-sm text-red-500">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">No Invoice</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Pelanggan</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Jumlah (IDR)</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Tanggal Dibuat</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-sm text-gray-400">
                      Tidak ada tagihan dalam filter ini
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                        {inv.invoiceNo}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700 font-medium">
                        {inv.order?.customer?.user?.name || '-'}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 font-bold">
                        {formatIDR(inv.amountIdr)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(inv.createdAt)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        {inv.status === 'paid' ? (
                          <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                            Lunas
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                            Belum Lunas
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-right text-sm space-x-3">
                        {inv.status === 'unpaid' && (
                          <button
                            onClick={() => {
                              setSelectedInvoice(inv);
                              setPaymentMethod('Transfer Bank');
                              setPayError(null);
                            }}
                            className="text-primary hover:text-primary-hover font-semibold transition"
                          >
                            Tandai Lunas
                          </button>
                        )}
                        <button
                          onClick={() => navigate(`/invoices/${inv.id}/print`)}
                          className="text-gray-600 hover:text-gray-900 font-semibold transition"
                        >
                          Lihat / Cetak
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

      {/* Pay Invoice Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-gray-200 rounded-[12px] w-full max-w-md p-6 space-y-6">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="text-md font-bold text-gray-800">Konfirmasi Pelunasan Tagihan</h3>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="text-gray-400 hover:text-gray-600 font-bold"
              >
                &times;
              </button>
            </div>

            {payError && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-[8px]">
                {payError}
              </div>
            )}

            <form onSubmit={handlePaySubmit} className="space-y-4">
              <div className="text-sm text-gray-600 space-y-1 bg-gray-50 p-4 rounded-[8px]">
                <p>No Invoice: <strong className="text-gray-800">{selectedInvoice.invoiceNo}</strong></p>
                <p>Total Nominal: <strong className="text-primary font-bold">{formatIDR(selectedInvoice.amountIdr)}</strong></p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                  Metode Pembayaran
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full border border-gray-200 rounded-[8px] p-2.5 text-sm focus:outline-none focus:border-primary bg-white"
                >
                  <option value="Transfer Bank">Transfer Bank</option>
                  <option value="Cash / Tunai">Cash / Tunai</option>
                  <option value="E-Wallet">E-Wallet (OVO/GoPay/Dana)</option>
                  <option value="Kartu Kredit">Kartu Kredit</option>
                </select>
              </div>

              <div className="flex space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedInvoice(null)}
                  className="w-1/2 border border-gray-200 hover:bg-gray-50 text-gray-700 py-2.5 rounded-[8px] text-sm font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={payLoading}
                  className="w-1/2 bg-primary hover:bg-primary-hover disabled:bg-primary/50 text-white py-2.5 rounded-[8px] text-sm font-semibold transition"
                >
                  {payLoading ? 'Memproses...' : 'Tandai Lunas'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoicesPage;

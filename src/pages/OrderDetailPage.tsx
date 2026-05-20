import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useOrders } from '../hooks/useOrders';
import type { OrderItemData } from '../hooks/useOrders';
import api from '../services/api';

const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const orderId = Number(id);

  const {
    currentOrder,
    loading,
    error,
    fetchOrderById,
    updateOrderStatus,
    addOrderItem,
    updateOrderItem,
    deleteOrderItem,
    generateInvoice,
  } = useOrders();

  // Item Modal State
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [itemForm, setItemForm] = useState<OrderItemData>({
    itemName: '',
    url: '',
    qty: 1,
    priceOriginal: 0,
    currency: 'JPY',
    priceIdr: 0,
    notes: '',
  });
  const [itemModalError, setItemModalError] = useState<string | null>(null);
  const [itemModalLoading, setItemModalLoading] = useState(false);

  // Status Change State
  const [isStatusConfirmOpen, setIsStatusConfirmOpen] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  // Invoice Generation State
  const [invoiceLoading, setInvoiceLoading] = useState(false);
  const [invoiceError, setInvoiceError] = useState<string | null>(null);

  useEffect(() => {
    if (orderId) {
      fetchOrderById(orderId);
    }
  }, [orderId, fetchOrderById]);

  // Recalculate priceIdr automatically based on selected currency
  useEffect(() => {
    const fetchCalculatedPrice = async () => {
      if (itemForm.priceOriginal <= 0 || !itemForm.currency) return;
      try {
        const response = await api.post('/calculator/estimate', {
          priceOriginal: Number(itemForm.priceOriginal),
          currency: itemForm.currency,
          qty: 1,
          feePct: 0,
          shippingIdr: 0,
        });
        setItemForm((prev) => ({
          ...prev,
          priceIdr: response.data.data.price_idr,
        }));
      } catch (err) {
        console.error('Error auto calculating item IDR price:', err);
      }
    };

    const handler = setTimeout(() => {
      fetchCalculatedPrice();
    }, 450);

    return () => clearTimeout(handler);
  }, [itemForm.priceOriginal, itemForm.currency]);

  if (loading && !currentOrder) {
    return <div className="text-center py-8 text-sm text-gray-500">Memuat detail pesanan...</div>;
  }

  if (error && !currentOrder) {
    return <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-[12px]">{error}</div>;
  }

  if (!currentOrder) {
    return <div className="text-center py-8 text-sm text-gray-400">Pesanan tidak ditemukan</div>;
  }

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

  const getNextStatus = (status: string): { label: string; value: string } | null => {
    if (status === 'pending') return { label: 'Mulai Proses Belanja', value: 'processing' };
    if (status === 'processing') return { label: 'Tandai Barang Tiba', value: 'arrived' };
    if (status === 'arrived') return { label: 'Selesaikan Pesanan', value: 'done' };
    return null;
  };

  const nextStatus = getNextStatus(currentOrder.status);

  // Cost items sum
  const itemsSubtotal = currentOrder.items?.reduce((sum: number, item: any) => {
    return sum + (parseFloat(item.priceIdr.toString()) * item.qty);
  }, 0) || 0;

  const orderFee = itemsSubtotal * (parseFloat(currentOrder.feePct.toString()) / 100);
  const orderTotal = itemsSubtotal + orderFee;

  // Handle Order Item Form Submission
  const handleItemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setItemModalError(null);

    if (!itemForm.itemName || itemForm.qty <= 0 || itemForm.priceOriginal <= 0 || itemForm.priceIdr <= 0) {
      setItemModalError('Mohon isi nama barang, qty, dan harga barang dengan benar');
      return;
    }

    setItemModalLoading(true);
    try {
      if (editingItem) {
        await updateOrderItem(orderId, editingItem.id, {
          itemName: itemForm.itemName,
          url: itemForm.url || undefined,
          qty: Number(itemForm.qty),
          priceOriginal: Number(itemForm.priceOriginal),
          currency: itemForm.currency,
          priceIdr: Number(itemForm.priceIdr),
          notes: itemForm.notes || undefined,
        });
      } else {
        await addOrderItem(orderId, {
          itemName: itemForm.itemName,
          url: itemForm.url || undefined,
          qty: Number(itemForm.qty),
          priceOriginal: Number(itemForm.priceOriginal),
          currency: itemForm.currency,
          priceIdr: Number(itemForm.priceIdr),
          notes: itemForm.notes || undefined,
        });
      }
      setIsItemModalOpen(false);
    } catch (err: any) {
      setItemModalError(err.response?.data?.message || 'Gagal menyimpan barang titipan');
    } finally {
      setItemModalLoading(false);
    }
  };

  // Handle Order Item Deletion
  const handleDeleteItem = async (itemId: number) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus barang titipan ini?')) return;
    try {
      await deleteOrderItem(orderId, itemId);
    } catch (err: any) {
      alert(err.message || 'Gagal menghapus barang titipan');
    }
  };

  // Handle Status Update
  const handleStatusTransition = async () => {
    if (!nextStatus) return;
    setStatusError(null);
    setStatusLoading(true);
    try {
      await updateOrderStatus(orderId, nextStatus.value);
      setIsStatusConfirmOpen(false);
    } catch (err: any) {
      setStatusError(err.response?.data?.message || 'Gagal mengubah status pesanan');
    } finally {
      setStatusLoading(false);
    }
  };

  // Handle Invoice Generation
  const handleGenerateInvoice = async () => {
    setInvoiceError(null);
    setInvoiceLoading(true);
    try {
      await generateInvoice(orderId);
    } catch (err: any) {
      setInvoiceError(err.response?.data?.message || 'Gagal membuat tagihan');
    } finally {
      setInvoiceLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Back button and title */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link to="/orders" className="text-sm font-semibold text-primary hover:text-primary-hover">
            &larr; Kembali
          </Link>
          <span className="text-gray-300">|</span>
          <h2 className="text-xl font-bold text-gray-800 tracking-tight">Detail Pesanan #{currentOrder.id}</h2>
          {getStatusBadge(currentOrder.status)}
        </div>

        {/* Dynamic transition button */}
        {nextStatus && (
          <button
            onClick={() => {
              setStatusError(null);
              setIsStatusConfirmOpen(true);
            }}
            className="bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-4 py-2 rounded-[8px] transition duration-200"
          >
            {nextStatus.label}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main detail content (Col span 2) */}
        <div className="lg:col-span-2 space-y-6">
          {/* General Information Card */}
          <div className="bg-white border border-gray-200 rounded-[12px] p-6 space-y-4">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Informasi Umum</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
              <div>
                <p className="text-xs text-gray-400 font-semibold uppercase">Pelanggan</p>
                <p className="font-bold text-gray-800 mt-0.5">{currentOrder.customer?.user?.name || '-'}</p>
                <p className="text-xs text-gray-500">IG: {currentOrder.customer?.instagram || '-'}</p>
                <p className="text-xs text-gray-500">Alamat: {currentOrder.customer?.address || '-'}</p>
              </div>
              
              <div>
                <p className="text-xs text-gray-400 font-semibold uppercase">Trip Tujuan</p>
                <p className="font-bold text-gray-800 mt-0.5">
                  {currentOrder.trip?.destinationCountry} ({currentOrder.trip?.destinationCity})
                </p>
                <p className="text-xs text-gray-500">Keberangkatan: {currentOrder.trip?.departDate || '-'}</p>
                <p className="text-xs text-gray-500">Kepulangan: {currentOrder.trip?.returnDate || '-'}</p>
              </div>
            </div>
          </div>

          {/* Order Items Table Card */}
          <div className="bg-white border border-gray-200 rounded-[12px] p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Barang Titipan</h3>
              {currentOrder.status !== 'done' && (
                <button
                  onClick={() => {
                    setEditingItem(null);
                    setItemForm({
                      itemName: '',
                      url: '',
                      qty: 1,
                      priceOriginal: 0,
                      currency: 'JPY',
                      priceIdr: 0,
                      notes: '',
                    });
                    setItemModalError(null);
                    setIsItemModalOpen(true);
                  }}
                  className="border border-gray-200 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-[8px] text-xs font-bold transition"
                >
                  + Tambah Barang
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Nama Barang</th>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Harga Asli</th>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Rupiah (IDR)</th>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Qty</th>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Subtotal</th>
                    {currentOrder.status !== 'done' && (
                      <th className="px-3 py-2.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Aksi</th>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {!currentOrder.items || currentOrder.items.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-6 text-sm text-gray-400">Belum ada barang titipan</td>
                    </tr>
                  ) : (
                    currentOrder.items.map((item: any) => (
                      <tr key={item.id}>
                        <td className="px-3 py-3 text-sm font-semibold text-gray-800">
                          {item.url ? (
                            <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                              {item.itemName}
                            </a>
                          ) : (
                            item.itemName
                          )}
                          {item.notes && <p className="text-xs text-gray-400 font-normal mt-0.5">{item.notes}</p>}
                        </td>
                        <td className="px-3 py-3 text-sm text-gray-600">
                          {item.priceOriginal} {item.currency}
                        </td>
                        <td className="px-3 py-3 text-sm text-gray-600">
                          {formatIDR(item.priceIdr)}
                        </td>
                        <td className="px-3 py-3 text-sm text-gray-600 font-medium">
                          x{item.qty}
                        </td>
                        <td className="px-3 py-3 text-sm text-gray-900 font-bold">
                          {formatIDR(item.priceIdr * item.qty)}
                        </td>
                        {currentOrder.status !== 'done' && (
                          <td className="px-3 py-3 text-right text-sm space-x-2">
                            <button
                              onClick={() => {
                                setEditingItem(item);
                                setItemForm({
                                  itemName: item.itemName,
                                  url: item.url || '',
                                  qty: item.qty,
                                  priceOriginal: item.priceOriginal,
                                  currency: item.currency,
                                  priceIdr: item.priceIdr,
                                  notes: item.notes || '',
                                });
                                setItemModalError(null);
                                setIsItemModalOpen(true);
                              }}
                              className="text-primary hover:text-primary-hover font-semibold"
                            >
                              Ubah
                            </button>
                            <button
                              onClick={() => handleDeleteItem(item.id)}
                              className="text-red-500 hover:text-red-700 font-semibold"
                            >
                              Hapus
                            </button>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Cost Summary & Invoice (Col span 1) */}
        <div className="space-y-6">
          {/* Price Summary Card */}
          <div className="bg-white border border-gray-200 rounded-[12px] p-6 space-y-4">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Ringkasan Biaya</h3>
            
            <div className="space-y-2.5 text-sm text-gray-600 border-b border-gray-100 pb-4">
              <div className="flex justify-between">
                <span>Subtotal Barang:</span>
                <span className="font-semibold text-gray-800">{formatIDR(itemsSubtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Jasa Titip ({currentOrder.feePct}%):</span>
                <span className="font-semibold text-gray-800">{formatIDR(orderFee)}</span>
              </div>
            </div>

            <div className="flex justify-between items-center text-md font-bold text-gray-900 pt-1">
              <span>Total Akhir:</span>
              <span className="text-primary text-lg">{formatIDR(orderTotal)}</span>
            </div>
          </div>

          {/* Invoice Card */}
          <div className="bg-white border border-gray-200 rounded-[12px] p-6 space-y-4">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Tagihan (Invoice)</h3>

            {invoiceError && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-[8px]">
                {invoiceError}
              </div>
            )}

            {currentOrder.invoice ? (
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-xs text-gray-400 font-semibold uppercase">No Invoice</p>
                  <p className="font-semibold text-gray-800 mt-0.5">{currentOrder.invoice.invoiceNo}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold uppercase">Jumlah Tagihan</p>
                  <p className="font-semibold text-gray-800 mt-0.5">{formatIDR(currentOrder.invoice.amountIdr)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-semibold uppercase">Status Pembayaran</p>
                  {currentOrder.invoice.status === 'paid' ? (
                    <span className="inline-block mt-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                      Lunas ({currentOrder.invoice.paymentMethod || '-'})
                    </span>
                  ) : (
                    <span className="inline-block mt-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                      Belum Lunas
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-gray-500">Belum ada tagihan yang dibuat untuk pesanan ini.</p>
                <button
                  onClick={handleGenerateInvoice}
                  disabled={invoiceLoading || currentOrder.items?.length === 0}
                  className="w-full bg-primary hover:bg-primary-hover disabled:bg-primary/50 text-white text-xs font-bold py-2 px-3 rounded-[8px] transition duration-200"
                >
                  {invoiceLoading ? 'Memproses...' : 'Generate Invoice'}
                </button>
                {currentOrder.items?.length === 0 && (
                  <p className="text-xs text-amber-500 font-medium">Tambahkan barang terlebih dahulu sebelum membuat tagihan.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Item Modal (Add / Edit) */}
      {isItemModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-gray-200 rounded-[12px] w-full max-w-md p-6 space-y-6">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="text-md font-bold text-gray-800">
                {editingItem ? 'Ubah Barang Titipan' : 'Tambah Barang Baru'}
              </h3>
              <button
                onClick={() => setIsItemModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 font-bold"
              >
                &times;
              </button>
            </div>

            {itemModalError && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-[8px]">
                {itemModalError}
              </div>
            )}

            <form onSubmit={handleItemSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Nama Barang</label>
                <input
                  type="text"
                  value={itemForm.itemName}
                  onChange={(e) => setItemForm((p) => ({ ...p, itemName: e.target.value }))}
                  placeholder="Contoh: Sepatu Nike Air Jordan 1"
                  className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">URL (Opsional)</label>
                <input
                  type="url"
                  value={itemForm.url}
                  onChange={(e) => setItemForm((p) => ({ ...p, url: e.target.value }))}
                  placeholder="https://..."
                  className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Mata Uang</label>
                  <select
                    value={itemForm.currency}
                    onChange={(e) => setItemForm((p) => ({ ...p, currency: e.target.value }))}
                    className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary bg-white"
                  >
                    <option value="JPY">JPY</option>
                    <option value="KRW">KRW</option>
                    <option value="USD">USD</option>
                    <option value="IDR">IDR</option>
                  </select>
                </div>

                <div className="col-span-1">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Harga Asli</label>
                  <input
                    type="number"
                    value={itemForm.priceOriginal}
                    onChange={(e) => setItemForm((p) => ({ ...p, priceOriginal: Number(e.target.value) }))}
                    className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="col-span-1">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Jumlah</label>
                  <input
                    type="number"
                    value={itemForm.qty}
                    onChange={(e) => setItemForm((p) => ({ ...p, qty: Number(e.target.value) }))}
                    className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Konversi Rupiah (IDR)</label>
                <input
                  type="number"
                  value={itemForm.priceIdr}
                  onChange={(e) => setItemForm((p) => ({ ...p, priceIdr: Number(e.target.value) }))}
                  className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary bg-gray-50 font-bold"
                />
                <p className="text-xs text-gray-400 mt-1">Dihitung otomatis berdasarkan kurs DB teranyar.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Catatan</label>
                <input
                  type="text"
                  value={itemForm.notes}
                  onChange={(e) => setItemForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="Contoh: Ukuran 42, warna hitam"
                  className="w-full border border-gray-200 rounded-[8px] p-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsItemModalOpen(false)}
                  className="w-1/2 border border-gray-200 hover:bg-gray-50 text-gray-700 py-2 rounded-[8px] text-sm font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={itemModalLoading}
                  className="w-1/2 bg-primary hover:bg-primary-hover disabled:bg-primary/50 text-white py-2 rounded-[8px] text-sm font-semibold transition"
                >
                  {itemModalLoading ? 'Memproses...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Status Confirmation Modal */}
      {isStatusConfirmOpen && nextStatus && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-gray-200 rounded-[12px] w-full max-w-md p-6 space-y-6">
            <h3 className="text-md font-bold text-gray-800">Ubah Status Pesanan</h3>
            
            {statusError && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-[8px]">
                {statusError}
              </div>
            )}

            <p className="text-sm text-gray-600">
              Apakah Anda yakin ingin memindahkan status pesanan ini dari{' '}
              <strong className="text-gray-800">{currentOrder.status}</strong> ke{' '}
              <strong className="text-primary">{nextStatus.value}</strong>?
            </p>

            <div className="flex space-x-3">
              <button
                type="button"
                onClick={() => setIsStatusConfirmOpen(false)}
                className="w-1/2 border border-gray-200 hover:bg-gray-50 text-gray-700 py-2.5 rounded-[8px] text-sm font-semibold transition"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleStatusTransition}
                disabled={statusLoading}
                className="w-1/2 bg-primary hover:bg-primary-hover disabled:bg-primary/50 text-white py-2.5 rounded-[8px] text-sm font-semibold transition"
              >
                {statusLoading ? 'Memproses...' : 'Ubah Status'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetailPage;

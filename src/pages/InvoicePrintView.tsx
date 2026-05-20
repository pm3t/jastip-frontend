import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useInvoices } from '../hooks/useInvoices';

const InvoicePrintView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentInvoice, loading, error, fetchInvoiceById } = useInvoices();

  useEffect(() => {
    if (id) {
      fetchInvoiceById(Number(id));
    }
  }, [id, fetchInvoiceById]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-gray-500 font-medium">
        Memuat invoice...
      </div>
    );
  }

  if (error || !currentInvoice) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 space-y-4">
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-[12px] max-w-md text-center">
          {error || 'Tagihan tidak ditemukan'}
        </div>
        <button
          onClick={() => navigate('/invoices')}
          className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-[8px] text-sm font-semibold transition"
        >
          Kembali ke Tagihan
        </button>
      </div>
    );
  }

  const { invoiceNo, paidAt, paymentMethod, status, order } = currentInvoice;
  const customer = order?.customer;
  const customerUser = customer?.user;
  const items = order?.items || [];
  const feePct = order?.feePct || 0;

  const subtotal = items.reduce((sum: number, item: any) => sum + parseFloat(item.priceIdr.toString()) * item.qty, 0);
  const feeVal = subtotal * (parseFloat(feePct.toString()) / 100);
  const total = subtotal + feeVal;

  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);
  };

  const formatDate = (dateStr: any) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 font-sans text-gray-800 print:bg-white print:py-0 print:px-0">
      {/* Print styles injection */}
      <style>{`
        @media print {
          body {
            background-color: white !important;
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
          .print-container {
            border: none !important;
            padding: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
          }
        }
      `}</style>

      {/* Control Buttons (No-print) */}
      <div className="max-w-3xl mx-auto mb-6 flex justify-between items-center no-print">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-sm font-semibold text-gray-600 hover:text-gray-900 bg-white border border-gray-200 px-4 py-2 rounded-[8px] transition duration-150"
        >
          &larr; Kembali
        </button>
        <button
          onClick={handlePrint}
          className="bg-primary hover:bg-primary-hover text-white text-sm font-semibold px-5 py-2 rounded-[8px] transition duration-200"
        >
          Cetak Invoice
        </button>
      </div>

      {/* Invoice Sheet */}
      <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-[12px] p-8 space-y-8 print-container">
        {/* Header (Logo + Agent Address) */}
        <div className="flex justify-between items-start border-b border-gray-100 pb-6">
          <div className="space-y-1">
            <span className="text-2xl font-bold text-primary tracking-tight">JasTip</span>
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Jasa Titipan Belanja Premium</p>
          </div>
          <div className="text-right text-xs text-gray-500 space-y-0.5">
            <p className="font-bold text-gray-700">JasTip Agent Head Office</p>
            <p>Jalan Jend. Sudirman Kav. 21, SCBD</p>
            <p>Jakarta Selatan, 12190</p>
            <p>Email: support@jastip.com</p>
          </div>
        </div>

        {/* Invoice Info & Customer Info */}
        <div className="grid grid-cols-2 gap-8 text-sm">
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Tagihan Ke:</h4>
            <div>
              <p className="font-bold text-gray-800">{customerUser?.name}</p>
              <p className="text-gray-500">IG: @{customer?.instagram || '-'}</p>
              <p className="text-gray-500">HP: {customerUser?.phone || '-'}</p>
              <p className="text-gray-500 max-w-xs">{customer?.address || '-'}</p>
            </div>
          </div>

          <div className="text-right space-y-1">
            <h3 className="text-lg font-bold text-gray-900 uppercase">FAKTUR / INVOICE</h3>
            <p className="text-gray-500"><span className="text-gray-400 font-medium">Nomor:</span> {invoiceNo}</p>
            <p className="text-gray-500"><span className="text-gray-400 font-medium">Tanggal Dibuat:</span> {formatDate(currentInvoice.createdAt)}</p>
            <p className="text-gray-500">
              <span className="text-gray-400 font-medium">Status:</span>{' '}
              <strong className={status === 'paid' ? 'text-purple-600' : 'text-red-500'}>
                {status === 'paid' ? 'LUNAS' : 'BELUM LUNAS'}
              </strong>
            </p>
          </div>
        </div>

        {/* Table Items */}
        <div className="border border-gray-100 rounded-[12px] overflow-hidden">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Nama Barang</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Harga Asli</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Harga Rupiah</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Qty</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
              {items.map((item: any) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-semibold text-gray-800">
                    {item.itemName}
                    {item.notes && <span className="block text-xs text-gray-400 font-normal mt-0.5">{item.notes}</span>}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-gray-500">
                    {item.priceOriginal} {item.currency}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {formatIDR(item.priceIdr)}
                  </td>
                  <td className="px-4 py-3 text-center font-bold">
                    {item.qty}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-gray-900">
                    {formatIDR(item.priceIdr * item.qty)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary (Subtotal, Fee, Total) */}
        <div className="flex justify-end">
          <div className="w-80 space-y-2.5 text-sm text-gray-600 border-t border-gray-100 pt-4">
            <div className="flex justify-between">
              <span>Subtotal Barang:</span>
              <span className="font-semibold text-gray-800">{formatIDR(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Jasa Titip ({feePct}%):</span>
              <span className="font-semibold text-gray-800">{formatIDR(feeVal)}</span>
            </div>
            <div className="flex justify-between items-center text-md font-bold text-gray-950 border-t border-dashed border-gray-200 pt-3">
              <span>TOTAL BAYAR:</span>
              <span className="text-primary text-lg">{formatIDR(total)}</span>
            </div>
          </div>
        </div>

        {/* Footer & Signature */}
        <div className="grid grid-cols-2 gap-8 border-t border-gray-100 pt-8 text-xs text-gray-500">
          <div className="space-y-2">
            <p className="font-bold text-gray-700">Keterangan Pembayaran:</p>
            {status === 'paid' ? (
              <div className="space-y-1">
                <p>Metode Pembayaran: <strong className="text-gray-800">{paymentMethod}</strong></p>
                <p>Tanggal Lunas: <strong className="text-gray-800">{formatDate(paidAt)}</strong></p>
              </div>
            ) : (
              <p>Harap melakukan pembayaran via Transfer Bank ke rekening berikut:<br />
              <strong>Bank BCA - 8021839281 (a.n JasTip Premium)</strong></p>
            )}
            {customer?.notes && (
              <div className="mt-4 pt-2 border-t border-gray-50">
                <p className="font-bold text-gray-700">Catatan Pelanggan:</p>
                <p className="italic">"{customer.notes}"</p>
              </div>
            )}
          </div>

          <div className="flex flex-col items-end justify-between h-28">
            <p>Hormat Kami,</p>
            <div className="text-center w-40">
              <div className="border-b border-gray-300 w-full mb-1"></div>
              <p className="font-semibold text-gray-700">JasTip Agent</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePrintView;

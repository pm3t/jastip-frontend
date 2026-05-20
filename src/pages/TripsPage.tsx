import React from 'react';

const TripsPage: React.FC = () => {
  return (
    <div className="bg-white border border-gray-200 rounded-[12px] p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">Jadwal Perjalanan (Trips)</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Negara</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Kota</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Tanggal Pergi</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Tanggal Pulang</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            <tr>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">Japan</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">Tokyo</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">2026-06-01</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">2026-06-10</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                  Open
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TripsPage;

import React from 'react';

const SettingsPage: React.FC = () => {
  return (
    <div className="bg-white border border-gray-200 rounded-[12px] p-6 space-y-6">
      <h2 className="text-xl font-semibold text-gray-800">Pengaturan</h2>
      
      <div className="space-y-4">
        <h3 className="text-md font-semibold text-gray-700">Profil Saya</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase">Nama</label>
            <input type="text" className="mt-1 w-full border border-gray-200 rounded-[8px] p-2 bg-gray-50 text-gray-600 focus:outline-none" value="Admin JasTip" readOnly />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase">Email</label>
            <input type="text" className="mt-1 w-full border border-gray-200 rounded-[8px] p-2 bg-gray-50 text-gray-600 focus:outline-none" value="admin@jastip.com" readOnly />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;

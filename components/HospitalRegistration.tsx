import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { BedType } from '../types';

interface HospitalRegistrationProps {
  onBack: () => void;
}

const HospitalRegistration: React.FC<HospitalRegistrationProps> = ({ onBack }) => {
  const { t, addHospital } = useAppContext();
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    visitingHours: '',
    bedCounts: {
        'General': 10,
        'Private': 5,
        'ICU': 2,
    }
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleBedCountChange = (type: BedType, value: string) => {
    const count = parseInt(value, 10);
    if (!isNaN(count) && count >= 0) {
        setFormData(prev => ({
            ...prev,
            bedCounts: {
                ...prev.bedCounts,
                [type]: count,
            }
        }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addHospital(formData);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="p-4 text-center flex flex-col items-center justify-center h-full">
        <h2 className="text-xl font-bold text-green-600">Registration Successful!</h2>
        <p className="text-gray-600 mt-2">Your hospital has been added to the platform.</p>
        <button onClick={onBack} className="mt-6 bg-blue-600 text-white font-bold py-2 px-6 rounded-xl hover:bg-blue-700 transition-colors">
          {t('goBack')}
        </button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <button onClick={onBack} className="text-blue-500 hover:text-blue-700 text-sm font-medium mb-4">&larr; {t('goBack')}</button>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">{t('registerNewHospital')}</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Hospital Name</label>
          <input type="text" name="name" onChange={handleChange} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Address</label>
          <input type="text" name="address" onChange={handleChange} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Phone Number</label>
          <input type="tel" name="phone" onChange={handleChange} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Visiting Hours (e.g., 4PM - 6PM)</label>
          <input type="text" name="visitingHours" onChange={handleChange} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Bed Counts</label>
            <div className="grid grid-cols-3 gap-2 mt-1">
                <div>
                    <label className="text-xs text-gray-500">General</label>
                    <input type="number" value={formData.bedCounts.General} onChange={(e) => handleBedCountChange('General', e.target.value)} className="mt-1 block w-full px-2 py-2 text-sm bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
                 <div>
                    <label className="text-xs text-gray-500">Private</label>
                    <input type="number" value={formData.bedCounts.Private} onChange={(e) => handleBedCountChange('Private', e.target.value)} className="mt-1 block w-full px-2 py-2 text-sm bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
                 <div>
                    <label className="text-xs text-gray-500">ICU</label>
                    <input type="number" value={formData.bedCounts.ICU} onChange={(e) => handleBedCountChange('ICU', e.target.value)} className="mt-1 block w-full px-2 py-2 text-sm bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500" />
                </div>
            </div>
        </div>
        <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 !mt-6 active:scale-95">
          {t('register')}
        </button>
      </form>
    </div>
  );
};

export default HospitalRegistration;
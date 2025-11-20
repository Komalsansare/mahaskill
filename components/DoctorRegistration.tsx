import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

interface DoctorRegistrationProps {
  onBack: () => void;
}

const DoctorRegistration: React.FC<DoctorRegistrationProps> = ({ onBack }) => {
  const { t, addDoctor } = useAppContext();
  const [formData, setFormData] = useState({
    name: '',
    mrName: '',
    centerName: '',
    centerMrName: '',
    address: '',
    phone: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addDoctor(formData);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="p-4 text-center flex flex-col items-center justify-center h-full">
        <h2 className="text-xl font-bold text-green-600">Registration Successful!</h2>
        <p className="text-gray-600 mt-2">Your Health Center has been added to the platform.</p>
        <button onClick={onBack} className="mt-6 bg-blue-600 text-white font-bold py-2 px-6 rounded-xl hover:bg-blue-700 transition-colors">
          {t('goBack')}
        </button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <button onClick={onBack} className="text-blue-500 hover:text-blue-700 text-sm font-medium mb-4">&larr; {t('goBack')}</button>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">{t('registerNewHealthCenter')}</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Health Center Name (English)</label>
          <input type="text" name="centerName" onChange={handleChange} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Health Center Name (Marathi)</label>
          <input type="text" name="centerMrName" onChange={handleChange} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Doctor's Name (English)</label>
          <input type="text" name="name" onChange={handleChange} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Doctor's Name (Marathi)</label>
          <input type="text" name="mrName" onChange={handleChange} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Address</label>
          <input type="text" name="address" onChange={handleChange} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">Phone Number</label>
          <input type="tel" name="phone" onChange={handleChange} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
        </div>
        <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 !mt-6 active:scale-95">
          {t('register')}
        </button>
      </form>
    </div>
  );
};

export default DoctorRegistration;
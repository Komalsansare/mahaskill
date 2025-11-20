import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Gender, Patient } from '../types';

interface PatientRegistrationProps {
  onBack: () => void;
  onSuccess: (newPatient: Patient) => void;
  initialPhone?: string;
}

const PatientRegistration: React.FC<PatientRegistrationProps> = ({ onBack, onSuccess, initialPhone = '' }) => {
  const { t, addPatient, findPatientByPhone } = useAppContext();
  const [formData, setFormData] = useState({
    name: '',
    mrName: '',
    gender: Gender.MALE,
    phone: initialPhone,
  });
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (findPatientByPhone(formData.phone)) {
        setError('A patient with this phone number already exists.');
        return;
    }
    const newPatient = addPatient(formData);
    onSuccess(newPatient);
  };

  return (
    <div className="p-4">
      <button onClick={onBack} className="text-blue-500 hover:text-blue-700 text-sm font-medium mb-4">&larr; {t('goBack')}</button>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">{t('newPatientRegister')}</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">{t('patientName')} {t('inEnglish')}</label>
          <input type="text" name="name" value={formData.name} onChange={handleChange} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">{t('patientName')} {t('inMarathi')}</label>
          <input type="text" name="mrName" value={formData.mrName} onChange={handleChange} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">{t('gender')}</label>
          <div className="flex space-x-2 mt-1">
              <button type="button" onClick={() => setFormData({...formData, gender: Gender.MALE})} className={`flex-1 py-2 px-2 text-sm font-medium rounded-lg border transition-all ${formData.gender === Gender.MALE ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}>{t('male')}</button>
              <button type="button" onClick={() => setFormData({...formData, gender: Gender.FEMALE})} className={`flex-1 py-2 px-2 text-sm font-medium rounded-lg border transition-all ${formData.gender === Gender.FEMALE ? 'bg-pink-500 text-white border-pink-500' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}>{t('female')}</button>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">{t('phone')}</label>
          <input 
            type="tel" 
            name="phone" 
            value={formData.phone}
            onChange={handleChange} 
            className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 read-only:bg-gray-100" 
            required 
            readOnly={!!initialPhone}
          />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 !mt-6 active:scale-95">
          {t('register')}
        </button>
      </form>
    </div>
  );
};

export default PatientRegistration;
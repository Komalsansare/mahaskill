import React from 'react';
import type { Doctor } from '../types';
import { Language } from '../types';
import { useAppContext } from '../context/AppContext';

interface DoctorSettingsViewProps {
  doctor: Doctor;
  onSwitchProfile: () => void;
}

const DoctorSettingsView: React.FC<DoctorSettingsViewProps> = ({ doctor, onSwitchProfile }) => {
    const { t, language } = useAppContext();
    
    const displayName = language === Language.MR ? doctor.mrName : doctor.name;
    const displayCenterName = language === Language.MR ? doctor.centerMrName : doctor.centerName;

    return (
        <div className="p-4 space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">{t('settings')}</h2>
            </div>

            <div className="bg-white p-4 rounded-xl border">
                <h3 className="font-bold text-gray-700 mb-2">Profile</h3>
                <div className="space-y-1 text-sm text-gray-600">
                    <p><span className="font-semibold text-gray-800">Name:</span> {displayName}</p>
                    <p><span className="font-semibold text-gray-800">Center:</span> {displayCenterName}</p>
                    <p><span className="font-semibold text-gray-800">Phone:</span> {doctor.phone}</p>
                    <p><span className="font-semibold text-gray-800">Address:</span> {doctor.address}</p>
                </div>
            </div>
            
            <button 
                onClick={onSwitchProfile} 
                className="w-full bg-gray-200 text-gray-700 font-bold py-3 px-4 rounded-xl hover:bg-gray-300 transition-colors active:scale-95"
            >
                Switch Health Center Profile
            </button>
        </div>
    );
};

export default DoctorSettingsView;

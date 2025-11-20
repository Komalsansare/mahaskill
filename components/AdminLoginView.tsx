import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import type { Hospital } from '../types';
import HospitalRegistration from './HospitalRegistration';

interface AdminLoginViewProps {
  onSelectHospital: (hospitalId: string) => void;
  onBack: () => void;
}

const HospitalCard: React.FC<{ hospital: Hospital; onSelect: () => void }> = ({ hospital, onSelect }) => (
    <button
        onClick={onSelect}
        className="w-full text-left p-4 bg-white rounded-xl border border-gray-200 shadow-sm hover:border-blue-500 hover:bg-blue-50 transition-all flex items-center space-x-4 active:scale-95"
    >
        <div className="bg-blue-100 p-3 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
        </div>
        <div>
            <h3 className="font-bold text-gray-800">{hospital.name}</h3>
            <p className="text-sm text-gray-500">{hospital.address}</p>
        </div>
    </button>
);

const AdminLoginView: React.FC<AdminLoginViewProps> = ({ onSelectHospital, onBack }) => {
    const { t, hospitals } = useAppContext();
    const [isRegistering, setIsRegistering] = useState(false);

    if (isRegistering) {
        return <HospitalRegistration onBack={() => setIsRegistering(false)} />;
    }

    return (
        <div className="p-4 h-full flex flex-col">
            <button onClick={onBack} className="text-blue-500 hover:text-blue-700 text-sm font-medium mb-4 self-start active:text-blue-800">&larr; {t('goBack')}</button>
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">{t('selectHospital')}</h2>
                <p className="text-gray-500">{t('chooseHospitalPrompt')}</p>
            </div>
            <div className="space-y-3 overflow-y-auto flex-grow">
                {hospitals.map(hospital => (
                    <HospitalCard key={hospital.id} hospital={hospital} onSelect={() => onSelectHospital(hospital.id)} />
                ))}
            </div>
             <div className="mt-4 pt-4 border-t">
                <button 
                    onClick={() => setIsRegistering(true)}
                    className="w-full text-center py-3 px-4 bg-green-100 text-green-800 font-semibold rounded-lg hover:bg-green-200 transition-colors"
                >
                    {t('registerNewHospital')}
                </button>
            </div>
        </div>
    );
};

export default AdminLoginView;
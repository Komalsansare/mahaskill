import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import type { Doctor } from '../types';
import { Language } from '../types';
import DoctorRegistration from './DoctorRegistration';

interface DoctorLoginViewProps {
  onSelectDoctor: (doctorId: string) => void;
  onBack: () => void;
}

const DoctorCard: React.FC<{ doctor: Doctor; onSelect: () => void }> = ({ doctor, onSelect }) => {
    const { language } = useAppContext();
    const displayName = language === Language.MR ? doctor.centerMrName : doctor.centerName;
    const doctorName = language === Language.MR ? doctor.mrName : doctor.name;
    return (
        <button
            onClick={onSelect}
            className="w-full text-left p-4 bg-white rounded-xl border border-gray-200 shadow-sm hover:border-blue-500 hover:bg-blue-50 transition-all flex items-center space-x-4 active:scale-95"
        >
            <div className="bg-blue-100 p-3 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
            </div>
            <div>
                <h3 className="font-bold text-gray-800">{displayName}</h3>
                <p className="text-sm text-gray-500">{doctorName}</p>
            </div>
        </button>
    );
};

const DoctorLoginView: React.FC<DoctorLoginViewProps> = ({ onSelectDoctor, onBack }) => {
    const { t, doctors } = useAppContext();
    const [searchTerm, setSearchTerm] = useState('');
    const [isRegistering, setIsRegistering] = useState(false);

    const filteredDoctors = useMemo(() => {
        if (!searchTerm) {
            return doctors;
        }
        const lowercasedTerm = searchTerm.toLowerCase();
        return doctors.filter(doctor => 
            doctor.name.toLowerCase().includes(lowercasedTerm) ||
            doctor.mrName.includes(searchTerm) ||
            doctor.centerName.toLowerCase().includes(lowercasedTerm) ||
            doctor.centerMrName.includes(searchTerm)
        );
    }, [doctors, searchTerm]);
    
    if (isRegistering) {
        return <DoctorRegistration onBack={() => setIsRegistering(false)} />;
    }

    return (
        <div className="p-4 h-full flex flex-col">
            <button onClick={onBack} className="text-blue-500 hover:text-blue-700 text-sm font-medium mb-4 self-start active:text-blue-800">&larr; {t('goBack')}</button>
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">{t('selectHealthCenterProfile')}</h2>
                <p className="text-gray-500">{t('chooseHealthCenterProfilePrompt')}</p>
            </div>
            <div className="mb-4">
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={t('searchForHealthCenterPlaceholder')}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>
            <div className="space-y-3 overflow-y-auto flex-grow">
                {filteredDoctors.length > 0 ? (
                    filteredDoctors.map(doctor => (
                        <DoctorCard key={doctor.id} doctor={doctor} onSelect={() => onSelectDoctor(doctor.id)} />
                    ))
                ) : (
                    <p className="text-center text-gray-500 pt-8">{t('noHealthCentersFound')}</p>
                )}
            </div>
             <div className="mt-4 pt-4 border-t">
                <button 
                    onClick={() => setIsRegistering(true)}
                    className="w-full text-center py-3 px-4 bg-green-100 text-green-800 font-semibold rounded-lg hover:bg-green-200 transition-colors"
                >
                    {t('registerNewHealthCenter')}
                </button>
            </div>
        </div>
    );
};

export default DoctorLoginView;
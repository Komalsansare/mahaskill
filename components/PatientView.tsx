
import React, { useState, useEffect } from 'react';
// FIX: Separated type imports from value imports. `Language` and `Gender` are enums used as values.
import type { Patient, Referral } from '../types';
import { Language, Gender } from '../types';
import { useAppContext } from '../context/AppContext';
import PatientRegistration from './PatientRegistration';
import PatientDashboard from './PatientDashboard';

interface PatientViewProps {
  onBack: () => void;
  initialReferralId: string | null;
}

const PatientView: React.FC<PatientViewProps> = ({ onBack, initialReferralId }) => {
  const { t, language, findPatientByPhone, referrals, patients } = useAppContext();
  
  const [loggedInPatient, setLoggedInPatient] = useState<Patient | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [foundPatients, setFoundPatients] = useState<Patient[]>([]);

  useEffect(() => {
    if (initialReferralId) {
        const referral = referrals.find(r => r.id.toLowerCase() === initialReferralId.toLowerCase());
        if (referral) {
            const patient = patients.find(p => p.id === referral.patientId);
            if (patient) {
                setLoggedInPatient(patient);
            }
        }
    }
  }, [initialReferralId, referrals, patients]);


  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFoundPatients([]);

    const term = searchTerm.trim();
    if (!term) {
        setError(t('enterPatientNameOrIdPrompt'));
        return;
    }
    
    const lowercasedTerm = term.toLowerCase();

    // 1. Search by Referral ID (exact match)
    const referralById = referrals.find(r => r.id.toLowerCase() === lowercasedTerm);
    if (referralById) {
        const patient = patients.find(p => p.id === referralById.patientId);
        if (patient) {
            setLoggedInPatient(patient);
            return;
        }
    }

    // 2. Search by Phone Number (exact match)
    const patientByPhone = findPatientByPhone(term);
    if (patientByPhone) {
        setLoggedInPatient(patientByPhone);
        return;
    }

    // 3. Search by Name (includes)
    const patientsByName = patients.filter(p => 
        p.name.toLowerCase().includes(lowercasedTerm) ||
        p.mrName.includes(term)
    );

    if (patientsByName.length === 1) {
        setLoggedInPatient(patientsByName[0]);
    } else if (patientsByName.length > 1) {
        setFoundPatients(patientsByName);
    } else {
        setError(t('patientNotFound'));
    }
  };

  const handleRegistrationSuccess = (newPatient: Patient) => {
    setLoggedInPatient(newPatient);
    setIsRegistering(false);
  };
  
  if (loggedInPatient) {
    return <PatientDashboard patient={loggedInPatient} onLogout={() => {
        setLoggedInPatient(null);
        setSearchTerm('');
        setFoundPatients([]);
    }} />;
  }
  
  if (isRegistering) {
      return <PatientRegistration onBack={() => setIsRegistering(false)} onSuccess={handleRegistrationSuccess} initialPhone={searchTerm.match(/^\d{10}$/) ? searchTerm : ''} />;
  }
  
  if (foundPatients.length > 0) {
    return (
      <div className="p-4">
        <button onClick={() => setFoundPatients([])} className="text-blue-500 hover:text-blue-700 text-sm font-medium mb-4 active:text-blue-800">&larr; {t('backToSearch')}</button>
        <h3 className="text-xl font-bold text-gray-800 mb-4">{t('multiplePatientsFound')}</h3>
        <p className="text-sm text-gray-600 mb-4">{t('selectYourRecordPrompt')}</p>
        <div className="space-y-2">
            {foundPatients.map(p => {
                const displayName = language === Language.MR ? p.mrName : p.name;
                return (
                    <button key={p.id} onClick={() => setLoggedInPatient(p)} className="w-full text-left p-3 bg-white hover:bg-blue-50 border rounded-lg flex items-center space-x-3 transition-colors">
                         <div className="text-2xl">{p.gender === Gender.MALE ? '👨' : '👩'}</div>
                         <div>
                            <p className="font-semibold">{displayName}</p>
                            <p className="text-xs text-gray-500 font-mono">Phone: ...{p.phone.slice(-4)}</p>
                         </div>
                    </button>
                )
            })}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <button onClick={onBack} className="text-blue-500 hover:text-blue-700 text-sm font-medium mb-6 active:text-blue-800">&larr; {t('goBack')}</button>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">{t('patientLogin')}</h2>
      <form onSubmit={handleSearch} className="space-y-4">
          <div>
            <label htmlFor="searchTerm" className="block text-sm font-medium text-gray-600 mb-1">{t('loginWithPhone')}</label> 
            <input 
                type="text" 
                id="searchTerm" 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                placeholder={t('enterPatientNameOrId')}
                required 
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 active:scale-95 active:bg-blue-800">
            {t('login')}
          </button>
      </form>
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-gray-300" />
        </div>
        <div className="relative flex justify-center">
            <span className="bg-gray-50 px-2 text-sm text-gray-500">{t('or')}</span>
        </div>
      </div>
      <button onClick={() => setIsRegistering(true)} className="w-full text-center py-3 px-4 bg-green-100 text-green-800 font-semibold rounded-lg hover:bg-green-200 transition-colors">
        {t('newPatientRegister')}
      </button>
    </div>
  );
};

export default PatientView;

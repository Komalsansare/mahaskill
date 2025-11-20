
import React, { useState, useEffect } from 'react';
import { UserRole } from './types';
import DoctorView from './components/DoctorView';
import PatientView from './components/PatientView';
import AdminView from './components/AdminView';
import RoleSelector from './components/RoleSelector';
import LanguageSwitcher from './components/LanguageSwitcher';
import WelcomeScreen from './components/WelcomeScreen';
import SubscriptionView from './components/SubscriptionView';
import { useAppContext } from './context/AppContext';
import FeedbackView from './components/FeedbackView';
import DonationView from './components/DonationView';
import AdminLoginView from './components/AdminLoginView';
import DoctorLoginView from './components/DoctorLoginView';
import RelativeView from './components/RelativeView';

type View = 'ROLE' | 'SUBSCRIPTION' | 'FEEDBACK' | 'DONATION';

function App() {
  const [role, setRole] = useState<UserRole | null>(null);
  const [sharedPatientId, setSharedPatientId] = useState<string | null>(null);
  const [selectedHospitalId, setSelectedHospitalId] = useState<string | null>(null);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
  const [showWelcome, setShowWelcome] = useState(true);
  const [currentView, setCurrentView] = useState<View>('ROLE');
  const { t, populateDemoData, clearReferrals, referrals } = useAppContext();
  
  // FIX: Added a useEffect to set a stable viewport height variable (--vh).
  // This prevents the main container from resizing when the mobile keyboard appears,
  // which can hide input fields and make them unusable.
  useEffect(() => {
    const setVhVariable = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
    };

    window.addEventListener('resize', setVhVariable);
    setVhVariable(); // Initial call

    return () => window.removeEventListener('resize', setVhVariable);
  }, []);

  useEffect(() => {
    // Check for a shared patient ID in the URL on initial load
    const params = new URLSearchParams(window.location.search);
    const patientIdFromUrl = params.get('patientId');
    if (patientIdFromUrl) {
      setSharedPatientId(patientIdFromUrl);
      setRole(UserRole.PATIENT);
      setShowWelcome(false); // Skip welcome screen if accessing via share link
      // Clean the URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const resetApp = () => {
    setCurrentView('ROLE');
    setRole(null);
    setSelectedHospitalId(null);
    setSelectedDoctorId(null);
    setSharedPatientId(null);
  };
  
  const backToHospitalSelection = () => {
    setSelectedHospitalId(null);
  }
  
  const backToDoctorSelection = () => {
    setSelectedDoctorId(null);
  }

  const handleSelectHospital = (hospitalId: string) => {
      setSelectedHospitalId(hospitalId);
  }

  const handleSelectDoctor = (doctorId: string) => {
      setSelectedDoctorId(doctorId);
  }

  const renderContent = () => {
    if (role) {
      switch (role) {
        case UserRole.DOCTOR:
          if (selectedDoctorId) {
            return <DoctorView doctorId={selectedDoctorId} onBack={backToDoctorSelection} />;
          }
          return <DoctorLoginView onSelectDoctor={handleSelectDoctor} onBack={resetApp} />;
        case UserRole.PATIENT:
          return <PatientView onBack={resetApp} initialReferralId={sharedPatientId} />;
        case UserRole.RELATIVE:
          return <RelativeView onBack={resetApp} />;
        case UserRole.ADMIN:
          if (selectedHospitalId) {
            return <AdminView hospitalId={selectedHospitalId} onBack={backToHospitalSelection} />;
          }
          return <AdminLoginView onSelectHospital={handleSelectHospital} onBack={resetApp} />;
        default:
          setRole(null);
          setCurrentView('ROLE');
          break;
      }
    }

    switch (currentView) {
      case 'ROLE':
        return <RoleSelector 
          onSelectRole={setRole} 
          onManageSubscription={() => setCurrentView('SUBSCRIPTION')}
          onFeedback={() => setCurrentView('FEEDBACK')}
          onDonate={() => setCurrentView('DONATION')}
        />;
      case 'SUBSCRIPTION':
        return <SubscriptionView onBack={() => setCurrentView('ROLE')} />;
      case 'FEEDBACK':
        return <FeedbackView onBack={() => setCurrentView('ROLE')} />;
      case 'DONATION':
        return <DonationView onBack={() => setCurrentView('ROLE')} />;
      default:
        return <RoleSelector 
          onSelectRole={setRole} 
          onManageSubscription={() => setCurrentView('SUBSCRIPTION')}
          onFeedback={() => setCurrentView('FEEDBACK')}
          onDonate={() => setCurrentView('DONATION')}
        />;
    }
  };

  if (showWelcome) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-black flex items-center justify-center p-4">
        <div className="w-full max-w-sm aspect-[9/16] rounded-2xl shadow-2xl overflow-hidden">
          <WelcomeScreen onProceed={() => setShowWelcome(false)} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-black flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden h-[calc(95*var(--vh))] flex flex-col relative">
        <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex justify-between items-center z-10">
          <h1 className="text-lg font-semibold text-gray-800">{t('appTitle')}</h1>
          <div className="flex items-center space-x-2">
            <button onClick={resetApp} className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
              {t('homepage')}
            </button>
            <LanguageSwitcher />
          </div>
        </header>
        <main className="flex-grow overflow-y-auto bg-gray-50">
          {renderContent()}
        </main>
      </div>
       <footer className="text-center mt-4">
          <p className="text-xs text-gray-400">
              Created by Mahaskill Tech Innovative Foundation
          </p>
           <div className="flex justify-center items-center space-x-4 mt-2">
            <button onClick={populateDemoData} className="text-xs text-blue-500 hover:underline">
              Load Demo Data ({referrals.length})
            </button>
            <button onClick={clearReferrals} className="text-xs text-red-500 hover:underline">
              Clear All Data
            </button>
          </div>
      </footer>
    </div>
  );
}

export default App;

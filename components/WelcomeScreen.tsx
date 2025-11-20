import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { 
    HEALTH_CONNECT_ILLUSTRATION_SVG, 
    ICON_FAST_REFERRAL_SVG,
    ICON_LIVE_TRACKING_SVG,
    ICON_BED_INFO_SVG
} from './WelcomeAssets';
import LanguageSwitcher from './LanguageSwitcher';
import DemoModal from './demos/DemoModal';
import ReferralDemo from './demos/ReferralDemo';
import TrackingDemo from './demos/TrackingDemo';
import BedDemo from './demos/BedDemo';

interface WelcomeScreenProps {
  onProceed: () => void;
}

type DemoType = 'REFERRAL' | 'TRACKING' | 'BEDS';

const Feature: React.FC<{ icon: string, title: string, onClick: () => void }> = ({ icon, title, onClick }) => (
    <button onClick={onClick} className="flex flex-col items-center text-center group">
        <div className="bg-white rounded-full p-3 shadow-md mb-2 group-hover:shadow-lg group-hover:scale-110 transition-transform duration-300">
            <img src={icon} alt="" className="w-6 h-6" />
        </div>
        <p className="text-xs font-semibold text-gray-700">{title}</p>
    </button>
);

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onProceed }) => {
  const { t } = useAppContext();
  const [activeDemo, setActiveDemo] = useState<DemoType | null>(null);

  const getDemoTitle = (demo: DemoType | null) => {
    switch(demo) {
        case 'REFERRAL': return t('featureSwiftReferrals');
        case 'TRACKING': return t('featureLiveTracking');
        case 'BEDS': return t('featureBedAvailability');
        default: return '';
    }
  }

  return (
    <>
    <div 
      className="relative w-full h-full bg-gradient-to-br from-blue-50 via-gray-50 to-teal-50 flex flex-col items-center justify-between text-gray-800 p-6 text-center"
    >
        <style>{`
            @keyframes fadeInUp {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }
            .animate-fadeInUp { animation: fadeInUp 0.8s ease-out forwards; }
            .delay-1 { animation-delay: 0.2s; opacity: 0; }
            .delay-2 { animation-delay: 0.4s; opacity: 0; }
            .delay-3 { animation-delay: 0.6s; opacity: 0; }
        `}</style>
        
        <header className="w-full flex justify-between items-center animate-fadeInUp">
            <h1 className="text-xl font-bold text-gray-800">{t('appTitle')}</h1>
            <LanguageSwitcher />
        </header>

        <main className="flex flex-col items-center justify-center flex-grow">
            <img 
              src={HEALTH_CONNECT_ILLUSTRATION_SVG}
              alt="Connected Healthcare Illustration" 
              className="w-48 h-48 object-contain mb-4 animate-fadeInUp delay-1"
            />
            <h2 className="text-2xl font-extrabold text-gray-900 leading-tight animate-fadeInUp delay-2">
                {t('welcomeTagline')}
            </h2>
            <p className="text-md text-gray-600 mt-2 max-w-sm animate-fadeInUp delay-2">
                {t('welcomeMessage')}
            </p>
        </main>
        
        <footer className="w-full animate-fadeInUp delay-3">
             <div className="grid grid-cols-3 gap-4 mb-8">
                <Feature icon={ICON_FAST_REFERRAL_SVG} title={t('featureSwiftReferrals')} onClick={() => setActiveDemo('REFERRAL')} />
                <Feature icon={ICON_LIVE_TRACKING_SVG} title={t('featureLiveTracking')} onClick={() => setActiveDemo('TRACKING')} />
                <Feature icon={ICON_BED_INFO_SVG} title={t('featureBedAvailability')} onClick={() => setActiveDemo('BEDS')} />
            </div>
            <button 
              onClick={onProceed} 
              className="w-full bg-blue-600 text-white font-bold py-4 px-4 rounded-xl hover:bg-blue-700 transition-all duration-300 shadow-lg shadow-blue-500/30 active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
                {t('proceed')}
            </button>
        </footer>
    </div>
    {activeDemo && (
        <DemoModal title={getDemoTitle(activeDemo)} onClose={() => setActiveDemo(null)}>
            {activeDemo === 'REFERRAL' && <ReferralDemo />}
            {activeDemo === 'TRACKING' && <TrackingDemo />}
            {activeDemo === 'BEDS' && <BedDemo />}
        </DemoModal>
    )}
    </>
  );
};

export default WelcomeScreen;

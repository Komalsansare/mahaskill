import React from 'react';
import { useAppContext } from '../context/AppContext';

// Simple placeholder for a QR code
const QrCodePlaceholder = () => (
    <svg width="150" height="150" viewBox="0 0 100 100" className="mx-auto bg-white p-2 rounded-lg shadow-md">
        <rect width="30" height="30" fill="black" />
        <rect x="70" width="30" height="30" fill="black" />
        <rect y="70" width="30" height="30" fill="black" />
        <rect x="40" width="10" height="10" fill="black" />
        <rect x="60" y="10" width="10" height="10" fill="black" />
        <rect x="40" y="20" width="10" height="10" fill="black" />
        <rect x="60" y="30" width="10" height="10" fill="black" />
        <rect x="10" y="40" width="10" height="10" fill="black" />
        <rect x="30" y="40" width="10" height="10" fill="black" />
        <rect x="50" y="50" width="10" height="10" fill="black" />
        <rect x="70" y="50" width="10" height="10" fill="black" />
        <rect x="90" y="50" width="10" height="10" fill="black" />
        <rect x="10" y="60" width="10" height="10" fill="black" />
        <rect x="30" y="60" width="10" height="10" fill="black" />
        <rect x="50" y="70" width="10" height="10" fill="black" />
        <rect x="70" y="70" width="10" height="10" fill="black" />
        <rect x="90" y="70" width="10" height="10" fill="black" />
    </svg>
);


interface DonationViewProps {
  onBack: () => void;
}

const DonationView: React.FC<DonationViewProps> = ({ onBack }) => {
  const { t } = useAppContext();

  return (
    <div className="flex flex-col h-full p-4">
      <button onClick={onBack} className="text-blue-500 hover:text-blue-700 text-sm font-medium self-start active:text-blue-800">&larr; {t('goBack')}</button>
      <div className="text-center mt-8 flex flex-col flex-grow items-center justify-center">
        <div className="text-5xl mb-4">💚</div>
        <h2 className="text-2xl font-bold text-gray-800">{t('supportOurCause')}</h2>
        <p className="text-gray-600 mt-2 mb-8 max-w-sm mx-auto">{t('donationInfo')}</p>

        <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl p-6 my-4">
          <QrCodePlaceholder />
          <p className="mt-4 font-semibold text-gray-700">{t('scanToDonate')}</p>
        </div>

      </div>
    </div>
  );
};

export default DonationView;
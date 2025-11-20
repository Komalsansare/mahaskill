import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

interface SubscriptionViewProps {
  onBack: () => void;
}

const SubscriptionView: React.FC<SubscriptionViewProps> = ({ onBack }) => {
  const { t } = useAppContext();
  const [isAutopay, setIsAutopay] = useState(true);

  return (
    <div className="flex flex-col h-full p-4">
      <button onClick={onBack} className="text-blue-500 hover:text-blue-700 text-sm font-medium self-start active:text-blue-800">&larr; {t('goBack')}</button>
      <div className="text-center mt-8 flex flex-col flex-grow">
        <div className="text-5xl mb-4">💳</div>
        <h2 className="text-2xl font-bold text-gray-800">{t('monthlySubscription')}</h2>
        <p className="text-gray-600 mt-2 mb-6">{t('subscriptionDesc')}</p>

        <div className="bg-blue-50 border-2 border-dashed border-blue-200 rounded-xl p-6 my-4">
          <p className="text-5xl font-bold text-blue-600">
            ₹99<span className="text-lg font-medium text-gray-500">/month</span>
          </p>
        </div>

        <div className="flex items-center justify-center space-x-3 bg-gray-100 p-3 rounded-lg mt-auto">
          <label htmlFor="autopay" className="text-sm font-medium text-gray-700">{t('enableAutopay')}</label>
          <button onClick={() => setIsAutopay(!isAutopay)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isAutopay ? 'bg-blue-600' : 'bg-gray-300'}`}>
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isAutopay ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        <button className="mt-4 w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 active:scale-95 active:bg-blue-800">
          {t('subscribeNow')}
        </button>
      </div>
    </div>
  );
};

export default SubscriptionView;
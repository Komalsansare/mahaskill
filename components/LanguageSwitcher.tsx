
import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Language } from '../types';

const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage } = useAppContext();

  const toggleLanguage = () => {
    const newLang = language === Language.EN ? Language.MR : Language.EN;
    setLanguage(newLang);
  };

  return (
    <button
      onClick={toggleLanguage}
      className="bg-gray-100 text-gray-700 font-medium py-1.5 px-3 rounded-lg text-xs shadow-sm hover:bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      {language === Language.EN ? 'मराठी' : 'English'}
    </button>
  );
};

export default LanguageSwitcher;

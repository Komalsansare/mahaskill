
import React, { useState, useEffect, useRef } from 'react';
import type { Referral } from '../types';
import { Language, Gender } from '../types';
import { useAppContext } from '../context/AppContext';
import PatientJourneyStatus from './PatientJourneyStatus';

const RelativeView: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { t, language, referrals, addMessageToReferral } = useAppContext();

  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [selectedReferral, setSelectedReferral] = useState<Referral | null>(null);
  const [foundReferrals, setFoundReferrals] = useState<Referral[]>([]);
  const [messageText, setMessageText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [relativeName, setRelativeName] = useState('');
  const [isNameSet, setIsNameSet] = useState(false);

  useEffect(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedReferral?.messages]);


  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSelectedReferral(null);
    setFoundReferrals([]);

    const term = searchTerm.trim();
    if (!term) {
      setError(t('enterPatientNameOrIdPrompt'));
      return;
    }
    const lowercasedTerm = term.toLowerCase();
    
    // Check for exact Referral ID match
    const referralById = referrals.find(r => r.id.toLowerCase() === lowercasedTerm);
    if (referralById) {
        setSelectedReferral(referralById);
        return;
    }

    // Check for name match
    const referralsByName = referrals.filter(r => 
        r.patientName.toLowerCase().includes(lowercasedTerm) ||
        r.patientMrName.includes(term)
    );

    if (referralsByName.length === 1) {
        setSelectedReferral(referralsByName[0]);
    } else if (referralsByName.length > 1) {
        setFoundReferrals(referralsByName);
    } else {
        setError(t('patientNotFound'));
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
      e.preventDefault();
      if (!messageText.trim() || !selectedReferral) return;
      addMessageToReferral(selectedReferral.id, messageText, 'relative', relativeName);
      setMessageText('');
  };

  const resetSearch = () => {
    setSelectedReferral(null);
    setFoundReferrals([]);
    setSearchTerm('');
    setError('');
    setRelativeName('');
    setIsNameSet(false);
  };
  
  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (relativeName.trim()) {
      setIsNameSet(true);
    }
  };

  if (selectedReferral) {
    if (!isNameSet) {
      const patientDisplayName = language === Language.MR ? selectedReferral.patientMrName : selectedReferral.patientName;
      return (
        <div className="p-4 flex flex-col h-full">
            <button onClick={resetSearch} className="text-blue-500 hover:text-blue-700 text-sm font-medium mb-4 self-start">&larr; {t('backToSearch')}</button>
            <div className="flex-grow flex flex-col items-center justify-center text-center">
                <img src={selectedReferral.patientAvatar} alt="Patient" className="w-20 h-20 rounded-full object-cover mb-2 border-4 border-white shadow-lg"/>
                <p className="text-gray-600">You are about to message:</p>
                <h3 className="text-xl font-bold text-gray-800 mb-6">{patientDisplayName}</h3>
                
                <form onSubmit={handleNameSubmit} className="w-full max-w-sm">
                    <label htmlFor="relativeName" className="block text-sm font-medium text-gray-600 mb-1">Please enter your name</label>
                    <input
                        type="text"
                        id="relativeName"
                        value={relativeName}
                        onChange={(e) => setRelativeName(e.target.value)}
                        className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Your Name (e.g. Rohan, Brother)"
                        required
                    />
                    <button type="submit" className="mt-4 w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg">
                        {t('proceed')}
                    </button>
                </form>
            </div>
        </div>
      );
    }

    return (
        <div className="flex flex-col h-full">
            <div className="p-4 flex-grow overflow-y-auto">
                <button onClick={resetSearch} className="text-blue-500 hover:text-blue-700 text-sm font-medium mb-4">&larr; {t('trackAnotherPatient')}</button>
                <PatientJourneyStatus referral={selectedReferral} />
                <div className="mt-4 bg-white p-4 rounded-xl border shadow-sm">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">{t('messages')}</h3>
                    <div className="space-y-3 max-h-40 overflow-y-auto pr-2">
                        {(selectedReferral.messages && selectedReferral.messages.length > 0) ? (
                            selectedReferral.messages.map((msg, index) => (
                                <div key={index} className={`flex flex-col ${msg.sender === 'relative' ? 'items-start' : 'items-end'}`}>
                                    <div className={`max-w-[85%] px-3 py-2 rounded-xl ${msg.sender === 'relative' ? 'bg-gray-200 text-gray-800 rounded-bl-none' : 'bg-blue-600 text-white rounded-br-none'}`}>
                                        <p className="text-sm">{msg.text}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-gray-500 text-center">{t('noMessagesYet')}</p>
                        )}
                         <div ref={chatEndRef} />
                    </div>
                </div>
            </div>
             <footer className="p-4 border-t bg-gray-50">
                <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                        type="text"
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        placeholder={t('typeYourMessage')}
                        className="flex-grow rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <button type="submit" disabled={!messageText.trim()} className="bg-blue-600 text-white px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-blue-300 transition-colors">
                        {t('sendMessage')}
                    </button>
                </form>
            </footer>
        </div>
    );
  }

  if (foundReferrals.length > 0) {
    return (
      <div className="p-4">
        <button onClick={resetSearch} className="text-blue-500 hover:text-blue-700 text-sm font-medium mb-4 active:text-blue-800">&larr; {t('backToSearch')}</button>
        <h3 className="text-xl font-bold text-gray-800 mb-4">{t('multiplePatientsFound')}</h3>
        <p className="text-sm text-gray-600 mb-4">{t('selectCorrectPatientPrompt')}</p>
        <div className="space-y-2">
            {foundReferrals.map(r => {
                const displayName = language === Language.MR ? r.patientMrName : r.patientName;
                return (
                    <button key={r.id} onClick={() => setSelectedReferral(r)} className="w-full text-left p-3 bg-white hover:bg-blue-50 border rounded-lg flex items-center space-x-3 transition-colors">
                         <img src={r.patientAvatar} alt="Patient" className="w-10 h-10 rounded-full object-cover"/>
                         <div>
                            <p className="font-semibold">{r.gender === Gender.MALE ? '👨' : '👩'} {displayName}</p>
                            <p className="text-xs text-gray-500 font-mono">{r.id}</p>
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
      <button onClick={onBack} className="text-blue-500 hover:text-blue-700 text-sm font-medium mb-6">&larr; {t('goBack')}</button>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">{t('trackPatientNameOrId')}</h2>
      <form onSubmit={handleSearch} className="space-y-4">
          <div>
            <label htmlFor="searchTerm" className="block text-sm font-medium text-gray-600 mb-1">{t('patientNameOr')} {t('referralId')}</label>
            <input 
                type="text" 
                id="searchTerm" 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                placeholder="e.g. Aarav Patil or REFXYZ123" 
                required 
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 active:scale-95">
            {t('search')}
          </button>
      </form>
    </div>
  );
};

export default RelativeView;

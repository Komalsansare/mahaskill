import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';

const ReferralDemo = () => {
    const { t } = useAppContext();
    const [step, setStep] = useState(0);
    const [patientName, setPatientName] = useState('');
    const [reason, setReason] = useState('');

    const STEPS = ['name', 'reason', 'urgency', 'hospital', 'sending', 'success'];
    const fullPatientName = "Aarav Patil";
    const fullReason = "Chest pain and shortness of breath.";

    useEffect(() => {
        // FIX: Changed NodeJS.Timeout to number for the return type of setTimeout in a browser environment.
        const timeouts: number[] = [];
        
        if (step === 0) { // Name typing animation
            for (let i = 0; i < fullPatientName.length; i++) {
                timeouts.push(window.setTimeout(() => setPatientName(prev => prev + fullPatientName[i]), i * 100));
            }
            timeouts.push(window.setTimeout(() => setStep(1), fullPatientName.length * 100 + 500));
        }
        if (step === 1) { // Reason typing animation
            for (let i = 0; i < fullReason.length; i++) {
                timeouts.push(window.setTimeout(() => setReason(prev => prev + fullReason[i]), i * 50));
            }
            timeouts.push(window.setTimeout(() => setStep(2), fullReason.length * 50 + 500));
        }
        if (step > 1 && step < 5) {
             timeouts.push(window.setTimeout(() => setStep(s => s + 1), 1200));
        }

        return () => timeouts.forEach(clearTimeout);
    }, [step]);

    const currentStep = STEPS[step];

    return (
        <div className="space-y-4 font-sans">
            <div className="p-3 bg-white rounded-lg border">
                <label className="text-xs text-gray-500">{t('patientName')}</label>
                <p className="font-semibold h-6">{patientName}<span className="animate-pulse">|</span></p>
            </div>
            <div className={`transition-opacity duration-500 ${step >= 1 ? 'opacity-100' : 'opacity-0'}`}>
                <div className="p-3 bg-white rounded-lg border">
                    <label className="text-xs text-gray-500">{t('referralReason')}</label>
                    <p className="font-semibold h-6">{reason}{step === 1 && <span className="animate-pulse">|</span>}</p>
                </div>
            </div>
            <div className={`transition-opacity duration-500 ${step >= 2 ? 'opacity-100' : 'opacity-0'}`}>
                <div className="p-3 bg-white rounded-lg border">
                    <label className="text-xs text-gray-500">{t('urgencyLevel')}</label>
                    <div className="font-semibold h-6 flex items-center">
                        <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-red-100 text-red-800 animate-pulse">{t('emergency')}</span>
                    </div>
                </div>
            </div>
            <div className={`transition-opacity duration-500 ${step >= 3 ? 'opacity-100' : 'opacity-0'}`}>
                <div className="p-3 bg-white rounded-lg border">
                    <label className="text-xs text-gray-500">{t('referTo')}</label>
                    <p className="font-semibold h-6">Sanjeevan Hospital, Mumbai</p>
                </div>
            </div>
            
            <div className="pt-2">
            {currentStep === 'sending' || currentStep === 'success' ? (
                <div className={`w-full font-bold py-3 px-4 rounded-xl text-white text-center transition-colors duration-300 ${currentStep === 'success' ? 'bg-green-500' : 'bg-blue-600'}`}>
                    {currentStep === 'sending' && (
                        <div className="flex items-center justify-center">
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Sending...
                        </div>
                    )}
                    {currentStep === 'success' && (
                         <div className="flex items-center justify-center">
                            ✓ {t('referralSent')}
                         </div>
                    )}
                </div>
            ) : (
                <div className="w-full bg-gray-300 text-white font-bold py-3 px-4 rounded-xl text-center">
                    {t('sendReferral')}
                </div>
            )}
            </div>

            {currentStep === 'success' && (
                 <div className="text-center p-4 bg-gray-100 rounded-lg border-dashed animate-fade-in">
                    <p className="text-gray-500 text-xs uppercase tracking-wider">{t('referralId')}</p>
                    <p className="text-2xl font-mono font-bold text-gray-800 tracking-wider my-1">RFX4T2</p>
                </div>
            )}

        </div>
    );
};

export default ReferralDemo;

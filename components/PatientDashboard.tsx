
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { useAppContext } from '../context/AppContext';
import { Patient, Language, ReferralStatus, Gender, UploadedDocument } from '../types';
import PatientJourneyStatus from './PatientJourneyStatus';
import MapView from './MapView';
import RateChartView from './RateChartView';
import SchemesView from './SchemesView';
import PatientAppointmentView from './PatientAppointmentView';

interface PatientDashboardProps {
    patient: Patient;
    onLogout: () => void;
}

type Tab = 'STATUS' | 'ACTIONS' | 'MESSAGES' | 'INFO' | 'APPOINTMENTS';

const TabButton: React.FC<{label: string; isActive: boolean; onClick: () => void}> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-3 py-2 text-xs sm:text-sm font-semibold rounded-md transition-all whitespace-nowrap ${
            isActive ? 'bg-white text-blue-600 shadow' : 'text-gray-600 hover:bg-white/50'
        }`}
    >
        {label}
    </button>
);


const PatientDashboard: React.FC<PatientDashboardProps> = ({ patient, onLogout }) => {
    const { t, language, referrals, hospitals, updatePatientLocation, addPatientDocument, addMessageToReferral, updateReferralStatus } = useAppContext();
    const [activeTab, setActiveTab] = useState<Tab>('STATUS');
    const [isSharingLocation, setIsSharingLocation] = useState(false);
    const [policyFile, setPolicyFile] = useState<File | null>(null);
    const [messageText, setMessageText] = useState('');
    const [showSosConfirm, setShowSosConfirm] = useState(false);
    const [aiReplies, setAiReplies] = useState<string[]>([]);
    const [isAiReplyLoading, setIsAiReplyLoading] = useState(false);
    const locationWatchId = useRef<number | null>(null);
    const chatEndRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [referrals]);

    const patientReferrals = useMemo(() => {
        return referrals
            .filter(r => r.patientId === patient.id)
            .sort((a,b) => b.createdAt - a.createdAt);
    }, [referrals, patient.id]);
    
    const activeReferral = useMemo(() => {
        // Find the most recent non-completed referral for the patient
        return patientReferrals.find(r => r.status !== ReferralStatus.COMPLETED);
    }, [patientReferrals]);

    const activeHospital = useMemo(() => {
        if (!activeReferral) return undefined;
        return hospitals.find(h => h.id === activeReferral.hospitalId);
    }, [hospitals, activeReferral]);
    
    const displayName = language === Language.MR ? patient.mrName : patient.name;
    
    const handleLocationSharing = () => {
        if (!activeReferral) return;

        if (isSharingLocation) {
            if (locationWatchId.current !== null) {
                navigator.geolocation.clearWatch(locationWatchId.current);
                locationWatchId.current = null;
            }
            setIsSharingLocation(false);
        } else {
            locationWatchId.current = navigator.geolocation.watchPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    const eta = Math.floor(Math.random() * 20) + 5; 
                    updatePatientLocation(activeReferral.id, { lat: latitude, lng: longitude }, eta);
                },
                (error) => {
                    console.error("Geolocation error:", error);
                    alert("Could not get location. Please enable location services.");
                    setIsSharingLocation(false);
                },
                { enableHighAccuracy: true }
            );
            setIsSharingLocation(true);
        }
    };

    const handlePolicyUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!policyFile || !activeReferral) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            if (event.target?.result) {
                const newDoc: UploadedDocument = {
                    name: `MedicalPolicy_${policyFile.name}`,
                    dataUrl: event.target.result as string,
                };
                addPatientDocument(activeReferral.id, newDoc);
                alert(t('policyUploaded'));
                setPolicyFile(null);
            }
        };
        reader.readAsDataURL(policyFile);
    };

    const handleSendMessage = (text: string) => {
      if (!text.trim() || !activeReferral) return;
      addMessageToReferral(activeReferral.id, text, 'patient');
      setMessageText('');
      setAiReplies([]);
    };

    const handleFormSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        handleSendMessage(messageText);
    }
    
    const generateAiReplies = async () => {
        if (!activeReferral || !activeReferral.messages || activeReferral.messages.length === 0) return;
        
        const lastMessage = activeReferral.messages[activeReferral.messages.length - 1];
        if (lastMessage.sender === 'patient') return; // Don't suggest replies to own messages

        setIsAiReplyLoading(true);
        setAiReplies([]);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const prompt = `A relative sent this message to a patient: "${lastMessage.text}". Generate 3 short, empathetic, and relevant replies for the patient to send back. The patient is currently on the way to the hospital. Respond in the same language as the input message (English or Marathi). Return ONLY a JSON array of strings, like ["reply1", "reply2", "reply3"].`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });

            const replies = JSON.parse(response.text.replace(/```json|```/g, ''));
            setAiReplies(replies);
        } catch (error) {
            console.error("AI reply generation failed:", error);
        } finally {
            setIsAiReplyLoading(false);
        }
    };
    
    const handleConfirmSos = () => {
        if (activeReferral) {
            updateReferralStatus(activeReferral.id, ReferralStatus.SOS);
            setShowSosConfirm(false);
            alert(t('sosAlertSent'));
        }
    };

    const renderActiveTab = () => {
        if (!activeReferral) {
             return (
                 <div className="p-2">
                    <PatientAppointmentView patient={patient} />
                 </div>
            );
        }

        switch(activeTab) {
            case 'STATUS':
                return (
                    <div>
                        <MapView patients={activeReferral.location ? [activeReferral] : []} />
                        <div className="mt-4">
                             <PatientJourneyStatus referral={activeReferral} />
                        </div>
                    </div>
                );
            case 'ACTIONS':
                 return (
                    <div className="space-y-4">
                        <div className="bg-white p-4 rounded-xl border">
                             <h3 className="text-lg font-bold text-gray-800 mb-2">{t('shareLocation')}</h3>
                             <p className="text-sm text-gray-600 mb-4">{t('shareLocationPrompt')}</p>
                             <button onClick={handleLocationSharing} className={`w-full font-bold py-3 px-4 rounded-xl transition-colors ${isSharingLocation ? 'bg-red-500 text-white' : 'bg-blue-600 text-white'}`}>
                                 {isSharingLocation ? t('stopSharing') : t('shareLocation')}
                             </button>
                        </div>
                        <div className="bg-white p-4 rounded-xl border">
                            <h3 className="text-lg font-bold text-gray-800 mb-2">{t('uploadMedicalPolicy')}</h3>
                            <form onSubmit={handlePolicyUpload} className="space-y-3">
                                <input type="file" onChange={(e) => setPolicyFile(e.target.files ? e.target.files[0] : null)} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                                <button type="submit" disabled={!policyFile} className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-xl disabled:bg-gray-300">
                                    {t('submit')}
                                </button>
                            </form>
                        </div>
                         <div className="bg-white p-4 rounded-xl border border-red-300">
                             <h3 className="text-lg font-bold text-red-700 mb-2">🚨 {t('sos')}</h3>
                             <p className="text-sm text-gray-600 mb-4">In case of a critical emergency, press this button to immediately alert the hospital.</p>
                             <button
                                 onClick={() => setShowSosConfirm(true)}
                                 className="w-full font-bold py-3 px-4 rounded-xl transition-transform active:scale-95 bg-red-600 text-white shadow-lg shadow-red-500/30 animate-pulse"
                             >
                                 {t('sos')}
                             </button>
                         </div>
                    </div>
                );
            case 'MESSAGES':
                 return (
                    <div className="flex flex-col h-full bg-white rounded-xl border">
                        <div className="p-4 flex-grow overflow-y-auto space-y-3">
                            {(activeReferral.messages && activeReferral.messages.length > 0) ? (
                                activeReferral.messages.map((msg, index) => (
                                    <div key={index} className={`flex flex-col ${msg.sender === 'patient' ? 'items-end' : 'items-start'}`}>
                                        <div className={`max-w-[85%] px-3 py-2 rounded-xl ${msg.sender === 'patient' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-200 text-gray-800 rounded-bl-none'}`}>
                                            {msg.sender === 'relative' && (
                                                <p className="text-xs font-bold text-blue-800 mb-1">
                                                    {msg.senderName || t('fromRelative')}
                                                </p>
                                            )}
                                            <p className="text-sm">{msg.text}</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-gray-500 text-center">{t('noMessagesYet')}</p>
                            )}
                            <div ref={chatEndRef} />
                        </div>
                        <footer className="p-2 border-t bg-gray-50">
                             {aiReplies.length > 0 && (
                                <div className="flex gap-2 mb-2">
                                    {aiReplies.map((reply, i) => (
                                        <button key={i} onClick={() => handleSendMessage(reply)} className="flex-1 text-xs bg-blue-100 text-blue-800 p-2 rounded-lg hover:bg-blue-200">
                                            {reply}
                                        </button>
                                    ))}
                                </div>
                            )}
                            <div className="flex gap-2">
                                <button onClick={generateAiReplies} disabled={isAiReplyLoading} className="px-3 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 disabled:opacity-50">
                                    ✨
                                </button>
                                <form onSubmit={handleFormSendMessage} className="flex-grow flex gap-2">
                                    <input
                                        type="text"
                                        value={messageText}
                                        onChange={(e) => setMessageText(e.target.value)}
                                        placeholder={t('typeYourMessage')}
                                        className="flex-grow rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                    />
                                    <button type="submit" disabled={!messageText.trim()} className="bg-blue-600 text-white px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-blue-300">
                                        {t('sendMessage')}
                                    </button>
                                </form>
                            </div>
                        </footer>
                    </div>
                 );
            case 'INFO':
                return (
                    <div className="space-y-4">
                        <RateChartView hospital={activeHospital} />
                        <SchemesView />
                    </div>
                );
            case 'APPOINTMENTS':
                return <PatientAppointmentView patient={patient} />;
            default: return null;
        }
    }


    return (
        <div className="p-4 flex flex-col h-full">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">{t('welcome')},</h2>
                    <p className="text-xl font-semibold">{patient.gender === Gender.MALE ? '👨' : '👩'} {displayName}</p>
                </div>
                <button onClick={onLogout} className="text-sm font-medium text-red-500 bg-red-100 px-3 py-1 rounded-lg">Logout</button>
            </div>
            
            <div className="w-full overflow-x-auto pb-2 mb-4">
                <div className="flex space-x-1 bg-gray-200 p-1 rounded-lg">
                    <TabButton label={t('status')} isActive={activeTab === 'STATUS'} onClick={() => setActiveTab('STATUS')} />
                    <TabButton label="Actions" isActive={activeTab === 'ACTIONS'} onClick={() => setActiveTab('ACTIONS')} />
                    <TabButton label={t('messages')} isActive={activeTab === 'MESSAGES'} onClick={() => setActiveTab('MESSAGES')} />
                    <TabButton label={t('appointments')} isActive={activeTab === 'APPOINTMENTS'} onClick={() => setActiveTab('APPOINTMENTS')} />
                    <TabButton label={t('hospitalInfo')} isActive={activeTab === 'INFO'} onClick={() => setActiveTab('INFO')} />
                </div>
            </div>

            <div className="flex-grow overflow-y-auto">
                {renderActiveTab()}
            </div>
             {showSosConfirm && activeReferral && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
                        <h3 className="text-xl font-bold text-gray-800">{t('confirmSOSAlertTitle')}</h3>
                        <p className="text-gray-600 my-4">{t('confirmSOSAlertMessage')}</p>
                        <div className="flex space-x-4">
                            <button
                                onClick={() => setShowSosConfirm(false)}
                                className="flex-1 bg-gray-200 text-gray-700 font-bold py-3 px-4 rounded-xl hover:bg-gray-300"
                            >
                                {t('cancelButton')}
                            </button>
                            <button
                                onClick={handleConfirmSos}
                                className="flex-1 bg-red-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-red-700"
                            >
                                {t('confirmSOSButton')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PatientDashboard;

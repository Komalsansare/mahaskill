import React, { useState, useMemo, useEffect, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { useAppContext } from '../context/AppContext';
import { UrgencyLevel, ReferralStatus, Gender, Language, Referral, UploadedDocument, Appointment } from '../types';
import NotificationBanner from './NotificationBanner';
import { generateReferralPdf } from '../pdfGenerator';
import AppointmentView from './AppointmentView';
import BottomNavBar, { type NavTab } from './BottomNavBar';
import DoctorReferralsView from './DoctorReferralsView';
import DoctorSettingsView from './DoctorSettingsView';

interface DoctorViewProps {
  doctorId: string;
  onBack: () => void;
}

type DoctorViewTab = 'HOME' | 'REFERRALS' | 'APPOINTMENTS' | 'SETTINGS';

const Icon: React.FC<{ active: boolean, children: React.ReactNode }> = ({ active, children }) => (
    <div className={`transition-transform duration-200 ${active ? 'scale-110' : ''}`}>
        {children}
    </div>
);
const IconHome: React.FC<{ active: boolean }> = ({ active }) => <Icon active={active}><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg></Icon>;
const IconReferrals: React.FC<{ active: boolean }> = ({ active }) => <Icon active={active}><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg></Icon>;
const IconAppointments: React.FC<{ active: boolean }> = ({ active }) => <Icon active={active}><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg></Icon>;
// FIX: Corrected the malformed SVG path data to ensure the settings icon renders correctly and avoids parsing errors.
const IconSettings: React.FC<{ active: boolean }> = ({ active }) => <Icon active={active}><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426-1.756-2.924-1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
</svg></Icon>;


const NewReferral: React.FC<{ doctorId: string; onReferralSent: () => void }> = ({ doctorId, onReferralSent }) => {
    const { t, hospitals, createReferral } = useAppContext();
    const [patientName, setPatientName] = useState('');
    const [patientMrName, setPatientMrName] = useState('');
    const [gender, setGender] = useState<Gender>(Gender.MALE);
    const [referralReason, setReferralReason] = useState('');
    const [urgency, setUrgency] = useState<UrgencyLevel>(UrgencyLevel.ROUTINE);
    const [hospitalId, setHospitalId] = useState('');
    const [vitals, setVitals] = useState({ bp: '', hr: '' });
    const [uploadedDocuments, setUploadedDocuments] = useState<UploadedDocument[]>([]);
    const [generatedReferralId, setGeneratedReferralId] = useState<string | null>(null);
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [keywords, setKeywords] = useState('');

    const handleGenerateReason = async () => {
        if (!keywords) return;
        setIsAiLoading(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            const prompt = `Based on these keywords: "${keywords}", generate a concise, professional clinical reason for a patient referral in English.`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            setReferralReason(response.text.trim());
        } catch (error) {
            console.error("AI reason generation failed:", error);
            alert("Failed to generate reason with AI.");
        } finally {
            setIsAiLoading(false);
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const newId = createReferral({
            patientName,
            patientMrName,
            gender,
            referralReason,
            hospitalId,
            urgency,
            vitals: (vitals.bp || vitals.hr) ? vitals : null,
            doctorId,
            uploadedDocuments,
        });
        setGeneratedReferralId(newId);
    };

    if (generatedReferralId) {
        return (
            <div className="p-4 text-center">
                <h3 className="text-xl font-semibold text-green-600 mb-2">{t('referralSent')}</h3>
                <p className="text-gray-500 mb-4 text-sm">{t('shareIdWithPatient')}</p>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <p className="text-gray-500 text-xs uppercase tracking-wider">{t('referralId')}</p>
                    <p className="text-3xl font-mono font-bold text-gray-800 tracking-wider my-2">{generatedReferralId}</p>
                </div>
                 <button 
                    onClick={() => {
                        setGeneratedReferralId(null);
                        onReferralSent();
                    }}
                    className="mt-6 w-full max-w-sm bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 transition-colors"
                >
                    {t('newReferral')}
                </button>
            </div>
        );
    }
    
    return (
        <div className="p-4">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">{t('newReferral')}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">{t('patientName')} {t('inEnglish')}</label>
                    <input type="text" value={patientName} onChange={(e) => setPatientName(e.target.value)} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">{t('patientName')} {t('inMarathi')}</label>
                    <input type="text" value={patientMrName} onChange={(e) => setPatientMrName(e.target.value)} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">{t('gender')}</label>
                    <div className="flex space-x-2 mt-1">
                        <button type="button" onClick={() => setGender(Gender.MALE)} className={`flex-1 py-2 px-2 text-sm font-medium rounded-lg border transition-all ${gender === Gender.MALE ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}>{t('male')}</button>
                        <button type="button" onClick={() => setGender(Gender.FEMALE)} className={`flex-1 py-2 px-2 text-sm font-medium rounded-lg border transition-all ${gender === Gender.FEMALE ? 'bg-pink-500 text-white border-pink-500' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}>{t('female')}</button>
                    </div>
                </div>
                <div>
                    <label htmlFor="keywords" className="block text-sm font-medium text-gray-600 mb-1">{t('referralReasonKeywords')}</label>
                     <div className="flex gap-2">
                        <input type="text" id="keywords" value={keywords} onChange={(e) => setKeywords(e.target.value)} className="flex-grow mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        <button type="button" onClick={handleGenerateReason} disabled={isAiLoading || !keywords} className="mt-1 px-4 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:bg-gray-300">
                            {isAiLoading ? '...' : t('aiGenerateNote')}
                        </button>
                    </div>
                </div>
                <div>
                    <textarea value={referralReason} onChange={(e) => setReferralReason(e.target.value)} rows={3} placeholder={t('referralReason')} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">{t('urgencyLevel')}</label>
                    <div className="flex space-x-2 mt-1">
                        {Object.values(UrgencyLevel).map(level => (
                            <button key={level} type="button" onClick={() => setUrgency(level)} className={`flex-1 py-2 px-2 text-sm font-medium rounded-lg border transition-all ${urgency === level ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}>{t(level.toLowerCase() as any)}</button>
                        ))}
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">{t('referTo')}</label>
                    <select value={hospitalId} onChange={(e) => setHospitalId(e.target.value)} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                        <option value="" disabled>Select a hospital</option>
                        {hospitals.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                    </select>
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 !mt-6 active:scale-95">
                    {t('sendReferral')}
                </button>
            </form>
        </div>
    );
};

const DoctorView: React.FC<DoctorViewProps> = ({ doctorId, onBack }) => {
    const { t, referrals, doctors, updateReferralPaymentStatus } = useAppContext();
    const [activeTab, setActiveTab] = useState<DoctorViewTab>('HOME');

    const doctor = useMemo(() => doctors.find(d => d.id === doctorId), [doctors, doctorId]);

    const doctorReferrals = useMemo(() => {
        return referrals.filter(r => r.doctorId === doctorId).sort((a,b) => b.createdAt - a.createdAt);
    }, [referrals, doctorId]);

    const activeDoctorReferrals = useMemo(() => {
        return doctorReferrals.filter(r => 
            r.status === ReferralStatus.IN_TRANSIT || r.status === ReferralStatus.SOS
        );
    }, [doctorReferrals]);

    const handlePayment = (referralId: string) => {
        updateReferralPaymentStatus(referralId);
        alert(t('paymentByDoctorSuccess'));
    };

    const tabs: NavTab[] = [
        { id: 'HOME', label: t('newReferral'), icon: <IconHome active={activeTab === 'HOME'} /> },
        { id: 'REFERRALS', label: t('referralHistory'), icon: <IconReferrals active={activeTab === 'REFERRALS'} /> },
        { id: 'APPOINTMENTS', label: t('appointments'), icon: <IconAppointments active={activeTab === 'APPOINTMENTS'} /> },
        { id: 'SETTINGS', label: t('settings'), icon: <IconSettings active={activeTab === 'SETTINGS'} /> },
    ];
    
    const renderContent = () => {
        switch (activeTab) {
            case 'HOME':
                return <NewReferral doctorId={doctorId} onReferralSent={() => setActiveTab('REFERRALS')} />;
            case 'REFERRALS':
                return <DoctorReferralsView 
                            doctorReferrals={doctorReferrals} 
                            activeDoctorReferrals={activeDoctorReferrals}
                            onPay={handlePayment} 
                        />;
            case 'APPOINTMENTS':
                return <div className="p-4"><AppointmentView facilityId={doctorId} facilityType="HealthCenter" /></div>;
            case 'SETTINGS':
                return doctor ? <DoctorSettingsView doctor={doctor} onSwitchProfile={onBack} /> : null;
            default:
                return null;
        }
    };

    if (!doctor) {
        return (
            <div className="p-4">
                <p>Doctor not found.</p>
                <button onClick={onBack}>Go Back</button>
            </div>
        );
    }
    
    return (
        <div className="flex flex-col h-full">
            <main className="flex-grow overflow-y-auto bg-gray-50">
                {renderContent()}
            </main>
            <BottomNavBar tabs={tabs} activeTab={activeTab} onTabSelect={(id) => setActiveTab(id as DoctorViewTab)} />
        </div>
    );
};

export default DoctorView;
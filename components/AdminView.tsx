
import React, { useEffect, useMemo, useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import type { Hospital, Referral, UploadedDocument, Appointment } from '../types';
import { ReferralStatus, UrgencyLevel, Gender, Language } from '../types';
import { useAppContext } from '../context/AppContext';
import MapView from './MapView';
import PatientDetailModal from './PatientDetailModal';
import type { translations } from '../constants';
import BedManagementView from './BedManagementView';
import CollapsibleSection from './CollapsibleSection';
import NotificationBanner from './NotificationBanner';
import AppointmentView from './AppointmentView';

interface AdminViewProps {
  hospitalId: string;
  onBack: () => void;
}

const UrgencyIndicator: React.FC<{urgency: UrgencyLevel}> = ({ urgency }) => {
    const styles = {
        [UrgencyLevel.EMERGENCY]: { icon: '🔥', color: 'text-red-500', bgColor: 'bg-red-100' },
        [UrgencyLevel.URGENT]: { icon: '⚠️', color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
        [UrgencyLevel.ROUTINE]: { icon: '⚪️', color: 'text-gray-500', bgColor: 'bg-gray-100' },
    }[urgency];
    return <span className={`text-xs px-1.5 py-0.5 rounded-full ${styles.bgColor} ${styles.color}`}>{styles.icon}</span>;
}

const getStatusStyles = (status: ReferralStatus) => {
    switch(status) {
        case ReferralStatus.SOS: return { borderColor: 'border-red-500', bgColor: 'bg-red-50', textColor: 'text-red-800', dotColor: 'bg-red-500' };
        case ReferralStatus.ARRIVED: return { borderColor: 'border-green-500', bgColor: 'bg-green-50', textColor: 'text-green-800', dotColor: 'bg-green-500' };
        case ReferralStatus.COMPLETED: return { borderColor: 'border-gray-300', bgColor: 'bg-gray-100', textColor: 'text-gray-500', dotColor: 'bg-gray-400' };
        case ReferralStatus.REFERRED: return { borderColor: 'border-teal-400', bgColor: 'bg-white', textColor: 'text-gray-800', dotColor: 'bg-teal-500' };
        default: return { borderColor: 'border-blue-400', bgColor: 'bg-white', textColor: 'text-gray-800', dotColor: 'bg-blue-500' };
    }
};

const statusTranslationMap: Record<ReferralStatus, keyof typeof translations.en> = {
    [ReferralStatus.REFERRED]: 'referred', [ReferralStatus.IN_TRANSIT]: 'intransit', [ReferralStatus.SOS]: 'sos',
    [ReferralStatus.ARRIVED]: 'arrived', [ReferralStatus.COMPLETED]: 'completed',
};

const PatientCard: React.FC<{ patient: Referral; onClick: () => void; t: (key: keyof typeof translations.en) => string; language: Language; }> = ({ patient, onClick, t, language }) => {
    const styles = getStatusStyles(patient.status);
    const statusKey = statusTranslationMap[patient.status];
    const translatedStatus = statusKey ? t(statusKey) : patient.status;
    const isCompleted = patient.status === ReferralStatus.COMPLETED;
    const showEta = (patient.status === ReferralStatus.IN_TRANSIT || patient.status === ReferralStatus.SOS) && patient.etaMinutes !== null;

    const doctorName = language === Language.MR ? patient.referringDoctorMrName : patient.referringDoctorName;
    const referringText = language === Language.MR 
        ? `${doctorName} ${t('referringDoctor')}` 
        : `${t('referringDoctor')}: ${doctorName}`;
    const patientDisplayName = language === Language.MR ? patient.patientMrName : patient.patientName;

    return (
         <div
           onClick={onClick}
           className={`p-3 rounded-xl shadow-sm border-l-4 ${styles.borderColor} ${styles.bgColor} ${isCompleted ? 'opacity-70' : 'cursor-pointer hover:shadow-md hover:border-blue-500 active:scale-[0.98]'} flex items-center space-x-3 transition-all ${patient.status === ReferralStatus.SOS ? 'animate-pulse' : ''}`}
         >
              <img src={patient.patientAvatar} alt="Patient" className="w-12 h-12 rounded-full object-cover border-2 border-white shadow"/>
              <div className="flex-grow">
                  <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <UrgencyIndicator urgency={patient.urgency} />
                        <span className={`font-mono font-bold ${styles.textColor}`}>{patient.id}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-xs">
                          {showEta && (
                              <span className="font-semibold text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded-full">~{patient.etaMinutes} min</span>
                          )}
                          <div className="flex items-center space-x-1.5">
                              <span className={`h-2 w-2 rounded-full ${styles.dotColor} ${patient.status === ReferralStatus.SOS ? 'animate-ping' : ''}`}></span>
                              <span className={`font-semibold ${styles.textColor}`}>{translatedStatus}</span>
                          </div>
                      </div>
                  </div>
                  <div className="font-semibold text-gray-800">{patient.gender === Gender.MALE ? '👨' : '👩'} {patientDisplayName}</div>
                  <div className="text-xs text-gray-500 -mt-1">{referringText}</div>
              </div>
          </div>
    );
};

const DonutChart: React.FC<{ value: number; total: number; size?: number; strokeWidth?: number }> = ({ value, total, size = 80, strokeWidth = 10 }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / total) * circumference;
    const percentage = total > 0 ? Math.round((value / total) * 100) : 0;

    return (
        <div className="relative" style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                <circle
                    stroke="#e5e7eb"
                    fill="transparent"
                    strokeWidth={strokeWidth}
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                />
                <circle
                    stroke="#3b82f6"
                    fill="transparent"
                    strokeWidth={strokeWidth}
                    strokeDasharray={circumference}
                    strokeDashoffset={isNaN(offset) ? circumference : offset}
                    strokeLinecap="round"
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-bold text-gray-800">{percentage}%</span>
            </div>
        </div>
    );
};

const StatCard: React.FC<{ title: string; value: number | string; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => {
    return (
        <div className={`flex items-center p-3 bg-white rounded-xl border border-gray-200 shadow-sm`}>
            <div className={`p-2 rounded-lg ${color}`}>
                {icon}
            </div>
            <div className="ml-3">
                <p className="text-2xl font-bold text-gray-800">{value}</p>
                <p className="text-xs text-gray-500 uppercase font-semibold">{title}</p>
            </div>
        </div>
    );
};

const DashboardAnalytics: React.FC<{ hospital: Hospital; patients: Referral[]; onAiTriage: () => void; isAiLoading: boolean; }> = ({ hospital, patients, onAiTriage, isAiLoading }) => {
    const { t } = useAppContext();

    const occupiedBeds = hospital.beds.filter(b => b.isOccupied).length;
    const totalBeds = hospital.beds.length;

    const inTransitCount = patients.filter(p => p.status === ReferralStatus.IN_TRANSIT).length;
    const sosCount = patients.filter(p => p.status === ReferralStatus.SOS).length;

    return (
        <div className="mb-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
                    <div>
                        <h3 className="font-bold text-gray-800">{t('bedManagement')}</h3>
                        <p className="text-2xl font-bold text-gray-800 mt-1">{occupiedBeds} / {totalBeds}</p>
                        <p className="text-xs text-gray-500 uppercase font-semibold">{t('occupied')}</p>
                    </div>
                    <DonutChart value={occupiedBeds} total={totalBeds} />
                </div>
                <div className="space-y-3">
                     <StatCard
                        title={t('inTransitTitle')}
                        value={inTransitCount}
                        color="bg-blue-100"
                        icon={<svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                    />
                    <StatCard
                        title={t('sosAlertsTitle')}
                        value={sosCount}
                        color="bg-red-100"
                        icon={<svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
                    />
                </div>
            </div>
             <button
                onClick={onAiTriage}
                disabled={isAiLoading}
                className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/20 active:scale-95 disabled:bg-gray-400 flex items-center justify-center"
            >
                 {isAiLoading ? (
                    <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        {t('aiSorting')}
                    </>
                ) : (
                    <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" /></svg>
                        {t('aiTriage')}
                    </>
                )}
            </button>
        </div>
    );
};

interface Notification {
  id: string; // Using patient.id + timestamp to ensure uniqueness for re-alerts
  message: string;
  type: 'SOS' | 'InTransit' | 'Info';
}

type View = 'TRACKING' | 'BEDS' | 'APPOINTMENTS' | 'ADMISSION_FORM';

const AdminView: React.FC<AdminViewProps> = ({ hospitalId, onBack }) => {
  const { t, language, referrals, hospitals, assignResourceToPatient, completePatientConsultation, createAdmission } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Referral | null>(null);
  const [patientToPreselectForBed, setPatientToPreselectForBed] = useState<string | null>(null);
  const [view, setView] = useState<View>('TRACKING');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const prevHospitalPatients = useRef<Referral[]>([]);
  
  // State for the new admission form
  const [patientName, setPatientName] = useState('');
  const [patientMrName, setPatientMrName] = useState('');
  const [gender, setGender] = useState<Gender>(Gender.MALE);
  const [admissionReason, setAdmissionReason] = useState('');
  const [urgency, setUrgency] = useState<UrgencyLevel>(UrgencyLevel.ROUTINE);
  const [vitals, setVitals] = useState({ bp: '', hr: '' });
  const [uploadedDocuments, setUploadedDocuments] = useState<UploadedDocument[]>([]);
  const [generatedAdmissionId, setGeneratedAdmissionId] = useState<string | null>(null);

  // AI Triage State
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [sortedIds, setSortedIds] = useState<string[] | null>(null);

  const hospital = useMemo(() => hospitals.find(h => h.id === hospitalId), [hospitals, hospitalId]);

  // CRITICAL FIX: Refactored state management.
  // Instead of duplicating the patient list in local state, we derive it directly
  // from the context `referrals`. This ensures the view always has the latest
  // location data from the central simulation. AI sorting is now handled by
  // storing sorted IDs separately, which are then applied to the fresh data.
  const hospitalPatients = useMemo(() => {
    const patientsForHospital = referrals.filter(r => r.hospitalId === hospitalId);
    if (sortedIds) {
      return [...patientsForHospital].sort((a, b) => {
        const indexA = sortedIds.indexOf(a.id);
        const indexB = sortedIds.indexOf(b.id);
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
      });
    }
    // Default sort if not AI-sorted
    return patientsForHospital;
  }, [referrals, hospitalId, sortedIds]);

  // Notification generation logic
  useEffect(() => {
    const prevPatientsMap = new Map<string, Referral>(prevHospitalPatients.current.map(p => [p.id, p]));

    hospitalPatients.forEach(currentPatient => {
        const prevPatient = prevPatientsMap.get(currentPatient.id);
        const displayName = language === Language.MR ? currentPatient.patientMrName : currentPatient.patientName;

        let newNotification: Notification | null = null;

        if (!prevPatient) { // A brand new referral
            let messageKey: keyof typeof translations.en = 'notificationNewReferral';
            let type: Notification['type'] = 'Info';

            if (currentPatient.status === ReferralStatus.SOS) {
                messageKey = 'notificationNewReferralSOS';
                type = 'SOS';
            } else if (currentPatient.status === ReferralStatus.IN_TRANSIT) {
                messageKey = 'notificationNewReferralInTransit';
                type = 'InTransit';
            }
            
            newNotification = {
                id: `${currentPatient.id}_${Date.now()}`,
                message: t(messageKey).replace('{patientName}', displayName),
                type: type,
            };
        } 
        else if (prevPatient && prevPatient.status !== ReferralStatus.SOS && currentPatient.status === ReferralStatus.SOS) { // Status changed to SOS
            newNotification = {
                id: `${currentPatient.id}_${Date.now()}`,
                message: t('notificationSOSAlert').replace('{patientName}', displayName),
                type: 'SOS',
            };
        }

        if (newNotification) {
            setNotifications(prev => [newNotification, ...prev].slice(0, 10)); // Keep last 10 notifications
        }
    });

    prevHospitalPatients.current = hospitalPatients;
  }, [hospitalPatients, language, t]);

  const handleAiTriage = async () => {
    setIsAiLoading(true);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        
        const patientsData = hospitalPatients
            .filter(p => p.status !== ReferralStatus.COMPLETED)
            .map(p => ({
                id: p.id,
                reason: p.referralReason,
                vitals: p.vitals ? `BP: ${p.vitals.bp}, HR: ${p.vitals.hr}` : "Not provided",
                urgency: p.urgency,
                status: p.status,
            }));

        const prompt = `You are a hospital triage expert. Based on the following patient data, sort them by clinical severity. The most urgent and critical patients should be first. Return ONLY a JSON array of the patient IDs in the correct priority order. Patient Data: ${JSON.stringify(patientsData)}`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
        });

        const newSortedIds = JSON.parse(response.text.replace(/```json|```/g, ''));
        setSortedIds(newSortedIds);

    } catch (error) {
        console.error("AI Triage Error:", error);
        alert("Could not sort patients using AI. Please try again.");
    } finally {
        setIsAiLoading(false);
    }
};

  const referredPatients = useMemo(() => 
    hospitalPatients.filter(p => p.status === ReferralStatus.REFERRED)
      .sort((a,b) => b.createdAt - a.createdAt), 
    [hospitalPatients]
  );

  const sosPatients = useMemo(() => 
    hospitalPatients.filter(p => p.status === ReferralStatus.SOS)
      .sort((a,b) => (a.etaMinutes ?? 999) - (b.etaMinutes ?? 999)), 
    [hospitalPatients]
  );
  
  const inTransitPatients = useMemo(() => 
    hospitalPatients.filter(p => p.status === ReferralStatus.IN_TRANSIT)
      .sort((a,b) => (a.etaMinutes ?? 999) - (b.etaMinutes ?? 999)), 
    [hospitalPatients]
  );
  
  const arrivedPatients = useMemo(() => 
    hospitalPatients.filter(p => p.status === ReferralStatus.ARRIVED)
      .sort((a,b) => a.createdAt - b.createdAt), 
    [hospitalPatients]
  );
  
  const completedPatients = useMemo(() => 
    hospitalPatients.filter(p => p.status === ReferralStatus.COMPLETED)
      .sort((a,b) => b.createdAt - a.createdAt), 
    [hospitalPatients]
  );

  const handleCloseNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };
  
  const handleCompleteConsultation = (patientId: string) => {
    const patient = referrals.find(r => r.id === patientId);
    completePatientConsultation(patientId);
    setIsModalOpen(false);
    setSelectedPatient(null);
    if (patient) {
        alert(`${t('consultationComplete')} \nID: ${patient.id}`);
    }
  }
  
  const handleOpenModal = (patient: Referral) => {
    if(patient.status === ReferralStatus.COMPLETED) return;
    
    if (patient.status === ReferralStatus.ARRIVED && !patient.assignedBedId) {
      setPatientToPreselectForBed(patient.id);
      setView('BEDS');
    } else {
      setSelectedPatient(patient);
      setIsModalOpen(true);
    }
  }
  
  const handleAssignResource = (patientId: string, resource: string) => {
    assignResourceToPatient(patientId, resource);
    setSelectedPatient(prev => prev ? {...prev, assignedResource: resource} : null);
    alert(t('resourceAssigned'));
  }

  const handleStartAdmissionFromAppointment = (appointment: Appointment) => {
    setPatientName(appointment.patientName);
    setPatientMrName(appointment.patientMrName);
    setAdmissionReason(appointment.reason);
    setGender(Gender.MALE); // Default, can be changed in form
    setUrgency(UrgencyLevel.ROUTINE);
    setVitals({ bp: '', hr: '' });
    setUploadedDocuments([]);
    setGeneratedAdmissionId(null);
    setView('ADMISSION_FORM');
  };

  const handleAdmissionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (patientName && patientMrName && admissionReason && hospital) {
      const newId = createAdmission({
        patientName,
        patientMrName,
        gender,
        admissionReason,
        hospitalId: hospital.id,
        urgency,
        vitals: (vitals.bp || vitals.hr) ? vitals : null,
        uploadedDocuments,
      });
      setGeneratedAdmissionId(newId);
    }
  };
  
  const resetAdmissionForm = () => {
    setGeneratedAdmissionId(null);
    setPatientName('');
    setPatientMrName('');
    setAdmissionReason('');
    setUrgency(UrgencyLevel.ROUTINE);
    setVitals({ bp: '', hr: '' });
    setGender(Gender.MALE);
    setUploadedDocuments([]);
    setView('APPOINTMENTS');
  };

  if (!hospital) {
      return <div>Loading...</div>;
  }
  
  if (generatedAdmissionId) {
    return (
        <div className="p-4 text-center flex flex-col items-center justify-center h-full">
            <div className="bg-green-100 p-3 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mt-4 mb-2">{t('admissionConfirmed')}</h3>
            <p className="text-gray-500 mb-4 text-sm">{t('shareIdWithPatient')}</p>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <p className="text-gray-500 text-xs uppercase tracking-wider">{t('admissionId')}</p>
                <p className="text-3xl font-mono font-bold text-gray-800 tracking-wider my-2">{generatedAdmissionId}</p>
            </div>
            <button
              onClick={resetAdmissionForm}
              className="mt-8 w-full max-w-sm bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 transition-colors"
            >
              {t('goBack')}
            </button>
        </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-4 relative">
      <div className="absolute top-4 right-4 z-50 w-full max-w-xs space-y-2">
        {notifications.slice(0, 3).map(note => (
          <NotificationBanner 
            key={note.id} 
            message={note.message} 
            type={note.type} 
            onClose={() => handleCloseNotification(note.id)} 
          />
        ))}
      </div>
      <button onClick={onBack} className="text-blue-500 hover:text-blue-700 text-sm font-medium mb-4 self-start active:text-blue-800">&larr; {t('goBack')}</button>
      <h2 className="text-xl font-bold text-gray-800">{hospital?.name}</h2>
      <p className="text-sm text-gray-500 mb-2">{t('adminDashboard')}</p>
      
      {view !== 'ADMISSION_FORM' && (
        <div className="grid grid-cols-3 gap-1 mb-4 bg-gray-200 p-1 rounded-lg">
            <button onClick={() => setView('TRACKING')} className={`py-2 text-sm font-semibold rounded-md transition-all ${view === 'TRACKING' ? 'bg-white text-blue-600 shadow' : 'text-gray-600 hover:bg-white/50'}`}>{t('liveTracking')}</button>
            <button onClick={() => setView('BEDS')} className={`py-2 text-sm font-semibold rounded-md transition-all ${view === 'BEDS' ? 'bg-white text-blue-600 shadow' : 'text-gray-600 hover:bg-white/50'}`}>{t('bedManagement')}</button>
            <button onClick={() => setView('APPOINTMENTS')} className={`py-2 text-sm font-semibold rounded-md transition-all ${view === 'APPOINTMENTS' ? 'bg-white text-blue-600 shadow' : 'text-gray-600 hover:bg-white/50'}`}>{t('appointments')}</button>
        </div>
      )}

      <div className="flex-grow overflow-y-auto">
        {view === 'TRACKING' && (
          <div className="overflow-y-auto">
            <DashboardAnalytics hospital={hospital} patients={hospitalPatients} onAiTriage={handleAiTriage} isAiLoading={isAiLoading} />
            <MapView patients={[...sosPatients, ...inTransitPatients]} />
            
            {hospitalPatients.length === 0 ? <p className="text-gray-500 text-center py-8">{t('noIncomingPatients')}</p> : (
              <div className="border rounded-lg bg-gray-50/50">
                  {referredPatients.length > 0 && (
                      <CollapsibleSection title={`${t('newlyReferredTitle')} (${referredPatients.length})`} defaultOpen>
                          {referredPatients.map(p => <PatientCard key={p.id} patient={p} onClick={() => handleOpenModal(p)} t={t} language={language} />)}
                      </CollapsibleSection>
                  )}
                  {sosPatients.length > 0 && (
                      <CollapsibleSection title={`${t('sosAlertsTitle')} (${sosPatients.length})`} defaultOpen>
                          {sosPatients.map(p => <PatientCard key={p.id} patient={p} onClick={() => handleOpenModal(p)} t={t} language={language} />)}
                      </CollapsibleSection>
                  )}
                  {inTransitPatients.length > 0 && (
                      <CollapsibleSection title={`${t('inTransitTitle')} (${inTransitPatients.length})`} defaultOpen>
                          {inTransitPatients.map(p => <PatientCard key={p.id} patient={p} onClick={() => handleOpenModal(p)} t={t} language={language} />)}
                      </CollapsibleSection>
                  )}
                   {arrivedPatients.length > 0 && (
                      <CollapsibleSection title={`${t('arrivedTitle')} (${arrivedPatients.length})`} defaultOpen>
                          {arrivedPatients.map(p => <PatientCard key={p.id} patient={p} onClick={() => handleOpenModal(p)} t={t} language={language} />)}
                      </CollapsibleSection>
                  )}
                   {completedPatients.length > 0 && (
                      <CollapsibleSection title={`${t('completedTitle')} (${completedPatients.length})`}>
                          {completedPatients.map(p => <PatientCard key={p.id} patient={p} onClick={() => handleOpenModal(p)} t={t} language={language} />)}
                      </CollapsibleSection>
                  )}
              </div>
            )}
          </div>
        )}

        {view === 'BEDS' && <BedManagementView hospitalId={hospitalId} preselectedPatientId={patientToPreselectForBed} onClearPreselection={() => setPatientToPreselectForBed(null)} />}
        {view === 'APPOINTMENTS' && <AppointmentView facilityId={hospitalId} facilityType="Hospital" onAdmit={handleStartAdmissionFromAppointment} />}
        {view === 'ADMISSION_FORM' && (
             <>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">{t('newAdmission')}</h2>
                <form onSubmit={handleAdmissionSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="patientName" className="block text-sm font-medium text-gray-600 mb-1">{t('patientName')} {t('inEnglish')}</label>
                        <input type="text" id="patientName" value={patientName} onChange={(e) => setPatientName(e.target.value)} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                    </div>
                    <div>
                        <label htmlFor="patientMrName" className="block text-sm font-medium text-gray-600 mb-1">{t('patientName')} {t('inMarathi')}</label>
                        <input type="text" id="patientMrName" value={patientMrName} onChange={(e) => setPatientMrName(e.target.value)} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">{t('gender')}</label>
                        <div className="flex space-x-2 mt-1">
                            <button type="button" onClick={() => setGender(Gender.MALE)} className={`flex-1 py-2 px-2 text-sm font-medium rounded-lg border transition-all ${gender === Gender.MALE ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 active:scale-95'}`}>{t('male')}</button>
                            <button type="button" onClick={() => setGender(Gender.FEMALE)} className={`flex-1 py-2 px-2 text-sm font-medium rounded-lg border transition-all ${gender === Gender.FEMALE ? 'bg-pink-500 text-white border-pink-500' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 active:scale-95'}`}>{t('female')}</button>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">{t('urgencyLevel')}</label>
                        <div className="flex space-x-2 mt-1">
                            {Object.values(UrgencyLevel).map(level => (
                                <button key={level} type="button" onClick={() => setUrgency(level)} className={`flex-1 py-2 px-2 text-sm font-medium rounded-lg border transition-all ${urgency === level ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 active:scale-95'}`}>{t(level.toLowerCase() as any)}</button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label htmlFor="admissionReason" className="block text-sm font-medium text-gray-600 mb-1">{t('admissionReason')}</label>
                        <textarea id="admissionReason" value={admissionReason} onChange={(e) => setAdmissionReason(e.target.value)} rows={3} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                    </div>
                     <details className="bg-white p-3 rounded-lg border border-gray-200">
                        <summary className="text-sm font-medium text-gray-600 cursor-pointer">{t('vitalSigns')}</summary>
                        <div className="flex space-x-4 mt-2">
                            <div className="flex-1">
                                <label htmlFor="bp" className="block text-xs font-medium text-gray-500">{t('bp')}</label>
                                <input type="text" id="bp" value={vitals.bp} onChange={e => setVitals({...vitals, bp: e.target.value})} placeholder="120/80" className="mt-1 block w-full px-2 py-2 text-sm bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"/>
                            </div>
                            <div className="flex-1">
                                <label htmlFor="hr" className="block text-xs font-medium text-gray-500">{t('hr')}</label>
                                <input type="text" id="hr" value={vitals.hr} onChange={e => setVitals({...vitals, hr: e.target.value})} placeholder="72" className="mt-1 block w-full px-2 py-2 text-sm bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"/>
                            </div>
                        </div>
                    </details>
                    <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 !mt-6 active:scale-95 active:bg-blue-800">
                        {t('confirmAdmission')}
                    </button>
                </form>
            </>
        )}
      </div>
      
      {isModalOpen && selectedPatient && (
        <PatientDetailModal
            patient={selectedPatient}
            onClose={() => setIsModalOpen(false)}
            onCompleteConsultation={handleCompleteConsultation}
            onAssignResource={handleAssignResource}
        />
      )}
    </div>
  );
};

export default AdminView;

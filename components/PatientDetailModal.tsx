import React, { useState } from 'react';
import type { Referral } from '../types';
import { ReferralStatus, UrgencyLevel, Gender, Language } from '../types';
import { useAppContext } from '../context/AppContext';

interface PatientDetailModalProps {
  patient: Referral;
  onClose: () => void;
  onCompleteConsultation: (patientId: string) => void;
  onAssignResource: (patientId: string, resource: string) => void;
}

const DetailRow: React.FC<{label: string; value: React.ReactNode}> = ({ label, value }) => (
    <div className="py-2">
        <p className="text-xs text-gray-500 uppercase">{label}</p>
        <p className="text-md text-gray-800 font-semibold">{value}</p>
    </div>
);

const UrgencyDisplay: React.FC<{urgency: UrgencyLevel, t: Function}> = ({ urgency, t }) => {
    const styles = {
        [UrgencyLevel.EMERGENCY]: 'bg-red-100 text-red-800',
        [UrgencyLevel.URGENT]: 'bg-yellow-100 text-yellow-800',
        [UrgencyLevel.ROUTINE]: 'bg-gray-100 text-gray-800',
    }[urgency];
    return <span className={`px-2 py-1 rounded-full text-sm font-bold ${styles}`}>{t(urgency.toLowerCase())}</span>
}

const PatientDetailModal: React.FC<PatientDetailModalProps> = ({ patient, onClose, onCompleteConsultation, onAssignResource }) => {
    const { t, language, addDischargeNotes } = useAppContext();
    const [notes, setNotes] = useState(patient.dischargeNotes || '');
    const doctorName = language === Language.MR ? patient.referringDoctorMrName : patient.referringDoctorName;
    const referringDoctorDisplayValue = language === Language.MR 
        ? `${doctorName} ${t('referringDoctor')}` 
        : doctorName;
    const patientDisplayName = language === Language.MR ? patient.patientMrName : patient.patientName;
    
    const handleSaveNotes = () => {
        addDischargeNotes(patient.id, notes);
        alert('Discharge notes saved.');
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 animate-fade-in">
             <style>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
                .animate-fade-in { animation: fade-in 0.2s ease-out forwards; }
            `}</style>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md flex flex-col max-h-[90vh]">
                <header className="p-4 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-gray-800">{t('patientDetails')}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">&times;</button>
                </header>
                
                <main className="p-6 overflow-y-auto space-y-4">
                    <div className="flex items-center space-x-4">
                        <img src={patient.patientAvatar} alt="Patient" className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg"/>
                        <div>
                            <h3 className="text-xl font-bold text-gray-900">{patient.gender === Gender.MALE ? '👨' : '👩'} {patientDisplayName}</h3>
                            <p className="font-mono text-gray-500">{patient.id}</p>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-x-4 bg-gray-50 p-3 rounded-lg border">
                        <DetailRow label={t('urgencyLevel')} value={<UrgencyDisplay urgency={patient.urgency} t={t}/>} />
                        <DetailRow label={t('status')} value={patient.status} />
                        {patient.vitals?.bp && <DetailRow label={t('bp')} value={patient.vitals.bp} />}
                        {patient.vitals?.hr && <DetailRow label={t('hr')} value={`${patient.vitals.hr} BPM`} />}
                        <DetailRow label={t('paymentStatus')} value={patient.paymentStatus === 'Paid' ? <span className="text-green-600 font-bold">{t('paid')}</span> : <span className="text-yellow-600 font-bold">{t('unpaid')}</span>} />
                        {patient.assignedBedId && <DetailRow label={t('assignedBed')} value={<span className="font-mono bg-blue-100 text-blue-800 px-2 py-1 rounded">{patient.assignedBedId}</span>} />}
                        {patient.tokenNumber && <DetailRow label={t('tokenNumber')} value={<span className="font-mono bg-gray-200 text-gray-800 px-2 py-1 rounded">{patient.tokenNumber}</span>} />}
                    </div>
                    
                    <DetailRow label={t('referralSourceLabel')} value={referringDoctorDisplayValue} />
                    <DetailRow label={t('referralReason')} value={patient.referralReason} />

                    {patient.preCheckinData && (
                         <DetailRow label={t('preCheckIn')} value={<span className="text-green-600">✓ Completed (Contact: {patient.preCheckinData.emergencyContact})</span>} />
                    )}

                    {patient.uploadedDocuments && patient.uploadedDocuments.length > 0 && (
                        <div>
                            <p className="text-xs text-gray-500 uppercase">Uploaded Documents</p>
                            <div className="mt-1 space-y-1">
                                {patient.uploadedDocuments.map((doc, i) => (
                                    <a href={doc.dataUrl} target="_blank" rel="noopener noreferrer" key={i} className="text-sm text-blue-600 hover:underline block bg-blue-50 p-2 rounded-md">
                                        📄 {doc.name}
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}

                    {patient.assignedResource && (
                        <DetailRow label={t('assigned')} value={<span className="text-blue-600 font-bold">{patient.assignedResource}</span>} />
                    )}

                    {patient.status !== ReferralStatus.ARRIVED && patient.status !== ReferralStatus.COMPLETED && !patient.assignedResource && (
                        <div>
                             <p className="text-xs text-gray-500 uppercase mb-2">{t('assignResource')}</p>
                             <div className="flex space-x-2">
                                <button onClick={() => onAssignResource(patient.id, 'ER Team Alerted')} className="flex-1 bg-yellow-500 text-white text-sm font-bold py-2 px-3 rounded-lg hover:bg-yellow-600 transition-all active:scale-95">{t('alertERTeam')}</button>
                                <button onClick={() => onAssignResource(patient.id, 'ICU Bed Assigned')} className="flex-1 bg-red-500 text-white text-sm font-bold py-2 px-3 rounded-lg hover:bg-red-600 transition-all active:scale-95">{t('assignICUBed')}</button>
                             </div>
                        </div>
                    )}

                    {patient.status === ReferralStatus.COMPLETED && (
                        <div>
                            <label htmlFor="dischargeNotes" className="text-xs text-gray-500 uppercase">Discharge Summary / Follow-up Notes</label>
                            <textarea
                                id="dischargeNotes"
                                rows={3}
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Add notes for the referring doctor..."
                            />
                            <button onClick={handleSaveNotes} className="mt-2 w-full bg-blue-600 text-white text-sm font-bold py-2 px-3 rounded-lg hover:bg-blue-700 transition-all active:scale-95">Save Notes</button>
                        </div>
                    )}
                </main>
                
                <footer className="p-4 bg-gray-50 border-t border-gray-200 space-y-2">
                    {patient.status === ReferralStatus.ARRIVED && (
                        <button onClick={() => onCompleteConsultation(patient.id)} className={`w-full font-bold py-3 px-4 rounded-xl transition-colors active:scale-95 ${
                            patient.assignedBedId 
                            ? 'bg-green-600 text-white hover:bg-green-700 active:bg-green-800' 
                            : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-100'
                        }`}>
                            {t('markConsultationComplete')}
                        </button>
                    )}
                    
                    {patient.status === ReferralStatus.COMPLETED && (
                        <p className="text-center text-sm text-gray-500">{t('caseIsClosed')}</p>
                    )}
                    
                    {patient.status !== ReferralStatus.COMPLETED && (
                        <button onClick={onClose} className="w-full bg-gray-200 text-gray-700 font-bold py-3 px-4 rounded-xl hover:bg-gray-300 transition-colors active:scale-95 active:bg-gray-400">
                            {t('close')}
                        </button>
                    )}
                </footer>
            </div>
        </div>
    );
};

export default PatientDetailModal;
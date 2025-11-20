import React from 'react';
import type { Referral } from '../types';
import { Gender, Language, ReferralStatus } from '../types';
import { useAppContext } from '../context/AppContext';

interface PatientJourneyStatusProps {
    referral: Referral;
}

const DetailCard: React.FC<{ label: string; value: string | null | undefined }> = ({ label, value }) => (
    <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
        <p className="text-xs text-gray-500 uppercase font-semibold">{label}</p>
        <p className="text-lg font-bold text-gray-800">{value || 'N/A'}</p>
    </div>
);

const ProgressStep: React.FC<{ label: string; isActive: boolean; isCompleted: boolean }> = ({ label, isActive, isCompleted }) => (
    <div className="flex items-center">
        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white font-bold text-xs transition-colors ${isActive ? 'bg-blue-600' : isCompleted ? 'bg-green-500' : 'bg-gray-300'}`}>
            {isCompleted && !isActive ? '✓' : ''}
        </div>
        <p className={`ml-2 text-sm font-semibold ${isActive ? 'text-blue-600' : isCompleted ? 'text-gray-700' : 'text-gray-500'}`}>{label}</p>
    </div>
);

const PatientJourneyStatus: React.FC<PatientJourneyStatusProps> = ({ referral }) => {
    const { t, language, hospitals } = useAppContext();

    const hospital = hospitals.find(h => h.id === referral.hospitalId);
    const displayName = language === Language.MR ? referral.patientMrName : referral.patientName;
    
    const STEPS = [
        t('referred'),
        t('intransit'),
        t('arrived'),
        t('assignedBed'),
        t('completed')
    ];

    const currentStatus = referral.status;
    let activeStepIndex = -1;
    
    if (currentStatus === ReferralStatus.REFERRED) {
        activeStepIndex = 0;
    } else if (currentStatus === ReferralStatus.IN_TRANSIT || currentStatus === ReferralStatus.SOS) {
        activeStepIndex = 1;
    } else if (currentStatus === ReferralStatus.ARRIVED) {
        activeStepIndex = referral.assignedBedId ? 3 : 2;
    } else if (currentStatus === ReferralStatus.COMPLETED) {
        activeStepIndex = 4;
    }

    return (
        <div>
            <div className="text-center mb-6">
                <img src={referral.patientAvatar} alt="Patient" className="w-24 h-24 rounded-full object-cover mx-auto mb-2 border-4 border-white shadow-lg"/>
                <h2 className="text-2xl font-bold text-gray-800">{referral.gender === Gender.MALE ? '👨' : '👩'} {displayName}</h2>
                <p className="font-mono text-gray-500">{referral.id}</p>
            </div>
            
            {referral.status === ReferralStatus.SOS && (
                <div className="my-4 p-3 bg-red-100 border border-red-300 rounded-lg text-center">
                    <p className="font-bold text-red-700">{t('sosAlertSent')}</p>
                </div>
             )}

            <div className="bg-white p-4 rounded-xl border shadow-sm">
                <h3 className="font-bold mb-4 text-gray-700">Patient Journey</h3>
                <div className="relative space-y-3 pl-3">
                    {/* Connecting line */}
                    <div className="absolute left-[11px] top-3 bottom-3 w-0.5 bg-gray-200" style={{ transform: 'translateX(0.5px)'}}></div>
                    
                    {STEPS.map((step, index) => (
                        <div key={step} className="relative">
                            <ProgressStep label={step} isActive={index === activeStepIndex} isCompleted={index < activeStepIndex} />
                        </div>
                    ))}
                </div>
            </div>

            <div className="space-y-3 mt-4">
                {referral.etaMinutes !== null && referral.status !== ReferralStatus.ARRIVED && referral.status !== ReferralStatus.COMPLETED && (
                    <DetailCard label={t('etaLabel')} value={`~ ${referral.etaMinutes} ${t('minutes')}`} />
                )}
                <DetailCard label={t('referredToLabel')} value={hospital?.name} />
                {referral.assignedBedId && <DetailCard label={t('assignedBed')} value={referral.assignedBedId} />}
                {referral.tokenNumber && <DetailCard label={t('tokenNumber')} value={String(referral.tokenNumber)} />}
            </div>
        </div>
    );
};

export default PatientJourneyStatus;
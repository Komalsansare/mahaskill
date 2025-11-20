import React, { useState, useMemo, useEffect } from 'react';
import type { Bed, BedType, Hospital, Referral } from '../types';
import { ReferralStatus, Language } from '../types';
import { useAppContext } from '../context/AppContext';

interface BedManagementViewProps {
    hospitalId: string;
    preselectedPatientId: string | null;
    onClearPreselection: () => void;
}

const BedCard: React.FC<{
    bed: Bed;
    patient: Referral | undefined;
    isHighlighted: boolean;
    isInAssignmentMode: boolean;
    onClick: () => void;
    onVacate: () => void;
}> = ({ bed, patient, isHighlighted, isInAssignmentMode, onClick, onVacate }) => {
    const { language, t } = useAppContext();
    const patientDisplayName = patient ? (language === Language.MR ? patient.patientMrName : patient.patientName) : bed.patientId;

    if (bed.isOccupied) {
        return (
            <div className="p-2 border rounded-lg text-center bg-red-50 border-red-200">
                <p className="font-mono font-bold text-sm text-red-800">{bed.id}</p>
                <p className="text-xs text-red-700 truncate font-medium">{patientDisplayName}</p>
                <button onClick={onVacate} className="text-[10px] text-white bg-red-500 hover:bg-red-600 px-1.5 py-0.5 rounded mt-1">{t('vacate')}</button>
            </div>
        );
    }
    
    const canBeAssigned = isInAssignmentMode;
    const isClickable = canBeAssigned || !isInAssignmentMode;

    return (
        <button 
            onClick={onClick}
            disabled={!isClickable}
            className={`p-2 border rounded-lg text-center transition-all duration-200
                ${isHighlighted ? 'bg-green-200 border-green-500 ring-2 ring-green-500 scale-105' : 'bg-green-50 border-green-200'}
                ${canBeAssigned ? 'cursor-pointer hover:bg-green-100' : ''}
                ${isInAssignmentMode && !isHighlighted ? 'opacity-40' : ''}
            `}
        >
            <p className="font-mono font-bold text-sm text-green-800">{bed.id}</p>
            <p className="text-xs text-green-700 font-semibold">{t('available')}</p>
        </button>
    );
};


const BedManagementView: React.FC<BedManagementViewProps> = ({ hospitalId, preselectedPatientId, onClearPreselection }) => {
    const { t, language, hospitals, referrals, assignBedToPatient, completePatientConsultation } = useAppContext();
    const [selectedPatientToAssign, setSelectedPatientToAssign] = useState<Referral | null>(null);

    const hospital = useMemo(() => hospitals.find(h => h.id === hospitalId), [hospitals, hospitalId]);
    const patients = useMemo(() => referrals.reduce((acc, r) => {
        acc[r.id] = r;
        return acc;
    }, {} as Record<string, Referral>), [referrals]);
    
    const patientsWaiting = useMemo(() => {
        return referrals.filter(r => r.hospitalId === hospitalId && r.status === ReferralStatus.ARRIVED && !r.assignedBedId);
    }, [referrals, hospitalId]);

    useEffect(() => {
        if (preselectedPatientId) {
            const patient = referrals.find(r => r.id === preselectedPatientId);
            if (patient) {
                setSelectedPatientToAssign(patient);
            }
            onClearPreselection();
        }
    }, [preselectedPatientId, onClearPreselection, referrals]);
    
    // FIX: Removed useMemo to ensure stats are always calculated on re-render with the latest hospital data.
    // This prevents stale state and ensures the UI always reflects the true bed occupancy.
    const bedStatsBreakdown = hospital?.beds.reduce((acc, bed) => {
        if (!acc[bed.type]) {
            acc[bed.type] = { total: 0, occupied: 0 };
        }
        acc[bed.type].total++;
        if (bed.isOccupied) {
            acc[bed.type].occupied++;
        }
        return acc;
    }, {} as Record<BedType, { total: number; occupied: number }>) || {};

    const handleAssignBed = (bed: Bed) => {
        if (selectedPatientToAssign && !bed.isOccupied) {
            assignBedToPatient(selectedPatientToAssign.id, bed.id, hospitalId);
            setSelectedPatientToAssign(null); // Exit assignment mode
        }
    };
    
    const handleVacate = (patientId: string | null) => {
        if(patientId) {
            completePatientConsultation(patientId);
        }
    }

    if (!hospital) return <p>Hospital data not found.</p>;

    const isInAssignmentMode = selectedPatientToAssign !== null;

    return (
        <div className="h-full flex flex-col">
             {/* PATIENTS WAITING LIST */}
            <div className="mb-4">
                <h3 className="font-bold text-gray-800 mb-2">{t('patientsWaitingForBed')} ({patientsWaiting.length})</h3>
                {patientsWaiting.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                        {patientsWaiting.map(p => {
                            const displayName = language === Language.MR ? p.patientMrName : p.patientName;
                            return (
                                <button key={p.id} 
                                    onClick={() => setSelectedPatientToAssign(p.id === selectedPatientToAssign?.id ? null : p)}
                                    className={`px-3 py-1.5 rounded-lg text-sm font-semibold border transition-all ${selectedPatientToAssign?.id === p.id ? 'bg-blue-600 text-white border-blue-600 ring-2 ring-blue-300' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'}`}
                                >
                                    {displayName}
                                </button>
                            )
                        })}
                    </div>
                ) : (
                    <p className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg">{t('noPatientsToAssign')}</p>
                )}
            </div>

            {/* BEDS DISPLAY */}
            <div className="flex-grow overflow-y-auto space-y-4">
                {Object.entries(bedStatsBreakdown).map(([type, stats]) => {
                    // FIX: Explicitly cast `stats` to its correct type. `Object.entries`
                    // can infer the value as `unknown`, causing a type error.
                    const typedStats = stats as { occupied: number; total: number };
                    return (
                        <div key={type}>
                            <h4 className="font-semibold text-gray-700 mb-2">{type} Ward ({typedStats.occupied}/{typedStats.total})</h4>
                            <div className="grid grid-cols-4 md:grid-cols-5 gap-2">
                                {hospital.beds.filter(b => b.type === type).map(bed => (
                                    <BedCard 
                                        key={bed.id} 
                                        bed={bed}
                                        patient={bed.patientId ? patients[bed.patientId] : undefined}
                                        isHighlighted={isInAssignmentMode && !bed.isOccupied}
                                        isInAssignmentMode={isInAssignmentMode}
                                        onClick={() => handleAssignBed(bed)}
                                        onVacate={() => handleVacate(bed.patientId)}
                                    />
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default BedManagementView;
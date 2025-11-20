
import React from 'react';
import type { Bed, Hospital, Referral, BedType } from '../types';
import { useAppContext } from '../context/AppContext';

interface AssignBedModalProps {
    patient: Referral;
    hospital: Hospital;
    onClose: () => void;
    onAssign: (bedId: string) => void;
}

const AssignBedModal: React.FC<AssignBedModalProps> = ({ patient, hospital, onClose, onAssign }) => {
    const { t } = useAppContext();
    const availableBeds = hospital.beds.filter(b => !b.isOccupied);

    const bedsByType = availableBeds.reduce((acc, bed) => {
        (acc[bed.type] = acc[bed.type] || []).push(bed);
        return acc;
    }, {} as Record<BedType, Bed[]>);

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
                <header className="p-4 border-b border-gray-200">
                    <h2 className="text-lg font-bold text-gray-800">{t('assignBedFor').replace('{patientName}', patient.patientName)}</h2>
                    <p className="text-sm text-gray-500">{t('selectAvailableBedPrompt')}</p>
                </header>
                <main className="p-4 overflow-y-auto">
                    {Object.keys(bedsByType).length > 0 ? (
                        <div className="space-y-4">
                            {(Object.entries(bedsByType) as [BedType, Bed[]][]).map(([type, beds]) => (
                                <div key={type}>
                                    <h4 className="font-semibold text-gray-700 mb-2">{type} Ward</h4>
                                    <div className="grid grid-cols-4 md:grid-cols-5 gap-2">
                                        {beds.map(bed => (
                                            <button
                                                key={bed.id}
                                                onClick={() => onAssign(bed.id)}
                                                className="p-2 border rounded-lg text-center bg-green-50 border-green-200 hover:bg-green-100 hover:border-green-400 transition-colors"
                                            >
                                                <p className="font-mono font-bold text-sm text-green-800">{bed.id}</p>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-center text-gray-600 py-8">{t('noBedsAvailable')}</p>
                    )}
                </main>
                <footer className="p-4 bg-gray-50 border-t">
                    <button onClick={onClose} className="w-full bg-gray-200 text-gray-700 font-bold py-2 px-4 rounded-xl hover:bg-gray-300 transition-colors">
                        {t('cancelButton')}
                    </button>
                </footer>
            </div>
        </div>
    );
};

export default AssignBedModal;

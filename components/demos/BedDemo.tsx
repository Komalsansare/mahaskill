import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';

type BedStatus = 'Available' | 'Occupied';
interface DemoBed {
    id: string;
    status: BedStatus;
    patientName?: string;
}

const BedDemo = () => {
    const { t } = useAppContext();
    const [beds, setBeds] = useState<DemoBed[]>([
        { id: 'G101', status: 'Occupied', patientName: 'S. Kumar' },
        { id: 'G102', status: 'Available' },
        { id: 'G103', status: 'Occupied', patientName: 'R. Mehta' },
        { id: 'P201', status: 'Available' },
        { id: 'P202', status: 'Available' },
        { id: 'ICU301', status: 'Occupied', patientName: 'A. Joshi' },
    ]);
    const [step, setStep] = useState(0);

    useEffect(() => {
        if (step === 0) {
            const timer = setTimeout(() => setStep(1), 1500);
            return () => clearTimeout(timer);
        }
        if (step === 1) {
            const timer = setTimeout(() => {
                setBeds(prev => prev.map(b => b.id === 'P201' 
                    ? { id: 'P201', status: 'Occupied', patientName: 'Riya Patil' } 
                    : b));
                setStep(2);
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [step]);
    
    return (
        <div className="flex flex-col items-center">
             <div className={`mb-4 transition-all duration-500 ${step >= 0 ? 'opacity-100' : 'opacity-0'}`}>
                <div className="bg-white p-3 rounded-xl border-2 border-blue-500 shadow-lg text-center animate-fade-in">
                     <p className="font-semibold">Patient 'Riya Patil' has arrived.</p>
                     <p className="text-sm text-gray-500">Awaiting bed assignment...</p>
                </div>
             </div>
             <div className="w-full p-4 bg-white rounded-lg border">
                <h3 className="font-bold text-gray-800 mb-3">Bed Status</h3>
                <div className="grid grid-cols-3 gap-3">
                    {beds.map(bed => {
                        const isOccupied = bed.status === 'Occupied';
                        const isHighlighted = step === 1 && bed.id === 'P201';
                        return (
                            <div key={bed.id} className={`p-2 border rounded-lg text-center transition-all duration-300 ${isHighlighted ? 'bg-green-200 border-green-500 ring-2 ring-green-500 scale-105' : isOccupied ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
                                <p className={`font-mono font-bold text-sm ${isOccupied ? 'text-red-800' : 'text-green-800'}`}>{bed.id}</p>
                                {isOccupied ? (
                                    <p className="text-xs text-red-700 truncate font-medium">{bed.patientName}</p>
                                ) : (
                                    <p className="text-xs text-green-700 font-semibold">{t('available')}</p>
                                )}
                            </div>
                        )
                    })}
                </div>
             </div>
             {step === 2 && (
                <div className="mt-4 text-center p-2 bg-green-100 text-green-800 font-semibold rounded-lg animate-fade-in">
                    ✓ Riya Patil assigned to bed P201.
                </div>
             )}
        </div>
    );
};

export default BedDemo;

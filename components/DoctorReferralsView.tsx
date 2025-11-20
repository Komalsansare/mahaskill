
import React from 'react';
import { Referral, ReferralStatus, Language, Gender } from '../types';
import MapView from './MapView';
import { useAppContext } from '../context/AppContext';

interface DoctorReferralsViewProps {
    doctorReferrals: Referral[];
    activeDoctorReferrals: Referral[];
    onPay: (id: string) => void;
}

const DoctorReferralsView: React.FC<DoctorReferralsViewProps> = ({ doctorReferrals, activeDoctorReferrals, onPay }) => {
    const { t, language, updateReferralStatus } = useAppContext();

    const handleStartTransit = (id: string) => {
        updateReferralStatus(id, ReferralStatus.IN_TRANSIT);
    };

    return (
        <div className="p-4">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">{t('referralHistory')}</h2>
            
            <h3 className="font-semibold text-gray-700 mb-2">{t('liveTracking')}</h3>
            <MapView patients={activeDoctorReferrals} />
            {activeDoctorReferrals.length === 0 && (
              <p className="text-center text-gray-500 my-4 text-sm">{t('noActivePatientsInTransit')}</p>
            )}

            <h3 className="font-semibold text-gray-700 mt-6 mb-2">{t('history')}</h3>
            <div className="space-y-3">
                {doctorReferrals.length === 0 && <p className="text-center text-gray-500 mt-8">{t('noReferrals')}</p>}
                {doctorReferrals.map(r => {
                    const displayName = language === Language.MR ? r.patientMrName : r.patientName;
                    const isSos = r.status === ReferralStatus.SOS;
                    return (
                        <div key={r.id} className={`bg-white p-3 rounded-lg border border-gray-200 shadow-sm transition-all ${isSos ? 'border-red-500 ring-2 ring-red-500/20 animate-pulse' : ''}`}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-semibold text-gray-800">{r.gender === Gender.MALE ? '👨' : '👩'} {displayName}</p>
                                    <p className="text-xs text-gray-500 font-mono">{r.id}</p>
                                    {r.status === ReferralStatus.COMPLETED && r.tokenNumber && (
                                        <p className="text-xs text-gray-500 mt-1">{t('tokenNumber')}: <span className="font-semibold text-gray-700">{r.tokenNumber}</span></p>
                                    )}
                                </div>
                                <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${isSos ? 'bg-red-100 text-red-800' : (r.status === ReferralStatus.COMPLETED ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800')}`}>
                                    {t(r.status.toLowerCase().replace(' ','') as any) || r.status}
                                </span>
                            </div>
                             {r.status === ReferralStatus.COMPLETED && r.dischargeNotes && (
                                <details className="mt-3 pt-3 border-t">
                                    <summary className="text-xs font-semibold text-gray-600 cursor-pointer">View Discharge Summary</summary>
                                    <p className="text-xs text-gray-600 bg-gray-50 p-2 mt-1 rounded-md">{r.dischargeNotes}</p>
                                </details>
                            )}
                            {r.paymentStatus === 'Unpaid' && r.status !== ReferralStatus.COMPLETED && (
                              <div className="mt-3 pt-3 border-t flex justify-between items-center">
                                <span className="text-sm font-medium text-yellow-700">{t('paymentStatus')}: {t('unpaid')}</span>
                                 <button onClick={() => onPay(r.id)} className="bg-green-500 text-white text-xs font-bold py-1.5 px-3 rounded-lg hover:bg-green-600 transition-all active:scale-95 active:bg-green-700">
                                    {t('payForPatient')}
                                 </button>
                              </div>
                            )}
                            {r.paymentStatus === 'Paid' && r.status !== ReferralStatus.COMPLETED && (
                              <div className="mt-3 pt-3 border-t">
                                <span className="text-sm font-medium text-green-700">{t('paymentStatus')}: {t('paid')}</span>
                              </div>
                            )}
                            {r.status === ReferralStatus.REFERRED && (
                                <div className="mt-3 pt-3 border-t">
                                    <button
                                        onClick={() => handleStartTransit(r.id)}
                                        className="w-full bg-blue-500 text-white text-sm font-bold py-2 px-3 rounded-lg hover:bg-blue-600 transition-all active:scale-95 active:bg-blue-700"
                                    >
                                        {t('startTransit')}
                                    </button>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    );
};

export default DoctorReferralsView;

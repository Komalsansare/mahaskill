import React, { useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Appointment, AppointmentStatus, Language } from '../types';

interface AppointmentViewProps {
  facilityId: string;
  facilityType: 'HealthCenter' | 'Hospital';
  onRefer?: (appointment: Appointment) => void;
  onAdmit?: (appointment: Appointment) => void;
}

const AppointmentView: React.FC<AppointmentViewProps> = ({ facilityId, facilityType, onRefer, onAdmit }) => {
  const { t, language, appointments, updateAppointmentStatus } = useAppContext();

  const facilityAppointments = useMemo(() => {
    return appointments
      .filter(a => a.facilityId === facilityId && a.facilityType === facilityType)
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [appointments, facilityId, facilityType]);

  const requestedAppointments = facilityAppointments.filter(a => a.status === AppointmentStatus.REQUESTED);
  const otherAppointments = facilityAppointments.filter(a => a.status !== AppointmentStatus.REQUESTED);

  const AppointmentCard: React.FC<{ appointment: typeof appointments[0] }> = ({ appointment }) => {
    const displayName = language === Language.MR ? appointment.patientMrName : appointment.patientName;
    return (
      <div className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
        <div className="flex justify-between items-start">
            <div>
                <p className="font-semibold text-gray-800">{displayName}</p>
                <p className="text-sm text-gray-600">{appointment.reason}</p>
            </div>
            <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                appointment.status === AppointmentStatus.REQUESTED ? 'bg-yellow-100 text-yellow-800' :
                appointment.status === AppointmentStatus.CONFIRMED ? 'bg-blue-100 text-blue-800' :
                appointment.status === AppointmentStatus.COMPLETED ? 'bg-green-100 text-green-800' :
                'bg-gray-100 text-gray-800'
            }`}>
                {appointment.status}
            </span>
        </div>
        {appointment.status === AppointmentStatus.REQUESTED && (
            <div className="mt-3 pt-3 border-t flex space-x-2">
                <button onClick={() => updateAppointmentStatus(appointment.id, AppointmentStatus.CONFIRMED)} className="flex-1 bg-green-500 text-white text-sm font-bold py-1.5 px-3 rounded-lg hover:bg-green-600">Confirm</button>
                <button onClick={() => updateAppointmentStatus(appointment.id, AppointmentStatus.CANCELLED)} className="flex-1 bg-red-500 text-white text-sm font-bold py-1.5 px-3 rounded-lg hover:bg-red-600">Cancel</button>
            </div>
        )}
        {(appointment.status === AppointmentStatus.CONFIRMED) && (onRefer || onAdmit) && (
             <div className="mt-3 pt-3 border-t flex space-x-2">
                {onRefer && (
                    <button onClick={() => onRefer(appointment)} className="flex-1 bg-blue-500 text-white text-sm font-bold py-1.5 px-3 rounded-lg hover:bg-blue-600">
                        {t('referPatient')}
                    </button>
                )}
                {onAdmit && (
                     <button onClick={() => onAdmit(appointment)} className="flex-1 bg-indigo-500 text-white text-sm font-bold py-1.5 px-3 rounded-lg hover:bg-indigo-600">
                        {t('admitPatient')}
                    </button>
                )}
            </div>
        )}
      </div>
    );
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">{t('appointments')}</h2>
      
      <div className="space-y-4">
        <div>
            <h3 className="font-semibold text-gray-700 mb-2">New Requests ({requestedAppointments.length})</h3>
            <div className="space-y-3">
                {requestedAppointments.length === 0 ? <p className="text-sm text-gray-500">No new appointment requests.</p> :
                 requestedAppointments.map(app => <AppointmentCard key={app.id} appointment={app} />)}
            </div>
        </div>

        <div>
            <h3 className="font-semibold text-gray-700 mb-2">History</h3>
            <div className="space-y-3">
                {otherAppointments.length === 0 ? <p className="text-sm text-gray-500">No past appointments.</p> :
                 otherAppointments.map(app => <AppointmentCard key={app.id} appointment={app} />)}
            </div>
        </div>
      </div>
    </div>
  );
};

export default AppointmentView;
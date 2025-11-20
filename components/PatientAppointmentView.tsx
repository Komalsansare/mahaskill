import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Patient, Language, Appointment, AppointmentStatus } from '../types';

interface PatientAppointmentViewProps {
  patient: Patient;
}

const PatientAppointmentView: React.FC<PatientAppointmentViewProps> = ({ patient }) => {
  const { t, language, appointments, hospitals, doctors, addAppointment } = useAppContext();
  const [isBooking, setIsBooking] = useState(false);
  const [selectedFacility, setSelectedFacility] = useState('');
  const [reason, setReason] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const patientAppointments = useMemo(() => {
    return appointments.filter(a => a.patientId === patient.id).sort((a, b) => b.createdAt - a.createdAt);
  }, [appointments, patient.id]);

  const facilities = useMemo(() => {
      const hospitalFacilities = hospitals.map(h => ({ id: h.id, name: h.name, type: 'Hospital' as const }));
      const doctorFacilities = doctors.map(d => ({ id: d.id, name: d.centerName, type: 'HealthCenter' as const }));
      return [...hospitalFacilities, ...doctorFacilities].sort((a, b) => a.name.localeCompare(b.name));
  }, [hospitals, doctors]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFacility || !reason) return;
    
    const facility = facilities.find(f => f.id === selectedFacility);
    if (!facility) return;

    addAppointment({
        patientId: patient.id,
        patientName: patient.name,
        patientMrName: patient.mrName,
        facilityId: facility.id,
        facilityName: facility.name,
        facilityType: facility.type,
        reason: reason,
    });
    
    setIsSubmitted(true);
    // Reset form after a delay to show success message
    setTimeout(() => {
        setIsBooking(false);
        setIsSubmitted(false);
        setReason('');
        setSelectedFacility('');
    }, 3000);
  };

  const AppointmentCard: React.FC<{ appointment: Appointment }> = ({ appointment }) => {
    return (
      <div className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
        <div className="flex justify-between items-start">
            <div>
                <p className="font-semibold text-gray-800">{appointment.facilityName}</p>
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
      </div>
    );
  };
  
  if (isBooking) {
    if (isSubmitted) {
        return (
            <div className="text-center p-4">
                <div className="flex flex-col items-center">
                    <div className="bg-green-100 p-3 rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800 mt-4 mb-2">{t('appointmentRequested')}</h3>
                    <p className="text-sm text-gray-600">{t('appointmentRequestedDesc')}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-2">
            <button onClick={() => setIsBooking(false)} className="text-blue-500 hover:text-blue-700 text-sm font-medium mb-4">&larr; {t('goBack')}</button>
            <h2 className="text-xl font-bold text-gray-800 mb-6">{t('bookNewAppointment')}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="facility" className="block text-sm font-medium text-gray-600 mb-1">{t('selectFacility')}</label>
                    <select id="facility" value={selectedFacility} onChange={(e) => setSelectedFacility(e.target.value)} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                        <option value="" disabled>-- Select a facility --</option>
                        {facilities.map(f => (
                            <option key={f.id} value={f.id}>{f.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="reason" className="block text-sm font-medium text-gray-600 mb-1">{t('appointmentReason')}</label>
                    <textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} className="mt-1 block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
                </div>
                <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 !mt-6 active:scale-95">
                    {t('requestAppointment')}
                </button>
            </form>
        </div>
    )
  }

  return (
    <div className="p-2">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gray-800">{t('myAppointments')}</h3>
        <button onClick={() => setIsBooking(true)} className="bg-blue-600 text-white font-bold py-2 px-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 active:scale-95">
            + {t('bookAppointment')}
        </button>
      </div>
      <div className="space-y-3">
        {patientAppointments.length > 0 ? (
          patientAppointments.map(app => <AppointmentCard key={app.id} appointment={app} />)
        ) : (
          <p className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg">No appointments found.</p>
        )}
      </div>
    </div>
  );
};

export default PatientAppointmentView;
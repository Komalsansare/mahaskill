
import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect } from 'react';
import type { Referral, Doctor, Hospital, Coordinates, Bed, UploadedDocument, Patient, Appointment, BedType, HospitalService } from '../types';
import { Language, ReferralStatus, UrgencyLevel, Gender, AppointmentStatus } from '../types';
import { INITIAL_DOCTORS, INITIAL_HOSPITALS, translations, MALE_NAMES, FEMALE_NAMES, SURNAMES_LIST, HOSPITAL_LOCATION } from '../constants';
import { DEMO_AVATARS } from '../components/DemoData';

// Helper to calculate distance
const getDistance = (coord1: Coordinates, coord2: Coordinates): number => {
    const R = 6371; // Radius of the Earth in km
    const dLat = (coord2.lat - coord1.lat) * Math.PI / 180;
    const dLng = (coord2.lng - coord1.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2)*Math.sin(dLat/2) + Math.cos(coord1.lat*Math.PI/180)*Math.cos(coord2.lat*Math.PI/180)*Math.sin(dLng/2)*Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations.en) => string;
  referrals: Referral[];
  doctors: Doctor[];
  hospitals: Hospital[];
  patients: Patient[];
  appointments: Appointment[];
  createReferral: (details: {
      patientName: string;
      patientMrName: string;
      gender: Gender;
      referralReason: string;
      hospitalId: string;
      urgency: UrgencyLevel;
      vitals: { bp: string; hr: string;} | null;
      doctorId: string;
      uploadedDocuments: UploadedDocument[];
  }) => string;
  createAdmission: (details: {
    patientName: string;
    patientMrName: string;
    gender: Gender;
    admissionReason: string;
    hospitalId: string;
    urgency: UrgencyLevel;
    vitals: { bp: string; hr: string;} | null;
    uploadedDocuments: UploadedDocument[];
  }) => string;
  findReferral: (id: string) => Referral | undefined;
  updatePatientLocation: (id: string, location: Coordinates, eta: number) => void;
  updateReferralStatus: (id: string, status: ReferralStatus) => void;
  updatePatientPreCheckin: (id: string, data: { emergencyContact: string }) => void;
  assignResourceToPatient: (id: string, resource: string) => void;
  updateReferralPaymentStatus: (id: string) => void;
  populateDemoData: () => void;
  clearReferrals: () => void;
  assignBedToPatient: (referralId: string, bedId: string, hospitalId: string) => void;
  completePatientConsultation: (referralId: string) => void;
  addDischargeNotes: (referralId: string, notes: string) => void;
  addPatientDocument: (referralId: string, document: UploadedDocument) => void;
  addDoctor: (doctor: Omit<Doctor, 'id'>) => void;
  addHospital: (hospital: Omit<Hospital, 'id' | 'beds' | 'services' | 'location'> & { bedCounts: Record<BedType, number> }) => void;
  addPatient: (patient: Omit<Patient, 'id'>) => Patient;
  findPatientByPhone: (phone: string) => Patient | undefined;
  addAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt' | 'status'>) => void;
  updateAppointmentStatus: (appointmentId: string, status: AppointmentStatus) => void;
  addMessageToReferral: (referralId: string, text: string, sender: 'relative' | 'patient', senderName?: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
    const [storedValue, setStoredValue] = useState<T>(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.error(`Error reading localStorage key “${key}”:`, error);
            return initialValue;
        }
    });

    useEffect(() => {
        try {
            window.localStorage.setItem(key, JSON.stringify(storedValue));
        } catch (error) {
            console.error(`Error setting localStorage key “${key}”:`, error);
        }
    }, [key, storedValue]);

    return [storedValue, setStoredValue];
};


export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(Language.MR);
  
  const [referrals, setReferrals] = useLocalStorage<Referral[]>('mahaskill-referrals', []);
  const [hospitals, setHospitals] = useLocalStorage<Hospital[]>('mahaskill-hospitals', INITIAL_HOSPITALS);
  const [doctors, setDoctors] = useLocalStorage<Doctor[]>('mahaskill-doctors', INITIAL_DOCTORS);
  const [patients, setPatients] = useLocalStorage<Patient[]>('mahaskill-patients', []);
  const [appointments, setAppointments] = useLocalStorage<Appointment[]>('mahaskill-appointments', []);


  const t = useCallback((key: keyof typeof translations.en) => {
    return translations[language][key] || translations.en[key];
  }, [language]);

  const addDoctor = (doctor: Omit<Doctor, 'id'>) => {
    const newDoctor: Doctor = {
        id: `doc${Date.now()}`,
        ...doctor,
    };
    setDoctors(prev => [...prev, newDoctor]);
  };

  const addHospital = (hospitalData: Omit<Hospital, 'id' | 'beds' | 'services' | 'location'> & { bedCounts: Record<BedType, number> }) => {
    const generateBeds = (counts: Record<BedType, number>): Bed[] => {
        const beds: Bed[] = [];
        let generalCount = 1, privateCount = 1, icuCount = 1;
        for (const type in counts) {
            for (let i = 0; i < counts[type as BedType]; i++) {
                let id = '';
                if (type === 'General') { id = `G${100 + generalCount++}`; }
                else if (type === 'Private') { id = `P${200 + privateCount++}`; }
                else { id = `I${300 + icuCount++}`; }
                beds.push({ id, type: type as BedType, isOccupied: false, patientId: null });
            }
        }
        return beds;
    };
    const newHospital: Hospital = {
        id: `hosp${Date.now()}`,
        name: hospitalData.name,
        location: { lat: 19.0760, lng: 72.8777 }, // Default to Mumbai for now
        address: hospitalData.address,
        phone: hospitalData.phone,
        beds: generateBeds(hospitalData.bedCounts),
        services: [], // Start with no services
        visitingHours: hospitalData.visitingHours,
    };
    setHospitals(prev => [...prev, newHospital]);
  };

  const addPatient = (patientData: Omit<Patient, 'id'>) => {
    const newPatient: Patient = {
        id: `pat${Date.now()}`,
        ...patientData,
    };
    setPatients(prev => [...prev, newPatient]);
    return newPatient;
  };
  
  const findPatientByPhone = (phone: string) => {
      return patients.find(p => p.phone === phone);
  };
  
  const addAppointment = (appointmentData: Omit<Appointment, 'id' | 'createdAt' | 'status'>) => {
      const newAppointment: Appointment = {
          id: `appt${Date.now()}`,
          status: AppointmentStatus.REQUESTED,
          createdAt: Date.now(),
          ...appointmentData
      };
      setAppointments(prev => [...prev, newAppointment]);
  };
  
  const updateAppointmentStatus = (appointmentId: string, status: AppointmentStatus) => {
      setAppointments(prev => prev.map(a => a.id === appointmentId ? {...a, status} : a));
  };
  
  // CRITICAL FIX: Ensures every referral is linked to a patient record.
  const findOrCreatePatient = (details: { patientName: string; patientMrName: string; gender: Gender }): Patient => {
      const existingPatient = patients.find(p => p.name.toLowerCase() === details.patientName.toLowerCase() || p.mrName === details.patientMrName);
      if (existingPatient) {
          return existingPatient;
      }
      // CRITICAL FIX: Correctly map properties from `details` to match the `Patient` type for the `addPatient` function.
      const newPatient = addPatient({
          name: details.patientName,
          mrName: details.patientMrName,
          gender: details.gender,
          phone: `9${String(Math.random()).substring(2, 11)}` // Assign a dummy phone for now
      });
      return newPatient;
  };

  const createReferral = (details: {
    patientName: string;
    patientMrName: string;
    gender: Gender;
    referralReason: string;
    hospitalId: string;
    urgency: UrgencyLevel;
    vitals: { bp: string; hr: string;} | null;
    doctorId: string;
    uploadedDocuments: UploadedDocument[];
  }): string => {
    const patient = findOrCreatePatient(details);
    const referringDoctor = doctors.find(d => d.id === details.doctorId);
    const newId = `REF${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    const newReferral: Referral = {
      id: newId,
      patientId: patient.id,
      patientName: patient.name,
      patientMrName: patient.mrName,
      gender: patient.gender,
      referralReason: details.referralReason,
      doctorId: details.doctorId,
      referringDoctorName: referringDoctor?.name || 'Unknown Doctor',
      referringDoctorMrName: referringDoctor?.mrName || 'अज्ञात डॉक्टर',
      hospitalId: details.hospitalId,
      status: ReferralStatus.REFERRED,
      location: null,
      etaMinutes: null,
      createdAt: Date.now(),
      patientAvatar: DEMO_AVATARS[Math.floor(Math.random() * DEMO_AVATARS.length)],
      urgency: details.urgency,
      vitals: details.vitals,
      preCheckinData: null,
      assignedResource: null,
      paymentStatus: 'Unpaid',
      assignedBedId: null,
      tokenNumber: null,
      dischargeNotes: null,
      uploadedDocuments: details.uploadedDocuments.length > 0 ? details.uploadedDocuments : null,
      messages: null,
    };
    setReferrals(prev => [...prev, newReferral]);
    return newId;
  };
  
  const createAdmission = (details: {
    patientName: string;
    patientMrName: string;
    gender: Gender;
    admissionReason: string;
    hospitalId: string;
    urgency: UrgencyLevel;
    vitals: { bp: string; hr: string;} | null;
    uploadedDocuments: UploadedDocument[];
  }): string => {
    const patient = findOrCreatePatient(details);
    const hospital = hospitals.find(h => h.id === details.hospitalId);
    const newId = `ADM${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    const newAdmissionAsReferral: Referral = {
      id: newId,
      patientId: patient.id,
      patientName: patient.name,
      patientMrName: patient.mrName,
      gender: patient.gender,
      referralReason: details.admissionReason,
      doctorId: details.hospitalId, // Use hospital ID for internal record
      referringDoctorName: hospital?.name || 'Direct Admission',
      referringDoctorMrName: hospital?.name || 'Direct Admission',
      hospitalId: details.hospitalId,
      status: ReferralStatus.ARRIVED,
      location: null,
      etaMinutes: null,
      createdAt: Date.now(),
      patientAvatar: DEMO_AVATARS[Math.floor(Math.random() * DEMO_AVATARS.length)],
      urgency: details.urgency,
      vitals: details.vitals,
      preCheckinData: null,
      assignedResource: null,
      paymentStatus: 'Unpaid',
      assignedBedId: null,
      tokenNumber: null,
      dischargeNotes: null,
      uploadedDocuments: details.uploadedDocuments.length > 0 ? details.uploadedDocuments : null,
      messages: null,
    };
    setReferrals(prev => [newAdmissionAsReferral, ...prev]);
    return newId;
  };
  
  const addDischargeNotes = (referralId: string, notes: string) => {
    setReferrals(prev => prev.map(r => r.id === referralId ? { ...r, dischargeNotes: notes } : r));
  };

  const addPatientDocument = (referralId: string, document: UploadedDocument) => {
    setReferrals(prev => prev.map(r => {
        if (r.id === referralId) {
            const existingDocs = r.uploadedDocuments || [];
            return { ...r, uploadedDocuments: [...existingDocs, document] };
        }
        return r;
    }));
  };

  const addMessageToReferral = (referralId: string, text: string, sender: 'relative' | 'patient', senderName?: string) => {
    setReferrals(prev => prev.map(r => {
      if (r.id === referralId) {
        const newMessage = { sender, text, timestamp: Date.now(), senderName };
        const existingMessages = r.messages || [];
        return { ...r, messages: [...existingMessages, newMessage] };
      }
      return r;
    }));
  };
  
  const assignBedToPatient = (referralId: string, bedId: string, hospitalId: string) => {
    setHospitals(prevHospitals => 
      prevHospitals.map(h => {
        if (h.id === hospitalId) {
          const newBeds = h.beds.map(b => b.id === bedId ? {...b, isOccupied: true, patientId: referralId} : b);
          return {...h, beds: newBeds};
        }
        return h;
      })
    );
    setReferrals(prevReferrals =>
      prevReferrals.map(r => r.id === referralId ? {...r, assignedBedId: bedId} : r)
    );
  };

  const completePatientConsultation = (referralId: string) => {
      const referral = referrals.find(r => r.id === referralId);
      if (!referral) return;

      if (referral.assignedBedId) {
          setHospitals(prevHospitals =>
            prevHospitals.map(h => {
              if (h.id === referral.hospitalId) {
                const newBeds = h.beds.map(b => b.id === referral.assignedBedId ? {...b, isOccupied: false, patientId: null} : b);
                return {...h, beds: newBeds};
              }
              return h;
            })
          );
      }

      setReferrals(prevReferrals =>
        prevReferrals.map(r => r.id === referralId ? { 
            ...r, 
            status: ReferralStatus.COMPLETED,
            assignedBedId: null, 
            tokenNumber: r.tokenNumber || Math.floor(1000 + Math.random() * 9000) 
        } : r)
      );
  };

  const findReferral = (id: string): Referral | undefined => {
    return referrals.find(r => r.id.toLowerCase() === id.toLowerCase());
  };

  const updatePatientLocation = useCallback((id: string, location: Coordinates, eta: number) => {
    setReferrals(prev => prev.map(r => 
      r.id === id ? { ...r, location, etaMinutes: eta, status: r.status === ReferralStatus.REFERRED ? ReferralStatus.IN_TRANSIT : r.status } : r
    ));
  }, [setReferrals]);
  
  const updateReferralStatus = useCallback((id: string, status: ReferralStatus) => {
    setReferrals(prev => prev.map(r => {
      if (r.id === id) {
        const updatedReferral: Referral = { ...r, status };
        if (status === ReferralStatus.COMPLETED && !r.tokenNumber) {
          updatedReferral.tokenNumber = Math.floor(1000 + Math.random() * 9000);
        }
        return updatedReferral;
      }
      return r;
    }));
  }, [setReferrals]);
  
  const updatePatientPreCheckin = (id: string, data: { emergencyContact: string }) => {
    setReferrals(prev => prev.map(r => r.id === id ? { ...r, preCheckinData: data } : r));
  };

  const assignResourceToPatient = (id: string, resource: string) => {
    setReferrals(prev => prev.map(r => r.id === id ? { ...r, assignedResource: resource } : r));
  };

  const updateReferralPaymentStatus = (id: string) => {
    setReferrals(prev => prev.map(r => r.id === id ? { ...r, paymentStatus: 'Paid' } : r));
  };

  const populateDemoData = () => {
    const newHospitals = JSON.parse(JSON.stringify(INITIAL_HOSPITALS)) as Hospital[];
    const newDoctors = JSON.parse(JSON.stringify(INITIAL_DOCTORS)) as Doctor[];

    // CRITICAL FIX: Create Patient records first to ensure stable IDs.
    const generatedPatients: Patient[] = [];
    for(let i=0; i < 30; i++) {
        const gender = i % 2 === 0 ? Gender.MALE : Gender.FEMALE;
        const firstNamePair = gender === Gender.MALE
            ? MALE_NAMES[i % MALE_NAMES.length]
            : FEMALE_NAMES[i % FEMALE_NAMES.length];
        const lastNamePair = SURNAMES_LIST[i % SURNAMES_LIST.length];

        generatedPatients.push({
            id: `pat${1000 + i}`,
            name: `${firstNamePair.en} ${lastNamePair.en}`,
            mrName: `${firstNamePair.mr} ${lastNamePair.mr}`,
            gender: gender,
            phone: `98765432${10 + i}` // Unique phone numbers
        });
    }
    setPatients(generatedPatients);
    
    // Fulfill user request to have a specific patient with ID XYZ
    const xyzPatient = {
        id: 'patXYZ',
        name: 'Patient XYZ',
        mrName: 'रुग्ण XYZ',
        gender: Gender.FEMALE,
        phone: '9876543299'
    };
    setPatients(prev => [...prev, xyzPatient]);

    const xyzReferral: Referral = {
        id: 'REFXYZ123',
        patientId: xyzPatient.id,
        patientName: xyzPatient.name,
        patientMrName: xyzPatient.mrName,
        gender: xyzPatient.gender,
        referralReason: 'Monitored Observation',
        doctorId: newDoctors[0].id,
        referringDoctorName: newDoctors[0].name,
        referringDoctorMrName: newDoctors[0].mrName,
        hospitalId: newHospitals[0].id, // Sanjeevan Hospital, Mumbai
        status: ReferralStatus.IN_TRANSIT,
        location: { lat: 19.0810, lng: 72.8827 }, // Slightly offset from hospital
        etaMinutes: 15,
        createdAt: Date.now(),
        patientAvatar: DEMO_AVATARS[1],
        urgency: UrgencyLevel.URGENT,
        vitals: { bp: '130/85', hr: '90' },
        preCheckinData: null,
        assignedResource: null,
        paymentStatus: 'Unpaid',
        assignedBedId: null,
        tokenNumber: null,
        dischargeNotes: null,
        uploadedDocuments: null,
        messages: [
            { sender: 'relative', text: 'Hey, are you on your way? We are waiting at the hospital.', timestamp: Date.now() - 200000, senderName: 'Rohan (Brother)' },
            { sender: 'patient', text: 'Yes, the ambulance just started. The app says about 15 minutes.', timestamp: Date.now() - 180000 },
        ],
    };


    const statuses = [
        ReferralStatus.REFERRED, ReferralStatus.IN_TRANSIT, ReferralStatus.ARRIVED, ReferralStatus.SOS, ReferralStatus.ARRIVED, ReferralStatus.IN_TRANSIT,
        ReferralStatus.ARRIVED, ReferralStatus.COMPLETED, ReferralStatus.IN_TRANSIT, ReferralStatus.ARRIVED, ReferralStatus.SOS,
        ReferralStatus.REFERRED, ReferralStatus.ARRIVED, ReferralStatus.IN_TRANSIT, ReferralStatus.ARRIVED, ReferralStatus.IN_TRANSIT, ReferralStatus.ARRIVED,
        ReferralStatus.SOS, ReferralStatus.ARRIVED, ReferralStatus.ARRIVED, ReferralStatus.IN_TRANSIT, ReferralStatus.ARRIVED,
        ReferralStatus.IN_TRANSIT, ReferralStatus.ARRIVED, ReferralStatus.COMPLETED, ReferralStatus.SOS, ReferralStatus.ARRIVED,
        ReferralStatus.REFERRED, ReferralStatus.IN_TRANSIT, ReferralStatus.ARRIVED, ReferralStatus.IN_TRANSIT, ReferralStatus.COMPLETED, ReferralStatus.ARRIVED,
    ];
    
    const shuffledStatuses = [...statuses].sort(() => 0.5 - Math.random());

    let generatedReferrals: Referral[] = generatedPatients.map((patient, i) => {
      const hospital = newHospitals[i % newHospitals.length];
      const doctor = newDoctors[i % newDoctors.length];
      const angle = Math.random() * 2 * Math.PI;
      const distance = 0.1 + Math.random() * 0.05;
      const startLocation = {
        lat: hospital.location.lat + distance * Math.sin(angle),
        lng: hospital.location.lng + distance * Math.cos(angle),
      };
      
      const urgencies = [UrgencyLevel.ROUTINE, UrgencyLevel.URGENT, UrgencyLevel.EMERGENCY];
      const status = shuffledStatuses[i];
      const isCompleted = status === ReferralStatus.COMPLETED;
      const isReferred = status === ReferralStatus.REFERRED;

      return {
        id: `REF${patient.name.substring(0, 2).toUpperCase()}${100 + i}`,
        patientId: patient.id, // CRITICAL FIX: Link referral to the patient.
        patientName: patient.name,
        patientMrName: patient.mrName,
        gender: patient.gender,
        referralReason: i % 2 === 0 ? 'Chest Pain' : 'Fracture Observation',
        doctorId: doctor.id,
        referringDoctorName: doctor.name,
        referringDoctorMrName: doctor.mrName,
        hospitalId: hospital.id,
        status: status,
        location: (isCompleted || isReferred) ? null : startLocation,
        etaMinutes: (isCompleted || isReferred) ? null : (15 + i % 20),
        createdAt: Date.now() - i * 100000,
        patientAvatar: DEMO_AVATARS[i % DEMO_AVATARS.length],
        urgency: urgencies[i % urgencies.length],
        vitals: { bp: `${110+i*2}/${70+i}`, hr: `${80+i}` },
        preCheckinData: i % 3 === 0 ? { emergencyContact: 'Ramesh Kumar' } : null,
        assignedResource: i % 6 === 0 ? 'ER Team Alerted' : null,
        paymentStatus: i % 4 === 0 ? 'Paid' : 'Unpaid',
        assignedBedId: null,
        tokenNumber: isCompleted ? Math.floor(1000 + Math.random() * 9000) : null,
        dischargeNotes: isCompleted ? 'Patient stable. Follow-up advised.' : null,
        uploadedDocuments: null,
        messages: null,
      };
    });

    generatedReferrals = [xyzReferral, ...generatedReferrals];

    const arrivedPatients = generatedReferrals.filter(r => r.status === ReferralStatus.ARRIVED);
    arrivedPatients.forEach(patient => {
        const hospital = newHospitals.find(h => h.id === patient.hospitalId);
        if (hospital) {
            const availableBed = hospital.beds.find(b => !b.isOccupied);
            if (availableBed) {
                availableBed.isOccupied = true;
                availableBed.patientId = patient.id; // Use Referral ID as patientId for beds in this context
                const patientInFinalList = generatedReferrals.find(r => r.id === patient.id);
                if (patientInFinalList) {
                    patientInFinalList.assignedBedId = availableBed.id;
                }
            }
        }
    });

    setDoctors(newDoctors);
    setHospitals(newHospitals);
    setReferrals(generatedReferrals);
    setAppointments([]);
  };

  const clearReferrals = () => {
    setReferrals([]);
    setHospitals(INITIAL_HOSPITALS);
    setDoctors(INITIAL_DOCTORS);
    setPatients([]);
    setAppointments([]);
  };

  // Centralized patient location simulation logic
  useEffect(() => {
    const interval = setInterval(() => {
        setReferrals(currentReferrals => {
            let hasChanged = false;
            const updatedReferrals = currentReferrals.map(r => {
                if ((r.status === ReferralStatus.IN_TRANSIT || r.status === ReferralStatus.SOS) && r.location) {
                    const hospital = hospitals.find(h => h.id === r.hospitalId);
                    if (hospital) {
                        const distance = getDistance(r.location, hospital.location);
                        if (distance < 0.2) { // Arrived threshold in km
                            hasChanged = true;
                            return { ...r, status: ReferralStatus.ARRIVED, location: null, etaMinutes: null };
                        } else {
                            hasChanged = true;
                            // Move 5% closer to the hospital
                            const newLocation = {
                                lat: r.location.lat - (r.location.lat - hospital.location.lat) * 0.05,
                                lng: r.location.lng - (r.location.lng - hospital.location.lng) * 0.05,
                            };
                            const speedKmph = 40; // Assumed speed
                            const etaMinutes = Math.round((distance / speedKmph) * 60);
                            return { ...r, location: newLocation, etaMinutes };
                        }
                    }
                }
                return r;
            });

            return hasChanged ? updatedReferrals : currentReferrals;
        });
    }, 2000); // Update every 2 seconds

    return () => clearInterval(interval);
  }, [hospitals, setReferrals]); 

  return (
    <AppContext.Provider value={{ language, setLanguage, t, referrals, doctors, hospitals, patients, appointments, createReferral, createAdmission, findReferral, updatePatientLocation, updateReferralStatus, populateDemoData, clearReferrals, updatePatientPreCheckin, assignResourceToPatient, updateReferralPaymentStatus, assignBedToPatient, completePatientConsultation, addDischargeNotes, addPatientDocument, addDoctor, addHospital, addPatient, findPatientByPhone, addAppointment, updateAppointmentStatus, addMessageToReferral }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

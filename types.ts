
import { Language } from './constants';

// FIX: Defined and exported the Language enum to be used across the application. Removed the circular import.
export { Language };

// Add declarations for global libraries loaded via CDN
declare global {
  const QRCode: any;
  interface Window {
    jspdf: any;
  }
}


export enum UserRole {
  DOCTOR = 'DOCTOR',
  PATIENT = 'PATIENT',
  ADMIN = 'ADMIN',
  RELATIVE = 'RELATIVE',
}

export enum ReferralStatus {
  REFERRED = 'Referred',
  IN_TRANSIT = 'In Transit',
  SOS = 'SOS',
  ARRIVED = 'Arrived',
  COMPLETED = 'Completed',
}

export enum UrgencyLevel {
  ROUTINE = 'Routine',
  URGENT = 'Urgent',
  EMERGENCY = 'Emergency',
}

export enum Gender {
    MALE = 'Male',
    FEMALE = 'Female',
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Doctor {
  id: string;
  name: string;
  mrName: string;
  centerName: string;
  centerMrName: string;
  address: string;
  phone: string;
}

export type BedType = 'General' | 'Private' | 'ICU';

export interface Bed {
  id: string;
  type: BedType;
  isOccupied: boolean;
  patientId: string | null;
}

export interface HospitalService {
    name: string;
    cost: number;
}

export interface Hospital {
  id: string;
  name: string;
  location: Coordinates;
  address: string;
  phone: string;
  beds: Bed[];
  services: HospitalService[];
  visitingHours: string;
}

export interface UploadedDocument {
  name: string;
  dataUrl: string;
}

export interface Patient {
  id: string;
  name: string;
  mrName: string;
  gender: Gender;
  phone: string; // Used for login/ID
}


export interface Referral {
  id:string;
  patientId: string; // CRITICAL FIX: Ensures a reliable link to a unique patient.
  patientName: string;
  patientMrName: string;
  gender: Gender;
  referralReason: string;
  doctorId: string;
  referringDoctorName: string;
  referringDoctorMrName: string;
  hospitalId: string;
  status: ReferralStatus;
  location: Coordinates | null;
  etaMinutes: number | null;
  createdAt: number;
  patientAvatar: string;
  urgency: UrgencyLevel;
  vitals: { bp: string; hr: string } | null;
  preCheckinData: { emergencyContact: string } | null;
  assignedResource: string | null;
  paymentStatus: 'Paid' | 'Unpaid';
  assignedBedId: string | null;
  tokenNumber: number | null;
  dischargeNotes: string | null;
  uploadedDocuments: UploadedDocument[] | null;
  messages: { sender: 'relative' | 'patient', text: string, timestamp: number, senderName?: string }[] | null;
}

export enum AppointmentStatus {
  REQUESTED = 'Requested',
  CONFIRMED = 'Confirmed',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  patientMrName: string;
  facilityId: string;
  facilityName: string; // To display in patient's list
  facilityType: 'HealthCenter' | 'Hospital';
  reason: string;
  status: AppointmentStatus;
  createdAt: number;
}

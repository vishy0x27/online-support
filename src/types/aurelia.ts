export type PortalView = 'landing' | 'senior' | 'family' | 'clinic';

export type UserRole = 'senior' | 'family' | 'clinic';

export type SeniorWellnessStatus = 'Rested & Active' | 'Quiet Afternoon' | 'Would Love a Call';

export type LegalTopic = 'privacy' | 'terms' | 'medical';

export interface AuthSession {
  role: UserRole;
  name: string;
  phone: string;
  authenticatedAt: string;
}

export interface PrivacyPermissions {
  shareVitals: boolean;
  shareMedications: boolean;
  shareAppointments: boolean;
}

export interface MedicationItem {
  id: string;
  title: string;
  time: string;
  dosage: string;
  category: 'medication' | 'routine';
  taken: boolean;
  takenAt?: string;
}

export interface VitalsSnapshot {
  heartRate: number;
  heartRateLabel: string;
  systolic: number;
  diastolic: number;
  sleepHours: number;
  sleepMinutes: number;
  batteryPct: number;
  updatedAt: string;
}

export interface DailyTrendPoint {
  day: string;
  heartRate: number;
  systolic: number;
  diastolic: number;
  sleepHours: number;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientLabel: string;
  clinician: string;
  specialty: string;
  date: string;
  time: string;
  location: string;
  visitType: 'In-Clinic' | 'Video Visit' | 'Home Nurse';
  status: 'Confirmed' | 'Scheduled' | 'Requested';
  notes: string;
}

export interface PatientRecord {
  id: string;
  ageBand: string;
  careTier: string;
  status: SeniorWellnessStatus;
  vitals: VitalsSnapshot;
  adherencePct: number;
  lastCheckIn: string;
  clinicianNotes: string;
  isPrimaryDemo: boolean;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: UserRole | 'system';
  category: 'consent' | 'vitals' | 'medication' | 'appointment' | 'sos';
  patientId: string;
  summary: string;
}

export interface AureliaState {
  session: AuthSession | null;
  circleCode: string;
  seniorName: string;
  primaryPatientId: string;
  wellnessStatus: SeniorWellnessStatus;
  heartReactions: number;
  hydrationGlasses: number;
  hydrationGoal: number;
  dailySteps: number;
  stepsGoal: number;
  permissions: PrivacyPermissions;
  medications: MedicationItem[];
  weeklyTrends: DailyTrendPoint[];
  patients: PatientRecord[];
  appointments: Appointment[];
  auditLog: AuditEntry[];
  sosActive: boolean;
  lastSosTriggeredAt: string | null;
}

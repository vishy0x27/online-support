import type {
  Appointment,
  AuditEntry,
  AureliaState,
  PrivacyPermissions,
  SeniorWellnessStatus,
  UserRole,
  VitalsSnapshot,
} from '../types/aurelia';

export const STORAGE_KEY = 'aurelia_prototype_state_v1';
export const DEMO_OTP = '123456';

export function formatCurrentTime(): string {
  const now = new Date();
  return now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function classifyHeartRate(bpm: number): string {
  if (bpm < 58) return 'Deep Rest';
  if (bpm <= 76) return 'Calm';
  if (bpm <= 92) return 'Active';
  return 'Elevated';
}

export function formatSleep(hours: number, minutes: number): string {
  return `${hours}h ${String(minutes).padStart(2, '0')}m`;
}

export function validateMobileNumber(raw: string): { valid: boolean; cleaned: string; error?: string } {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    return {
      valid: false,
      cleaned: digits,
      error: 'Enter a valid 10-digit mobile number (e.g. +1 415 555 0192).',
    };
  }
  return { valid: true, cleaned: digits };
}

export function validateDemoOtp(code: string): { valid: boolean; error?: string } {
  const trimmed = code.trim();
  if (!trimmed) {
    return { valid: false, error: `Enter the 6-digit verification code (demo code: ${DEMO_OTP}).` };
  }
  if (trimmed !== DEMO_OTP) {
    return { valid: false, error: `Invalid code. Use demo OTP ${DEMO_OTP} to sign in.` };
  }
  return { valid: true };
}

export function calculateAdherence(medications: AureliaState['medications']): {
  completed: number;
  total: number;
  percent: number;
  allDone: boolean;
} {
  const total = medications.length;
  const completed = medications.filter((m) => m.taken).length;
  const percent = total === 0 ? 100 : Math.round((completed / total) * 100);
  return {
    completed,
    total,
    percent,
    allDone: total > 0 && completed === total,
  };
}

export function getPrimaryPatient(state: AureliaState) {
  return state.patients.find((p) => p.id === state.primaryPatientId) ?? state.patients[0];
}

export function getFamilyVisibleData(state: AureliaState) {
  const primary = getPrimaryPatient(state);
  const adherence = calculateAdherence(state.medications);
  return {
    vitals: state.permissions.shareVitals ? primary.vitals : null,
    weeklyTrends: state.permissions.shareVitals ? state.weeklyTrends : null,
    medications: state.permissions.shareMedications ? state.medications : null,
    adherence: state.permissions.shareMedications ? adherence : null,
    appointments: state.permissions.shareAppointments
      ? state.appointments.filter((a) => a.patientId === state.primaryPatientId)
      : null,
  };
}

export function createInitialState(): AureliaState {
  const primaryVitals: VitalsSnapshot = {
    heartRate: 68,
    heartRateLabel: 'Calm',
    systolic: 118,
    diastolic: 78,
    sleepHours: 7,
    sleepMinutes: 40,
    batteryPct: 94,
    updatedAt: 'Today, 8:42 AM',
  };

  return {
    session: null,
    circleCode: 'AUR-LINK-8842',
    seniorName: 'Margaret Vance',
    primaryPatientId: 'AUR-408',
    wellnessStatus: 'Rested & Active',
    heartReactions: 12,
    hydrationGlasses: 5,
    hydrationGoal: 8,
    dailySteps: 2650,
    stepsGoal: 4000,
    permissions: {
      shareVitals: true,
      shareMedications: true,
      shareAppointments: true,
    },
    medications: [
      {
        id: 'med-1',
        title: 'Morning Supplements',
        time: '8:30 AM',
        dosage: 'Vitamin D3 + Omega-3',
        category: 'medication',
        taken: true,
        takenAt: '8:34 AM',
      },
      {
        id: 'med-2',
        title: 'Midday Cardio Tablet',
        time: '12:30 PM',
        dosage: 'Amlodipine 5mg · With lunch',
        category: 'medication',
        taken: true,
        takenAt: '12:40 PM',
      },
      {
        id: 'med-3',
        title: 'Evening Walk',
        time: '5:30 PM',
        dosage: '20 min garden stroll',
        category: 'routine',
        taken: false,
      },
      {
        id: 'med-4',
        title: 'Evening Magnesium & Tea',
        time: '8:30 PM',
        dosage: 'Magnesium Glycinate 200mg',
        category: 'medication',
        taken: false,
      },
    ],
    weeklyTrends: [
      { day: 'Mon', heartRate: 66, systolic: 116, diastolic: 76, sleepHours: 7.4 },
      { day: 'Tue', heartRate: 70, systolic: 121, diastolic: 79, sleepHours: 7.1 },
      { day: 'Wed', heartRate: 67, systolic: 118, diastolic: 77, sleepHours: 7.8 },
      { day: 'Thu', heartRate: 69, systolic: 119, diastolic: 78, sleepHours: 7.5 },
      { day: 'Fri', heartRate: 65, systolic: 115, diastolic: 75, sleepHours: 8.0 },
      { day: 'Sat', heartRate: 71, systolic: 120, diastolic: 79, sleepHours: 7.3 },
      { day: 'Today', heartRate: 68, systolic: 118, diastolic: 78, sleepHours: 7.7 },
    ],
    patients: [
      {
        id: 'AUR-408',
        ageBand: '70–75',
        careTier: 'Preventive Cardiology',
        status: 'Rested & Active',
        vitals: primaryVitals,
        adherencePct: 50,
        lastCheckIn: '8:42 AM',
        clinicianNotes: 'Resting rhythm steady; morning hydration and walking goals progressing smoothly.',
        isPrimaryDemo: true,
      },
      {
        id: 'AUR-409',
        ageBand: '76–80',
        careTier: 'Post-Ortho Recovery',
        status: 'Quiet Afternoon',
        vitals: {
          heartRate: 74,
          heartRateLabel: 'Calm',
          systolic: 124,
          diastolic: 80,
          sleepHours: 6,
          sleepMinutes: 55,
          batteryPct: 81,
          updatedAt: 'Today, 9:15 AM',
        },
        adherencePct: 100,
        lastCheckIn: '9:15 AM',
        clinicianNotes: 'Completed physical therapy stretches; mild stiffness improving week-over-week.',
        isPrimaryDemo: false,
      },
      {
        id: 'AUR-412',
        ageBand: '81–85',
        careTier: 'Memory & Wellness',
        status: 'Rested & Active',
        vitals: {
          heartRate: 64,
          heartRateLabel: 'Calm',
          systolic: 114,
          diastolic: 72,
          sleepHours: 8,
          sleepMinutes: 10,
          batteryPct: 88,
          updatedAt: 'Today, 7:50 AM',
        },
        adherencePct: 75,
        lastCheckIn: '7:50 AM',
        clinicianNotes: 'Sleep quality improved after evening routine adjustments. Family consent active.',
        isPrimaryDemo: false,
      },
    ],
    appointments: [
      {
        id: 'apt-1',
        patientId: 'AUR-408',
        patientLabel: 'Margaret Vance (AUR-408)',
        clinician: 'Dr. Priya Kapoor, MD',
        specialty: 'Geriatric Cardiology Review',
        date: '2026-12-03',
        time: '10:30 AM',
        location: 'Pavilion Geriatric Clinic · Suite 4B',
        visitType: 'In-Clinic',
        status: 'Confirmed',
        notes: 'Quarterly blood pressure trend review and winter supplement check.',
      },
      {
        id: 'apt-2',
        patientId: 'AUR-408',
        patientLabel: 'Margaret Vance (AUR-408)',
        clinician: 'Hannah Lindqvist, RN',
        specialty: 'Gentle Mobility Check-In',
        date: '2026-12-11',
        time: '2:00 PM',
        location: 'Digital Companion Private Video',
        visitType: 'Video Visit',
        status: 'Scheduled',
        notes: 'Brief 15-minute posture and evening walking pace consultation.',
      },
      {
        id: 'apt-3',
        patientId: 'AUR-409',
        patientLabel: 'De-identified Patient (AUR-409)',
        clinician: 'Dr. Priya Kapoor, MD',
        specialty: 'Post-Ortho Follow-Up',
        date: '2026-12-04',
        time: '1:15 PM',
        location: 'Pavilion Geriatric Clinic · Suite 2A',
        visitType: 'In-Clinic',
        status: 'Confirmed',
        notes: 'Assess knee range-of-motion and gait stability.',
      },
    ],
    auditLog: [
      {
        id: 'log-1',
        timestamp: 'Today, 8:42 AM',
        actor: 'Senior (AUR-408)',
        role: 'senior',
        category: 'medication',
        patientId: 'AUR-408',
        summary: 'Logged Morning Supplements as Taken (8:34 AM).',
      },
      {
        id: 'log-2',
        timestamp: 'Today, 8:10 AM',
        actor: 'Dr. Priya Kapoor',
        role: 'clinic',
        category: 'vitals',
        patientId: 'AUR-408',
        summary: 'Verified baseline vitals: 68 bpm, BP 118/78, Sleep 7h 40m.',
      },
      {
        id: 'log-3',
        timestamp: 'Yesterday, 6:15 PM',
        actor: 'Senior (AUR-408)',
        role: 'senior',
        category: 'consent',
        patientId: 'AUR-408',
        summary: 'Confirmed sovereign consent active for Circle of Care (JV, EV, Dr. K).',
      },
    ],
    sosActive: false,
    lastSosTriggeredAt: null,
  };
}

export type AureliaAction =
  | { type: 'SIGN_IN'; role: UserRole; name: string; phone: string }
  | { type: 'SIGN_OUT' }
  | { type: 'INCREMENT_HEART'; actor?: string }
  | { type: 'TOGGLE_MEDICATION'; id: string; actor?: string }
  | { type: 'ADD_HYDRATION'; delta: number }
  | { type: 'ADD_STEPS'; delta: number }
  | { type: 'SET_WELLNESS_STATUS'; status: SeniorWellnessStatus }
  | { type: 'TOGGLE_PERMISSION'; key: keyof PrivacyPermissions }
  | {
      type: 'UPDATE_PATIENT_VITALS';
      patientId: string;
      heartRate: number;
      systolic: number;
      diastolic: number;
      sleepHours: number;
      sleepMinutes: number;
      status: SeniorWellnessStatus;
      clinicianNotes: string;
    }
  | {
      type: 'ADD_APPOINTMENT';
      appointment: Omit<Appointment, 'id'>;
      actor: string;
      role: UserRole;
    }
  | { type: 'UPDATE_APPOINTMENT_STATUS'; id: string; status: Appointment['status'] }
  | { type: 'TRIGGER_SOS' }
  | { type: 'CANCEL_SOS' }
  | { type: 'RESET_DEMO' };

function prependAudit(state: AureliaState, entry: Omit<AuditEntry, 'id' | 'timestamp'>): AuditEntry[] {
  const newEntry: AuditEntry = {
    ...entry,
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: `Today, ${formatCurrentTime()}`,
  };
  return [newEntry, ...state.auditLog].slice(0, 40);
}

export function aureliaReducer(state: AureliaState, action: AureliaAction): AureliaState {
  switch (action.type) {
    case 'SIGN_IN':
      return {
        ...state,
        session: {
          role: action.role,
          name: action.name,
          phone: action.phone,
          authenticatedAt: `Today, ${formatCurrentTime()}`,
        },
      };

    case 'SIGN_OUT':
      return {
        ...state,
        session: null,
      };

    case 'INCREMENT_HEART':
      return {
        ...state,
        heartReactions: state.heartReactions + 1,
      };

    case 'TOGGLE_MEDICATION': {
      const target = state.medications.find((m) => m.id === action.id);
      if (!target) return state;
      const nowStr = formatCurrentTime();
      const nextTaken = !target.taken;
      const nextMeds = state.medications.map((m) =>
        m.id === action.id ? { ...m, taken: nextTaken, takenAt: nextTaken ? nowStr : undefined } : m
      );
      const adherence = calculateAdherence(nextMeds);
      const nextPatients = state.patients.map((p) =>
        p.id === state.primaryPatientId ? { ...p, adherencePct: adherence.percent } : p
      );

      return {
        ...state,
        medications: nextMeds,
        patients: nextPatients,
        auditLog: prependAudit(state, {
          actor: action.actor ?? 'Senior (AUR-408)',
          role: 'senior',
          category: 'medication',
          patientId: state.primaryPatientId,
          summary: `${target.title} marked as ${nextTaken ? 'Taken' : 'Scheduled'}.`,
        }),
      };
    }

    case 'ADD_HYDRATION': {
      const nextGlasses = Math.max(0, Math.min(16, state.hydrationGlasses + action.delta));
      return {
        ...state,
        hydrationGlasses: nextGlasses,
      };
    }

    case 'ADD_STEPS': {
      const nextSteps = Math.max(0, Math.min(20000, state.dailySteps + action.delta));
      return {
        ...state,
        dailySteps: nextSteps,
      };
    }

    case 'SET_WELLNESS_STATUS': {
      const nextPatients = state.patients.map((p) =>
        p.id === state.primaryPatientId
          ? { ...p, status: action.status, lastCheckIn: formatCurrentTime() }
          : p
      );
      return {
        ...state,
        wellnessStatus: action.status,
        patients: nextPatients,
        auditLog: prependAudit(state, {
          actor: 'Senior (AUR-408)',
          role: 'senior',
          category: 'vitals',
          patientId: state.primaryPatientId,
          summary: `Updated daily wellness status to "${action.status}".`,
        }),
      };
    }

    case 'TOGGLE_PERMISSION': {
      const nextVal = !state.permissions[action.key];
      const labelMap: Record<keyof PrivacyPermissions, string> = {
        shareVitals: 'Vitals & Rest Metrics',
        shareMedications: 'Medication & Routine Adherence',
        shareAppointments: 'Upcoming Clinic Appointments',
      };
      return {
        ...state,
        permissions: {
          ...state.permissions,
          [action.key]: nextVal,
        },
        auditLog: prependAudit(state, {
          actor: 'Senior (AUR-408)',
          role: 'senior',
          category: 'consent',
          patientId: state.primaryPatientId,
          summary: `${nextVal ? 'Granted' : 'Paused'} Family access to ${labelMap[action.key]}.`,
        }),
      };
    }

    case 'UPDATE_PATIENT_VITALS': {
      const nowLabel = `Today, ${formatCurrentTime()}`;
      const hrLabel = classifyHeartRate(action.heartRate);
      const nextPatients = state.patients.map((p) => {
        if (p.id !== action.patientId) return p;
        return {
          ...p,
          status: action.status,
          lastCheckIn: formatCurrentTime(),
          clinicianNotes: action.clinicianNotes,
          vitals: {
            ...p.vitals,
            heartRate: action.heartRate,
            heartRateLabel: hrLabel,
            systolic: action.systolic,
            diastolic: action.diastolic,
            sleepHours: action.sleepHours,
            sleepMinutes: action.sleepMinutes,
            updatedAt: nowLabel,
          },
        };
      });

      const isPrimary = action.patientId === state.primaryPatientId;
      const nextTrends = isPrimary
        ? state.weeklyTrends.map((pt, idx) =>
            idx === state.weeklyTrends.length - 1
              ? {
                  ...pt,
                  heartRate: action.heartRate,
                  systolic: action.systolic,
                  diastolic: action.diastolic,
                  sleepHours: Number((action.sleepHours + action.sleepMinutes / 60).toFixed(1)),
                }
              : pt
          )
        : state.weeklyTrends;

      return {
        ...state,
        wellnessStatus: isPrimary ? action.status : state.wellnessStatus,
        patients: nextPatients,
        weeklyTrends: nextTrends,
        auditLog: prependAudit(state, {
          actor: 'Dr. Priya Kapoor, MD',
          role: 'clinic',
          category: 'vitals',
          patientId: action.patientId,
          summary: `Updated vitals (${action.heartRate} bpm, BP ${action.systolic}/${action.diastolic}, Sleep ${formatSleep(action.sleepHours, action.sleepMinutes)}) and status "${action.status}".`,
        }),
      };
    }

    case 'ADD_APPOINTMENT': {
      const created: Appointment = {
        ...action.appointment,
        id: `apt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      };
      return {
        ...state,
        appointments: [created, ...state.appointments],
        auditLog: prependAudit(state, {
          actor: action.actor,
          role: action.role,
          category: 'appointment',
          patientId: created.patientId,
          summary: `Scheduled ${created.specialty} (${created.visitType}) for ${created.date} at ${created.time}.`,
        }),
      };
    }

    case 'UPDATE_APPOINTMENT_STATUS': {
      const target = state.appointments.find((a) => a.id === action.id);
      if (!target) return state;
      return {
        ...state,
        appointments: state.appointments.map((a) =>
          a.id === action.id ? { ...a, status: action.status } : a
        ),
        auditLog: prependAudit(state, {
          actor: 'Dr. Priya Kapoor, MD',
          role: 'clinic',
          category: 'appointment',
          patientId: target.patientId,
          summary: `Marked ${target.specialty} on ${target.date} as ${action.status}.`,
        }),
      };
    }

    case 'TRIGGER_SOS': {
      const timeStr = `Today, ${formatCurrentTime()}`;
      return {
        ...state,
        sosActive: true,
        lastSosTriggeredAt: timeStr,
        auditLog: prependAudit(state, {
          actor: 'Senior (AUR-408)',
          role: 'senior',
          category: 'sos',
          patientId: state.primaryPatientId,
          summary: 'Simulated Emergency SOS alert sent to Circle of Care (JV, EV, Dr. K).',
        }),
      };
    }

    case 'CANCEL_SOS':
      return {
        ...state,
        sosActive: false,
        auditLog: prependAudit(state, {
          actor: 'Senior (AUR-408)',
          role: 'senior',
          category: 'sos',
          patientId: state.primaryPatientId,
          summary: 'Emergency SOS simulation cleared — marked safe.',
        }),
      };

    case 'RESET_DEMO':
      return createInitialState();

    default:
      return state;
  }
}

export function loadPersistedState(): AureliaState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AureliaState>;
    const fallback = createInitialState();
    return {
      ...fallback,
      ...parsed,
      permissions: { ...fallback.permissions, ...(parsed.permissions ?? {}) },
      medications: Array.isArray(parsed.medications) && parsed.medications.length > 0 ? parsed.medications : fallback.medications,
      patients: Array.isArray(parsed.patients) && parsed.patients.length > 0 ? parsed.patients : fallback.patients,
      appointments: Array.isArray(parsed.appointments) ? parsed.appointments : fallback.appointments,
      weeklyTrends: Array.isArray(parsed.weeklyTrends) && parsed.weeklyTrends.length > 0 ? parsed.weeklyTrends : fallback.weeklyTrends,
      auditLog: Array.isArray(parsed.auditLog) ? parsed.auditLog : fallback.auditLog,
    };
  } catch {
    return createInitialState();
  }
}

export function savePersistedState(state: AureliaState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

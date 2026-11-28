import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aureliaReducer,
  calculateAdherence,
  createInitialState,
  DEMO_OTP,
  getFamilyVisibleData,
  getPrimaryPatient,
  validateDemoOtp,
  validateMobileNumber,
} from './careStore';

test('validates mobile number and demo OTP strictly', () => {
  assert.equal(validateMobileNumber('12345').valid, false);
  assert.equal(validateMobileNumber('+1 (415) 555-0192').valid, true);
  assert.equal(validateDemoOtp('').valid, false);
  assert.equal(validateDemoOtp('000000').valid, false);
  assert.equal(validateDemoOtp(DEMO_OTP).valid, true);
});

test('toggling medications recalculates adherence and triggers completion state', () => {
  let state = createInitialState();
  assert.equal(calculateAdherence(state.medications).allDone, false);

  for (const med of state.medications) {
    if (!med.taken) {
      state = aureliaReducer(state, { type: 'TOGGLE_MEDICATION', id: med.id });
    }
  }

  const adherence = calculateAdherence(state.medications);
  assert.equal(adherence.allDone, true);
  assert.equal(adherence.percent, 100);
  assert.equal(getPrimaryPatient(state).adherencePct, 100);
});

test('sovereign privacy dock immediately hides paused data from Family view and logs audit entry', () => {
  let state = createInitialState();
  const initialLogs = state.auditLog.length;

  state = aureliaReducer(state, { type: 'TOGGLE_PERMISSION', key: 'shareVitals' });
  const familyView = getFamilyVisibleData(state);

  assert.equal(familyView.vitals, null);
  assert.equal(familyView.weeklyTrends, null);
  assert.notEqual(familyView.medications, null);
  assert.equal(state.auditLog.length, initialLogs + 1);
  assert.equal(state.auditLog[0].category, 'consent');
});

test('clinic vitals update syncs live into AUR-408, weekly trend, and audit log', () => {
  let state = createInitialState();
  state = aureliaReducer(state, {
    type: 'UPDATE_PATIENT_VITALS',
    patientId: 'AUR-408',
    heartRate: 72,
    systolic: 120,
    diastolic: 76,
    sleepHours: 8,
    sleepMinutes: 15,
    status: 'Quiet Afternoon',
    clinicianNotes: 'Evening vitals balanced.',
  });

  const primary = getPrimaryPatient(state);
  assert.equal(primary.vitals.heartRate, 72);
  assert.equal(primary.vitals.systolic, 120);
  assert.equal(primary.vitals.diastolic, 76);
  assert.equal(state.wellnessStatus, 'Quiet Afternoon');
  assert.equal(state.weeklyTrends[state.weeklyTrends.length - 1].heartRate, 72);
  assert.equal(state.auditLog[0].category, 'vitals');
});

test('hydration, steps, and appointment booking update state predictably', () => {
  let state = createInitialState();
  const startGlasses = state.hydrationGlasses;
  const startSteps = state.dailySteps;
  const startApts = state.appointments.length;

  state = aureliaReducer(state, { type: 'ADD_HYDRATION', delta: 1 });
  state = aureliaReducer(state, { type: 'ADD_STEPS', delta: 500 });
  state = aureliaReducer(state, {
    type: 'ADD_APPOINTMENT',
    actor: 'Julian Vance (Family)',
    role: 'family',
    appointment: {
      patientId: 'AUR-408',
      patientLabel: 'Margaret Vance (AUR-408)',
      clinician: 'Dr. Priya Kapoor, MD',
      specialty: 'Medication Review',
      date: '2026-12-18',
      time: '11:00 AM',
      location: 'Aurelia Pavilion Clinic',
      visitType: 'In-Clinic',
      status: 'Requested',
      notes: 'Winter check-in.',
    },
  });

  assert.equal(state.hydrationGlasses, startGlasses + 1);
  assert.equal(state.dailySteps, startSteps + 500);
  assert.equal(state.appointments.length, startApts + 1);
  assert.equal(state.appointments[0].specialty, 'Medication Review');
});

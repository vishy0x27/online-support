import { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  Plus,
  Search,
  Stethoscope,
} from 'lucide-react';
import { formatSleep } from '../lib/careStore';
import type {
  Appointment,
  AuditEntry,
  AureliaState,
  PortalView,
  SeniorWellnessStatus,
} from '../types/aurelia';

interface ClinicDashboardProps {
  state: AureliaState;
  onUpdateVitals: (payload: {
    patientId: string;
    heartRate: number;
    systolic: number;
    diastolic: number;
    sleepHours: number;
    sleepMinutes: number;
    status: SeniorWellnessStatus;
    clinicianNotes: string;
  }) => void;
  onAddAppointment: (appointment: Omit<Appointment, 'id'>) => void;
  onUpdateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  onSelectPortal: (portal: PortalView) => void;
}

type ClinicTab = 'roster' | 'scheduler' | 'audit';

export function ClinicDashboard({
  state,
  onUpdateVitals,
  onAddAppointment,
  onUpdateAppointmentStatus,
  onSelectPortal,
}: ClinicDashboardProps) {
  const [activeTab, setActiveTab] = useState<ClinicTab>('roster');
  const [selectedId, setSelectedId] = useState<string>(state.patients[0]?.id ?? 'AUR-408');
  const [searchQuery, setSearchQuery] = useState('');
  const [auditFilter, setAuditFilter] = useState<'all' | AuditEntry['category']>('all');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const selectedPatient =
    state.patients.find((p) => p.id === selectedId) ?? state.patients[0];

  // Vitals Editor form synced to selected patient
  const [heartRate, setHeartRate] = useState(String(selectedPatient.vitals.heartRate));
  const [systolic, setSystolic] = useState(String(selectedPatient.vitals.systolic));
  const [diastolic, setDiastolic] = useState(String(selectedPatient.vitals.diastolic));
  const [sleepHours, setSleepHours] = useState(String(selectedPatient.vitals.sleepHours));
  const [sleepMinutes, setSleepMinutes] = useState(String(selectedPatient.vitals.sleepMinutes));
  const [status, setStatus] = useState<SeniorWellnessStatus>(selectedPatient.status);
  const [notes, setNotes] = useState(selectedPatient.clinicianNotes);
  const [vitalsError, setVitalsError] = useState<string | null>(null);

  // Clinic Appointment creation form
  const [aptPatientId, setAptPatientId] = useState('AUR-408');
  const [aptSpecialty, setAptSpecialty] = useState('Cardiology Follow-Up');
  const [aptDate, setAptDate] = useState('2026-12-19');
  const [aptTime, setAptTime] = useState('10:00 AM');
  const [aptType, setAptType] = useState<Appointment['visitType']>('In-Clinic');
  const [aptNotes, setAptNotes] = useState('');
  const [aptError, setAptError] = useState<string | null>(null);

  useEffect(() => {
    setHeartRate(String(selectedPatient.vitals.heartRate));
    setSystolic(String(selectedPatient.vitals.systolic));
    setDiastolic(String(selectedPatient.vitals.diastolic));
    setSleepHours(String(selectedPatient.vitals.sleepHours));
    setSleepMinutes(String(selectedPatient.vitals.sleepMinutes));
    setStatus(selectedPatient.status);
    setNotes(selectedPatient.clinicianNotes);
    setVitalsError(null);
  }, [selectedPatient]);

  const filteredPatients = state.patients.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return p.id.toLowerCase().includes(q) || p.careTier.toLowerCase().includes(q);
  });

  const filteredAudit = state.auditLog.filter((entry) =>
    auditFilter === 'all' ? true : entry.category === auditFilter
  );

  const handleSaveVitals = (e: React.FormEvent) => {
    e.preventDefault();
    const hr = Number(heartRate);
    const sys = Number(systolic);
    const dia = Number(diastolic);
    const sh = Number(sleepHours);
    const sm = Number(sleepMinutes);

    if (
      !Number.isFinite(hr) ||
      hr < 35 ||
      hr > 180 ||
      !Number.isFinite(sys) ||
      sys < 70 ||
      sys > 220 ||
      !Number.isFinite(dia) ||
      dia < 40 ||
      dia > 140 ||
      !Number.isFinite(sh) ||
      sh < 0 ||
      sh > 16 ||
      !Number.isFinite(sm) ||
      sm < 0 ||
      sm > 59
    ) {
      setVitalsError('Enter realistic physiological ranges (HR 35–180, BP 70–220 / 40–140, Sleep 0–16h 0–59m).');
      return;
    }

    setVitalsError(null);
    onUpdateVitals({
      patientId: selectedPatient.id,
      heartRate: Math.round(hr),
      systolic: Math.round(sys),
      diastolic: Math.round(dia),
      sleepHours: Math.round(sh),
      sleepMinutes: Math.round(sm),
      status,
      clinicianNotes: notes.trim() || selectedPatient.clinicianNotes,
    });
    setSaveMessage(
      selectedPatient.id === state.primaryPatientId
        ? `Updated ${selectedPatient.id} — synced live to Hero, Senior, and Family portals.`
        : `Updated de-identified record ${selectedPatient.id}.`
    );
    window.setTimeout(() => setSaveMessage(null), 5000);
  };

  const handleCreateClinicAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aptSpecialty.trim() || !aptDate.trim()) {
      setAptError('Enter a visit title and date.');
      return;
    }
    setAptError(null);
    onAddAppointment({
      patientId: aptPatientId,
      patientLabel:
        aptPatientId === state.primaryPatientId
          ? `${state.seniorName} (${aptPatientId})`
          : `De-identified Patient (${aptPatientId})`,
      clinician: 'Dr. Priya Kapoor, MD',
      specialty: aptSpecialty.trim(),
      date: aptDate,
      time: aptTime,
      location:
        aptType === 'Video Visit'
          ? 'Digital Companion Private Video'
          : aptType === 'Home Nurse'
            ? 'Home Residence Visit'
            : 'Pavilion Geriatric Clinic · Suite 4B',
      visitType: aptType,
      status: 'Confirmed',
      notes: aptNotes.trim() || 'Scheduled directly by Clinic Provider.',
    });
    setAptNotes('');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF7F2] pb-20 pt-8 sm:pt-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Clinic Top Header */}
        <div className="flex flex-col justify-between gap-5 border-b border-[#D5C4AE]/70 pb-7 lg:flex-row lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-medium text-[#6B4A2E]">
              <Stethoscope className="h-4 w-4" />
              <span>Geriatric Clinic Console · Dr. Priya Kapoor, MD · Fictional Prototype Data</span>
            </p>
            <h1 className="mt-1.5 font-serif text-3xl font-medium text-[#1A120E] sm:text-4xl">
              De-Identified Patient Oversight
            </h1>
          </div>

          {/* Clinic Tab Switcher */}
          <div
            role="tablist"
            aria-label="Clinic console sections"
            className="inline-flex items-center gap-1 self-start rounded-xl border border-[#D5C4AE]/70 bg-white p-1"
          >
            {(
              [
                { id: 'roster', label: 'Patient Roster', icon: Stethoscope },
                { id: 'scheduler', label: 'Appointment Scheduler', icon: Calendar },
                { id: 'audit', label: `Audit Log (${state.auditLog.length})`, icon: ClipboardList },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#3A2418] text-[#FAF7F2]'
                      : 'text-[#4A4A46] hover:text-[#1A120E]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ============================================================= */}
        {/* TAB 1: DE-IDENTIFIED ROSTER + LIVE VITALS SYNC EDITOR         */}
        {/* ============================================================= */}
        {activeTab === 'roster' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Roster List (5 cols) */}
            <section className="rounded-3xl border border-[#D5C4AE]/70 bg-white p-6 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-2xl font-medium text-[#1A120E]">
                  De-Identified Roster
                </h2>
                <span className="font-mono text-xs text-[#6B4A2E]">
                  {filteredPatients.length} Records
                </span>
              </div>

              <div className="relative mt-4">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A88462]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by ID (AUR-408) or program..."
                  aria-label="Filter de-identified patient roster"
                  className="h-10 w-full rounded-xl border border-[#D5C4AE] bg-[#FAF7F2] pl-10 pr-3 text-sm text-[#1A120E] placeholder:text-[#4A4A46]/60 focus:border-[#6B4A2E] focus:outline-none"
                />
              </div>

              <div className="mt-4 space-y-2.5">
                {filteredPatients.length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#4A4A46]">
                    No patient records match &ldquo;{searchQuery}&rdquo;.
                  </p>
                ) : (
                  filteredPatients.map((patient) => {
                    const isSelected = patient.id === selectedPatient.id;
                    return (
                      <button
                        key={patient.id}
                        type="button"
                        onClick={() => setSelectedId(patient.id)}
                        className={`flex w-full flex-col rounded-2xl border p-4 text-left transition-colors ${
                          isSelected
                            ? 'border-[#6B4A2E] bg-[#3A2418] text-[#FAF7F2]'
                            : 'border-[#D5C4AE]/70 bg-[#FAF7F2] text-[#1A120E] hover:border-[#A88462]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-semibold">
                            {patient.id}
                            {patient.isPrimaryDemo && (
                              <span
                                className={`ml-2 text-[11px] font-sans font-normal ${
                                  isSelected ? 'text-[#E0B589]' : 'text-[#6B4A2E]'
                                }`}
                              >
                                · Live Demo Sync
                              </span>
                            )}
                          </span>
                          <span
                            className={`font-mono text-xs tabular-nums ${
                              isSelected ? 'text-[#E0B589]' : 'text-[#6B4A2E]'
                            }`}
                          >
                            {patient.vitals.heartRate} bpm
                          </span>
                        </div>
                        <p
                          className={`mt-1 text-xs ${
                            isSelected ? 'text-[#D5C4AE]' : 'text-[#4A4A46]'
                          }`}
                        >
                          Age {patient.ageBand} · {patient.careTier}
                        </p>
                        <div
                          className={`mt-2.5 flex items-center justify-between border-t pt-2 font-mono text-[11px] tabular-nums ${
                            isSelected
                              ? 'border-white/15 text-[#D5C4AE]'
                              : 'border-[#D5C4AE]/50 text-[#4A4A46]'
                          }`}
                        >
                          <span>
                            BP {patient.vitals.systolic}/{patient.vitals.diastolic}
                          </span>
                          <span>
                            Sleep {formatSleep(patient.vitals.sleepHours, patient.vitals.sleepMinutes)}
                          </span>
                          <span>Adherence {patient.adherencePct}%</span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </section>

            {/* Live Vitals & Status Editor (7 cols) */}
            <section className="rounded-3xl border border-[#D5C4AE]/70 bg-white p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D5C4AE]/50 pb-5">
                <div>
                  <p className="font-mono text-xs font-medium text-[#6B4A2E]">
                    Selected Record: {selectedPatient.id} · Age {selectedPatient.ageBand}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-medium text-[#1A120E]">
                    Update Verified Vitals &amp; Clinical Status
                  </h2>
                  <p className="mt-1 text-xs text-[#4A4A46]">
                    {selectedPatient.isPrimaryDemo
                      ? 'Changes saved to AUR-408 propagate immediately to Margaret’s Senior Dashboard, Family Portal, and the Hero 3D Glass Slate.'
                      : 'Updates persist locally and append a timestamped entry to the Audit Log.'}
                  </p>
                </div>

                {selectedPatient.isPrimaryDemo && (
                  <button
                    type="button"
                    onClick={() => onSelectPortal('family')}
                    className="rounded-full border border-[#3A2418]/25 px-4 py-2 text-xs font-semibold text-[#3A2418] hover:border-[#6B4A2E] whitespace-nowrap"
                  >
                    Verify on Family Portal
                  </button>
                )}
              </div>

              {saveMessage && (
                <div
                  role="status"
                  className="mt-5 flex items-center gap-2.5 rounded-2xl border border-[#A88462]/50 bg-[#FAF7F2] px-4 py-3 text-xs font-medium text-[#3A2418]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6B4A2E]" />
                  <span>{saveMessage}</span>
                </div>
              )}

              <form onSubmit={handleSaveVitals} className="mt-6 space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="clinic-hr"
                      className="block text-xs font-medium text-[#4A4A46]"
                    >
                      Heart Rate (bpm)
                    </label>
                    <input
                      id="clinic-hr"
                      type="number"
                      value={heartRate}
                      onChange={(e) => setHeartRate(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#D5C4AE] bg-[#FAF7F2] px-3.5 font-mono text-sm text-[#1A120E] focus:border-[#6B4A2E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="clinic-sys"
                      className="block text-xs font-medium text-[#4A4A46]"
                    >
                      Systolic BP (mmHg)
                    </label>
                    <input
                      id="clinic-sys"
                      type="number"
                      value={systolic}
                      onChange={(e) => setSystolic(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#D5C4AE] bg-[#FAF7F2] px-3.5 font-mono text-sm text-[#1A120E] focus:border-[#6B4A2E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="clinic-dia"
                      className="block text-xs font-medium text-[#4A4A46]"
                    >
                      Diastolic BP (mmHg)
                    </label>
                    <input
                      id="clinic-dia"
                      type="number"
                      value={diastolic}
                      onChange={(e) => setDiastolic(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#D5C4AE] bg-[#FAF7F2] px-3.5 font-mono text-sm text-[#1A120E] focus:border-[#6B4A2E] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="clinic-sleep-h"
                      className="block text-xs font-medium text-[#4A4A46]"
                    >
                      Sleep Hours
                    </label>
                    <input
                      id="clinic-sleep-h"
                      type="number"
                      value={sleepHours}
                      onChange={(e) => setSleepHours(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#D5C4AE] bg-[#FAF7F2] px-3.5 font-mono text-sm text-[#1A120E] focus:border-[#6B4A2E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="clinic-sleep-m"
                      className="block text-xs font-medium text-[#4A4A46]"
                    >
                      Sleep Minutes
                    </label>
                    <input
                      id="clinic-sleep-m"
                      type="number"
                      value={sleepMinutes}
                      onChange={(e) => setSleepMinutes(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#D5C4AE] bg-[#FAF7F2] px-3.5 font-mono text-sm text-[#1A120E] focus:border-[#6B4A2E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="clinic-status"
                      className="block text-xs font-medium text-[#4A4A46]"
                    >
                      Wellness Status
                    </label>
                    <select
                      id="clinic-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as SeniorWellnessStatus)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#D5C4AE] bg-[#FAF7F2] px-3 text-sm text-[#1A120E] focus:border-[#6B4A2E] focus:outline-none"
                    >
                      <option value="Rested & Active">Rested &amp; Active</option>
                      <option value="Quiet Afternoon">Quiet Afternoon</option>
                      <option value="Would Love a Call">Would Love a Call</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="clinic-notes"
                    className="block text-xs font-medium text-[#4A4A46]"
                  >
                    De-Identified Clinical Summary Note
                  </label>
                  <textarea
                    id="clinic-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#D5C4AE] bg-[#FAF7F2] p-3.5 text-sm text-[#1A120E] focus:border-[#6B4A2E] focus:outline-none"
                  />
                </div>

                {vitalsError && (
                  <p role="alert" className="text-xs font-medium text-[#8B261D]">
                    {vitalsError}
                  </p>
                )}

                <div className="flex items-center justify-between pt-2">
                  <span className="font-mono text-xs text-[#4A4A46]">
                    Last verified: {selectedPatient.vitals.updatedAt}
                  </span>
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#3A2418] px-6 text-xs font-semibold text-[#FAF7F2] hover:bg-[#6B4A2E] transition-colors whitespace-nowrap"
                  >
                    Save &amp; Sync Live
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}

        {/* ============================================================= */}
        {/* TAB 2: APPOINTMENT SCHEDULER                                  */}
        {/* ============================================================= */}
        {activeTab === 'scheduler' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Schedule New Visit Form */}
            <section className="rounded-3xl border border-[#D5C4AE]/70 bg-white p-6 sm:p-7 lg:col-span-5">
              <h2 className="font-serif text-2xl font-medium text-[#1A120E]">
                Schedule Clinic Visit
              </h2>
              <p className="mt-1 text-xs text-[#4A4A46]">
                Visits scheduled for AUR-408 appear immediately on Senior and Family portals.
              </p>

              <form onSubmit={handleCreateClinicAppointment} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="sched-patient" className="block text-xs font-medium text-[#4A4A46]">
                    Patient Identifier
                  </label>
                  <select
                    id="sched-patient"
                    value={aptPatientId}
                    onChange={(e) => setAptPatientId(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#D5C4AE] bg-[#FAF7F2] px-3 font-mono text-sm text-[#1A120E]"
                  >
                    {state.patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.id} · {p.careTier}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="sched-title" className="block text-xs font-medium text-[#4A4A46]">
                    Clinical Visit Title
                  </label>
                  <input
                    id="sched-title"
                    type="text"
                    value={aptSpecialty}
                    onChange={(e) => setAptSpecialty(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#D5C4AE] bg-[#FAF7F2] px-3.5 text-sm text-[#1A120E]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="sched-date" className="block text-xs font-medium text-[#4A4A46]">
                      Date
                    </label>
                    <input
                      id="sched-date"
                      type="date"
                      value={aptDate}
                      onChange={(e) => setAptDate(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#D5C4AE] bg-[#FAF7F2] px-3 text-sm text-[#1A120E]"
                    />
                  </div>
                  <div>
                    <label htmlFor="sched-time" className="block text-xs font-medium text-[#4A4A46]">
                      Time
                    </label>
                    <select
                      id="sched-time"
                      value={aptTime}
                      onChange={(e) => setAptTime(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#D5C4AE] bg-[#FAF7F2] px-3 text-sm text-[#1A120E]"
                    >
                      <option value="9:00 AM">9:00 AM</option>
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="1:30 PM">1:30 PM</option>
                      <option value="3:30 PM">3:30 PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="sched-format" className="block text-xs font-medium text-[#4A4A46]">
                    Format
                  </label>
                  <select
                    id="sched-format"
                    value={aptType}
                    onChange={(e) => setAptType(e.target.value as Appointment['visitType'])}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#D5C4AE] bg-[#FAF7F2] px-3 text-sm text-[#1A120E]"
                  >
                    <option value="In-Clinic">In-Clinic</option>
                    <option value="Video Visit">Video Visit</option>
                    <option value="Home Nurse">Home Nurse</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="sched-notes" className="block text-xs font-medium text-[#4A4A46]">
                    Preparation Notes
                  </label>
                  <input
                    id="sched-notes"
                    type="text"
                    value={aptNotes}
                    onChange={(e) => setAptNotes(e.target.value)}
                    placeholder="Optional preparation guidance..."
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#D5C4AE] bg-[#FAF7F2] px-3.5 text-sm text-[#1A120E]"
                  />
                </div>

                {aptError && (
                  <p role="alert" className="text-xs font-medium text-[#8B261D]">
                    {aptError}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#3A2418] text-xs font-semibold text-[#FAF7F2] hover:bg-[#6B4A2E] transition-colors"
                >
                  <Plus className="h-4 w-4 text-[#E0B589]" />
                  <span>Add Confirmed Appointment</span>
                </button>
              </form>
            </section>

            {/* Scheduled Visits Table */}
            <section className="rounded-3xl border border-[#D5C4AE]/70 bg-white p-6 sm:p-7 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-medium text-[#1A120E]">
                  Clinic Queue
                </h2>
                <span className="font-mono text-xs text-[#6B4A2E]">
                  {state.appointments.length} Total Visits
                </span>
              </div>

              <div className="mt-5 divide-y divide-[#D5C4AE]/50">
                {state.appointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#6B4A2E]">
                        <span className="font-mono font-semibold">{apt.patientId}</span>
                        <span aria-hidden="true">·</span>
                        <span>{apt.visitType}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{apt.status}</span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-[#1A120E]">{apt.specialty}</p>
                      <p className="mt-0.5 font-mono text-xs text-[#4A4A46] tabular-nums">
                        {apt.date} at {apt.time} · {apt.location}
                      </p>
                    </div>

                    {apt.status !== 'Confirmed' && (
                      <button
                        type="button"
                        onClick={() => onUpdateAppointmentStatus(apt.id, 'Confirmed')}
                        className="inline-flex h-9 shrink-0 items-center rounded-full border border-[#3A2418] px-4 text-xs font-semibold text-[#3A2418] hover:bg-[#3A2418] hover:text-[#FAF7F2] transition-colors whitespace-nowrap"
                      >
                        Approve &amp; Confirm
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ============================================================= */}
        {/* TAB 3: AUDIT LOG                                              */}
        {/* ============================================================= */}
        {activeTab === 'audit' && (
          <section className="mt-8 rounded-3xl border border-[#D5C4AE]/70 bg-white p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-[#D5C4AE]/50 pb-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-serif text-2xl font-medium text-[#1A120E]">
                  Sovereign Consent &amp; Clinical Audit Trail
                </h2>
                <p className="mt-1 text-xs text-[#4A4A46]">
                  Every privacy toggle, vitals sync, medication update, appointment booking, and SOS simulation is recorded locally.
                </p>
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#D5C4AE]/60 bg-[#FAF7F2] p-1">
                {(['all', 'consent', 'vitals', 'medication', 'appointment', 'sos'] as const).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setAuditFilter(cat)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                        auditFilter === cat
                          ? 'bg-[#3A2418] text-[#FAF7F2]'
                          : 'text-[#4A4A46] hover:text-[#1A120E]'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#D5C4AE]/60 text-xs text-[#6B4A2E]">
                    <th className="py-3 pr-4 font-medium">Timestamp</th>
                    <th className="py-3 pr-4 font-medium">Record ID</th>
                    <th className="py-3 pr-4 font-medium">Category</th>
                    <th className="py-3 pr-4 font-medium">Actor</th>
                    <th className="py-3 font-medium">Event Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D5C4AE]/40">
                  {filteredAudit.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-sm text-[#4A4A46]">
                        No audit entries in this category yet.
                      </td>
                    </tr>
                  ) : (
                    filteredAudit.map((entry) => (
                      <tr key={entry.id} className="hover:bg-[#FAF7F2]/70">
                        <td className="py-3.5 pr-4 font-mono text-xs text-[#4A4A46] whitespace-nowrap tabular-nums">
                          {entry.timestamp}
                        </td>
                        <td className="py-3.5 pr-4 font-mono text-xs font-medium text-[#1A120E] whitespace-nowrap">
                          {entry.patientId}
                        </td>
                        <td className="py-3.5 pr-4 font-mono text-xs capitalize text-[#6B4A2E] whitespace-nowrap">
                          {entry.category}
                        </td>
                        <td className="py-3.5 pr-4 text-xs font-medium text-[#1A120E] whitespace-nowrap">
                          {entry.actor}
                        </td>
                        <td className="py-3.5 text-xs text-[#4A4A46]">{entry.summary}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

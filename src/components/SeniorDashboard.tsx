import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  Droplets,
  Footprints,
  Heart,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { ASSETS } from '../lib/assets';
import { calculateAdherence, formatSleep, getPrimaryPatient } from '../lib/careStore';
import type {
  AureliaState,
  PortalView,
  PrivacyPermissions,
  SeniorWellnessStatus,
} from '../types/aurelia';

interface SeniorDashboardProps {
  state: AureliaState;
  onToggleMedication: (id: string) => void;
  onAddHydration: (delta: number) => void;
  onAddSteps: (delta: number) => void;
  onSetWellnessStatus: (status: SeniorWellnessStatus) => void;
  onTogglePermission: (key: keyof PrivacyPermissions) => void;
  onTriggerSos: () => void;
  onCancelSos: () => void;
  onSelectPortal: (portal: PortalView) => void;
}

const STATUS_OPTIONS: SeniorWellnessStatus[] = [
  'Rested & Active',
  'Quiet Afternoon',
  'Would Love a Call',
];

const PRIVACY_ITEMS: {
  key: keyof PrivacyPermissions;
  title: string;
  desc: string;
}[] = [
  {
    key: 'shareVitals',
    title: 'Vitals & Rest Metrics',
    desc: 'Heart rate, blood pressure, and sleep duration visible to Family Portal.',
  },
  {
    key: 'shareMedications',
    title: 'Medication & Routine Checklist',
    desc: 'Daily supplement and evening walk progress shared with Circle of Care.',
  },
  {
    key: 'shareAppointments',
    title: 'Upcoming Clinic Appointments',
    desc: 'Scheduled clinic visits and ability for Family to request bookings.',
  },
];

export function SeniorDashboard({
  state,
  onToggleMedication,
  onAddHydration,
  onAddSteps,
  onSetWellnessStatus,
  onTogglePermission,
  onTriggerSos,
  onCancelSos,
  onSelectPortal,
}: SeniorDashboardProps) {
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const primary = getPrimaryPatient(state);
  const adherence = calculateAdherence(state.medications);
  const nextAppointment = state.appointments.find((a) => a.patientId === state.primaryPatientId);
  const hydrationPct = Math.min(100, Math.round((state.hydrationGlasses / state.hydrationGoal) * 100));
  const stepsPct = Math.min(100, Math.round((state.dailySteps / state.stepsGoal) * 100));

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF7F2] pb-20 pt-8 sm:pt-12">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Top Context Row */}
        <div className="flex flex-col justify-between gap-5 border-b border-[#D5C4AE]/70 pb-7 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#A88462] bg-[#3A2418]">
              {!imgError ? (
                <img
                  src={ASSETS.margaretPortrait}
                  alt="Margaret Vance portrait"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-serif text-xl text-[#FAF7F2]">
                  MV
                </div>
              )}
            </div>
            <div>
              <p className="text-xs font-medium text-[#6B4A2E]">
                Senior Companion Portal · Fictional Prototype Data · Record {primary.id}
              </p>
              <h1 className="mt-1 font-serif text-3xl font-medium text-[#1A120E] sm:text-4xl">
                Good morning, Margaret.
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectPortal('family')}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-[#3A2418]/25 bg-white px-5 text-sm font-medium text-[#1A120E] hover:border-[#6B4A2E] transition-colors whitespace-nowrap"
            >
              <span>Preview Family View</span>
              <ArrowRight className="h-4 w-4 text-[#6B4A2E]" />
            </button>
            <button
              type="button"
              onClick={() => setSosModalOpen(true)}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#8B261D] px-6 text-sm font-semibold text-[#FAF7F2] shadow-sm hover:bg-[#701D16] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B261D] focus-visible:ring-offset-2"
            >
              <AlertTriangle className="h-4 w-4" />
              <span>Emergency SOS</span>
            </button>
          </div>
        </div>

        {/* Active SOS Banner if triggered */}
        {state.sosActive && (
          <div
            role="status"
            className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#8B261D]/40 bg-[#8B261D]/10 p-5 sm:flex-row sm:items-center"
          >
            <div>
              <p className="text-base font-semibold text-[#701D16]">
                Simulated Emergency Alert Sent ({state.lastSosTriggeredAt})
              </p>
              <p className="mt-1 text-sm text-[#4A4A46]">
                Your Circle of Care (Julian, Elena, and Dr. Kapoor) has been notified in this demo simulation.
              </p>
            </div>
            <button
              type="button"
              onClick={onCancelSos}
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-[#1A120E] px-5 text-sm font-semibold text-[#FAF7F2]"
            >
              I Am Safe · Clear Alert
            </button>
          </div>
        )}

        {/* Daily Feel / Check-in Selector + Warm Hearts */}
        <section className="mt-8 rounded-3xl border border-[#D5C4AE]/70 bg-white p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <p className="text-sm font-medium text-[#6B4A2E]">How are you feeling today?</p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {STATUS_OPTIONS.map((status) => {
                  const selected = state.wellnessStatus === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => onSetWellnessStatus(status)}
                      aria-pressed={selected}
                      className={`h-12 rounded-full px-5 text-base font-medium transition-all ${
                        selected
                          ? 'bg-[#3A2418] text-[#FAF7F2]'
                          : 'border border-[#D5C4AE] bg-[#FAF7F2] text-[#1A120E] hover:border-[#6B4A2E]'
                      }`}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 border-t border-[#D5C4AE]/50 pt-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
              <div>
                <p className="text-xs text-[#4A4A46]">Latest Vitals Sync</p>
                <p className="mt-1 font-mono text-lg font-medium text-[#1A120E] tabular-nums">
                  {primary.vitals.heartRate} bpm · BP {primary.vitals.systolic}/{primary.vitals.diastolic}
                </p>
                <p className="mt-0.5 text-xs text-[#6B4A2E]">
                  Sleep {formatSleep(primary.vitals.sleepHours, primary.vitals.sleepMinutes)} · {primary.vitals.updatedAt}
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm text-[#6B4A2E]">
                <Heart className="h-5 w-5 fill-[#E0B589] text-[#A88462]" />
                <span className="font-mono text-base font-semibold text-[#1A120E] tabular-nums">
                  {state.heartReactions}
                </span>
                <span className="text-xs text-[#4A4A46]">family hearts</span>
              </div>
            </div>
          </div>
        </section>

        {/* Main 2-Column Large Legibility Grid */}
        <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
          {/* Left 7 cols: Medication & Routine Checklist */}
          <section
            id="senior-routine"
            className="rounded-3xl border border-[#D5C4AE]/70 bg-white p-6 sm:p-8 lg:col-span-7"
          >
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-medium text-[#1A120E] sm:text-3xl">
                  Today&apos;s Routine &amp; Medications
                </h2>
                <p className="mt-1 text-base text-[#4A4A46]">
                  Tap any item once completed.
                </p>
              </div>
              <span className="font-mono text-lg font-medium text-[#6B4A2E] tabular-nums">
                {adherence.completed}/{adherence.total}
              </span>
            </div>

            {/* Warm Completion Celebration Banner */}
            {adherence.allDone && (
              <div
                role="status"
                data-testid="completion-celebration"
                className="mt-5 flex items-center gap-3.5 rounded-2xl border border-[#E0B589] bg-gradient-to-r from-[#3A2418] to-[#6B4A2E] p-5 text-[#FAF7F2]"
              >
                <Sparkles className="h-6 w-6 shrink-0 text-[#E0B589]" />
                <div>
                  <p className="font-serif text-xl font-medium">
                    Wonderful work today, Margaret!
                  </p>
                  <p className="mt-0.5 text-sm text-[#D5C4AE]">
                    All {adherence.total} daily medications and gentle routines are complete.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-6 space-y-3.5">
              {state.medications.map((med) => (
                <button
                  key={med.id}
                  type="button"
                  onClick={() => onToggleMedication(med.id)}
                  aria-pressed={med.taken}
                  className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B4A2E] ${
                    med.taken
                      ? 'border-[#A88462]/55 bg-[#FAF7F2]'
                      : 'border-[#D5C4AE] bg-white hover:border-[#6B4A2E]'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span
                      aria-hidden="true"
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                        med.taken
                          ? 'border-[#6B4A2E] bg-[#6B4A2E] text-[#FAF7F2]'
                          : 'border-[#A88462] bg-white text-transparent'
                      }`}
                    >
                      <Check className="h-5 w-5" />
                    </span>
                    <div>
                      <p
                        className={`text-lg font-semibold ${
                          med.taken ? 'text-[#4A4A46] line-through' : 'text-[#1A120E]'
                        }`}
                      >
                        {med.title}
                      </p>
                      <p className="mt-0.5 text-sm text-[#4A4A46]">
                        {med.time} · {med.dosage}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-medium text-[#6B4A2E] whitespace-nowrap">
                    {med.taken ? `Taken${med.takenAt ? ` · ${med.takenAt}` : ''}` : 'Scheduled'}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Right 5 cols: Hydration, Steps & Upcoming Visit */}
          <div className="flex flex-col gap-7 lg:col-span-5">
            {/* Daily Hydration & Step Counter */}
            <section className="rounded-3xl border border-[#D5C4AE]/70 bg-white p-6 sm:p-7">
              <h2 className="font-serif text-2xl font-medium text-[#1A120E]">
                Hydration &amp; Movement
              </h2>

              {/* Hydration */}
              <div className="mt-5 border-b border-[#D5C4AE]/50 pb-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Droplets className="h-5 w-5 text-[#6B4A2E]" />
                    <span className="text-base font-semibold text-[#1A120E]">Daily Water</span>
                  </div>
                  <span
                    data-testid="hydration-count"
                    className="font-mono text-lg font-semibold text-[#3A2418] tabular-nums"
                  >
                    {state.hydrationGlasses} / {state.hydrationGoal} glasses
                  </span>
                </div>
                <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#FAF7F2]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#A88462] to-[#6B4A2E] transition-all duration-300"
                    style={{ width: `${hydrationPct}%` }}
                  />
                </div>
                <div className="mt-4 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onAddHydration(1)}
                    className="h-12 flex-1 rounded-full bg-[#3A2418] px-4 text-sm font-semibold text-[#FAF7F2] hover:bg-[#6B4A2E] transition-colors"
                  >
                    +1 Glass
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddHydration(-1)}
                    aria-label="Remove one glass of water"
                    className="h-12 rounded-full border border-[#D5C4AE] px-4 text-sm font-medium text-[#4A4A46] hover:border-[#6B4A2E]"
                  >
                    −1
                  </button>
                </div>
              </div>

              {/* Steps */}
              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Footprints className="h-5 w-5 text-[#6B4A2E]" />
                    <span className="text-base font-semibold text-[#1A120E]">Gentle Steps</span>
                  </div>
                  <span
                    data-testid="steps-count"
                    className="font-mono text-lg font-semibold text-[#3A2418] tabular-nums"
                  >
                    {state.dailySteps.toLocaleString()} / {state.stepsGoal.toLocaleString()}
                  </span>
                </div>
                <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#FAF7F2]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#E0B589] to-[#6B4A2E] transition-all duration-300"
                    style={{ width: `${stepsPct}%` }}
                  />
                </div>
                <div className="mt-4 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onAddSteps(500)}
                    className="h-12 flex-1 rounded-full bg-[#6B4A2E] px-4 text-sm font-semibold text-[#FAF7F2] hover:bg-[#3A2418] transition-colors"
                  >
                    +500 Steps
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddSteps(-500)}
                    aria-label="Subtract 500 steps"
                    className="h-12 rounded-full border border-[#D5C4AE] px-4 text-sm font-medium text-[#4A4A46] hover:border-[#6B4A2E]"
                  >
                    −500
                  </button>
                </div>
              </div>
            </section>

            {/* Upcoming Clinic Visit Card */}
            <section className="rounded-3xl border border-[#D5C4AE]/70 bg-white p-6 sm:p-7">
              <div className="flex items-center gap-2 text-xs font-medium text-[#6B4A2E]">
                <Calendar className="h-4 w-4" />
                <span>Upcoming Clinic Visit</span>
              </div>
              {nextAppointment ? (
                <div className="mt-3">
                  <h3 className="font-serif text-2xl font-medium text-[#1A120E]">
                    {nextAppointment.specialty}
                  </h3>
                  <p className="mt-1.5 text-base text-[#3A2418]">
                    {nextAppointment.clinician}
                  </p>
                  <p className="mt-2 font-mono text-sm text-[#4A4A46] tabular-nums">
                    {nextAppointment.date} · {nextAppointment.time} · {nextAppointment.visitType}
                  </p>
                  <p className="mt-1 text-sm text-[#4A4A46]">{nextAppointment.location}</p>
                  <p className="mt-3 border-t border-[#D5C4AE]/50 pt-3 text-xs text-[#6B4A2E]">
                    Status: {nextAppointment.status}
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-base text-[#4A4A46]">
                  No upcoming visits scheduled yet.
                </p>
              )}
            </section>
          </div>
        </div>

        {/* Interactive Sovereign Privacy Dock */}
        <section
          id="privacy-dock"
          className="mt-8 rounded-[28px] border border-[#E0B589]/30 bg-[#1A120E] p-6 text-[#FAF7F2] sm:p-9"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#E0B589]">
                <ShieldCheck className="h-4 w-4" />
                <span>Interactive Privacy Dock</span>
              </p>
              <h2 className="mt-2 font-serif text-2xl font-medium sm:text-3xl">
                Control what your family can view.
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-[#D5C4AE]">
                Turning any switch off immediately pauses that section on Julian&apos;s Family Dashboard with a calm, respectful notice.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectPortal('family')}
              className="inline-flex h-11 items-center gap-2 self-start rounded-full border border-[#E0B589]/40 bg-[#E0B589]/12 px-5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#E0B589]/25 transition-colors whitespace-nowrap"
            >
              <span>Check Family Portal Enforcement</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#E0B589]" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {PRIVACY_ITEMS.map((item) => {
              const enabled = state.permissions[item.key];
              return (
                <div
                  key={item.key}
                  className="flex flex-col justify-between rounded-2xl border border-white/12 bg-white/[0.045] p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-semibold text-[#FAF7F2]">{item.title}</h3>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        aria-label={`Share ${item.title} with Family`}
                        onClick={() => onTogglePermission(item.key)}
                        className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border p-1 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B589] ${
                          enabled
                            ? 'justify-end border-[#E0B589] bg-[#8C623D]'
                            : 'justify-start border-white/25 bg-[#120C09]'
                        }`}
                      >
                        <span
                          className={`inline-block h-6 w-6 rounded-full shadow transition-colors duration-150 ${
                            enabled ? 'bg-[#FAF7F2]' : 'bg-[#A88462]/70'
                          }`}
                        />
                      </button>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#D5C4AE]/90">{item.desc}</p>
                  </div>

                  <p
                    className={`mt-4 border-t border-white/10 pt-3 font-mono text-xs font-medium ${
                      enabled ? 'text-[#E0B589]' : 'text-[#A88462]'
                    }`}
                  >
                    {enabled ? 'Allowed · Visible to Family' : 'Paused · Hidden from Family'}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Simulated Emergency SOS Modal */}
      {sosModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#120C09]/85 p-4 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sos-modal-title"
        >
          <div className="relative w-full max-w-md rounded-3xl border border-[#E0B589]/25 bg-[#1A120E] p-7 text-[#FAF7F2] shadow-2xl">
            <button
              type="button"
              onClick={() => setSosModalOpen(false)}
              aria-label="Close Emergency SOS dialog"
              className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-[#D5C4AE] hover:text-[#FAF7F2]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#8B261D]/25 text-amber-300">
              <PhoneCall className="h-6 w-6" />
            </div>

            <h2 id="sos-modal-title" className="mt-4 font-serif text-3xl font-medium">
              Emergency SOS Simulation
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#D5C4AE]">
              This prototype simulates alerting your Circle of Care—Julian Vance (JV), Elena Vance (EV), and Dr. Priya Kapoor (Dr. K)—and logs the alert in the Clinic Audit trail. No real 911 or phone call is placed.
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  onTriggerSos();
                  setSosModalOpen(false);
                }}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#8B261D] text-sm font-semibold text-[#FAF7F2] hover:bg-[#701D16] transition-colors"
              >
                <AlertTriangle className="h-4 w-4" />
                <span>Send Simulated Alert to Circle</span>
              </button>
              <button
                type="button"
                onClick={() => setSosModalOpen(false)}
                className="inline-flex h-12 w-full items-center justify-center rounded-full border border-white/20 text-sm font-medium text-[#D5C4AE] hover:bg-white/[0.06]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

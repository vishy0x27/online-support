import { useState } from 'react';
import {
  Activity,
  ArrowRight,
  CalendarPlus,
  Check,
  Clock,
  Heart,
  Lock,
  ShieldOff,
  X,
} from 'lucide-react';
import { ASSETS } from '../lib/assets';
import { formatSleep, getFamilyVisibleData, getPrimaryPatient } from '../lib/careStore';
import type { Appointment, AureliaState, PortalView } from '../types/aurelia';

interface FamilyDashboardProps {
  state: AureliaState;
  onIncrementHeart: () => void;
  onBookAppointment: (appointment: Omit<Appointment, 'id'>) => void;
  onSelectPortal: (portal: PortalView, sectionId?: string) => void;
}

type TrendMetric = 'heartRate' | 'systolic' | 'sleepHours';

function AccessPausedCard({
  sectionTitle,
  onOpenSeniorPrivacy,
}: {
  sectionTitle: string;
  onOpenSeniorPrivacy: () => void;
}) {
  return (
    <div
      data-testid={`paused-${sectionTitle.toLowerCase().replace(/\s+/g, '-')}`}
      className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-[#D5C4AE] bg-[#FAF7F2] p-6 sm:flex-row sm:items-center sm:p-7"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#3A2418]/10 text-[#6B4A2E]">
          <ShieldOff className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6B4A2E]">
            Access Paused by Senior
          </p>
          <h3 className="mt-1 font-serif text-xl font-medium text-[#1A120E]">
            Margaret has paused {sectionTitle} sharing.
          </h3>
          <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#4A4A46]">
            Under Digital Companion&apos;s sovereign consent design, family portals never override paused permissions. This section will return automatically if Margaret chooses to resume sharing.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenSeniorPrivacy}
        className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-[#3A2418]/30 bg-white px-4 text-xs font-semibold text-[#3A2418] hover:border-[#6B4A2E] transition-colors whitespace-nowrap"
      >
        <span>Open Senior Privacy Dock</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function FamilyDashboard({
  state,
  onIncrementHeart,
  onBookAppointment,
  onSelectPortal,
}: FamilyDashboardProps) {
  const [metric, setMetric] = useState<TrendMetric>('heartRate');
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(state.weeklyTrends.length - 1);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Booking modal form state
  const [specialty, setSpecialty] = useState('Geriatric Wellness Check');
  const [clinician, setClinician] = useState('Dr. Priya Kapoor, MD');
  const [date, setDate] = useState('2026-12-16');
  const [time, setTime] = useState('11:00 AM');
  const [visitType, setVisitType] = useState<Appointment['visitType']>('In-Clinic');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const primary = getPrimaryPatient(state);
  const visible = getFamilyVisibleData(state);

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!specialty.trim() || !date.trim() || !time.trim()) {
      setFormError('Please provide the visit reason, date, and preferred time.');
      return;
    }
    setFormError(null);
    onBookAppointment({
      patientId: state.primaryPatientId,
      patientLabel: `${state.seniorName} (${state.primaryPatientId})`,
      clinician,
      specialty: specialty.trim(),
      date,
      time,
      location:
        visitType === 'Video Visit'
          ? 'Digital Companion Private Video'
          : visitType === 'Home Nurse'
            ? 'Home Residence Visit'
            : 'Pavilion Geriatric Clinic · Suite 4B',
      visitType,
      status: 'Requested',
      notes: notes.trim() || 'Requested via Family Portal.',
    });
    setNotes('');
    setBookingOpen(false);
  };

  // Compute SVG chart points for 7-day trend
  const trends = visible.weeklyTrends ?? [];
  const chartValues = trends.map((pt) =>
    metric === 'heartRate' ? pt.heartRate : metric === 'systolic' ? pt.systolic : pt.sleepHours
  );
  const minVal = chartValues.length ? Math.min(...chartValues) - (metric === 'sleepHours' ? 0.6 : 6) : 0;
  const maxVal = chartValues.length ? Math.max(...chartValues) + (metric === 'sleepHours' ? 0.6 : 6) : 100;
  const range = Math.max(1, maxVal - minVal);

  const chartWidth = 560;
  const chartHeight = 170;
  const padX = 28;
  const padY = 20;

  const coords = trends.map((pt, idx) => {
    const val = chartValues[idx];
    const x = padX + (idx / Math.max(1, trends.length - 1)) * (chartWidth - padX * 2);
    const y = chartHeight - padY - ((val - minVal) / range) * (chartHeight - padY * 2);
    return { x, y, val, pt };
  });

  const polylineStr = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const areaPath = coords.length
    ? `M ${coords[0].x} ${chartHeight - padY} ` +
      coords.map((c) => `L ${c.x} ${c.y}`).join(' ') +
      ` L ${coords[coords.length - 1].x} ${chartHeight - padY} Z`
    : '';

  const activePoint = coords[Math.min(selectedDayIdx, Math.max(0, coords.length - 1))];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF7F2] pb-20 pt-8 sm:pt-12">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Top Family Header */}
        <div className="flex flex-col justify-between gap-5 border-b border-[#D5C4AE]/70 pb-7 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#A88462] bg-[#3A2418]">
              {!imgError ? (
                <img
                  src={ASSETS.margaretPortrait}
                  alt="Margaret Vance profile"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-serif text-lg text-[#FAF7F2]">
                  MV
                </div>
              )}
            </div>
            <div>
              <p className="text-xs font-medium text-[#6B4A2E]">
                Family Circle Portal · Julian Vance · Circle Code{' '}
                <span className="font-mono">{state.circleCode}</span> · Fictional Prototype Data
              </p>
              <h1 className="mt-1 font-serif text-3xl font-medium text-[#1A120E] sm:text-4xl">
                Margaret Vance&apos;s Daily Summary
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onIncrementHeart}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-[#A88462] bg-white px-5 text-xs font-semibold text-[#3A2418] hover:bg-[#FAF7F2] transition-colors whitespace-nowrap"
            >
              <Heart className="h-4 w-4 fill-[#E0B589] text-[#A88462]" />
              <span>Send Warm Heart</span>
              <span className="font-mono tabular-nums">({state.heartReactions})</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectPortal('senior', 'privacy-dock')}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#1A120E] px-5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#3A2418] transition-colors whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5 text-[#E0B589]" />
              <span>Test Privacy Toggles</span>
            </button>
          </div>
        </div>

        {/* SOS Notice if active */}
        {state.sosActive && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-[#8B261D]/45 bg-[#8B261D]/10 p-5 text-sm text-[#701D16]"
          >
            <strong>Simulated SOS Alert Active:</strong> Margaret triggered a prototype SOS check-in at{' '}
            {state.lastSosTriggeredAt}. Clear it from the Senior Dashboard.
          </div>
        )}

        {/* Quiet Presence Wellness Strip (Always respects top-level status) */}
        <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#D5C4AE]/70 bg-white p-5">
            <p className="text-xs font-medium text-[#6B4A2E]">Current Status</p>
            <p className="mt-2 font-serif text-2xl font-medium text-[#1A120E]">
              {state.wellnessStatus}
            </p>
            <p className="mt-1 text-xs text-[#4A4A46]">Last check-in · {primary.lastCheckIn}</p>
          </div>

          <div className="rounded-2xl border border-[#D5C4AE]/70 bg-white p-5">
            <p className="text-xs font-medium text-[#6B4A2E]">Hydration &amp; Movement</p>
            <p className="mt-2 font-mono text-2xl font-medium text-[#1A120E] tabular-nums">
              {state.hydrationGlasses}/{state.hydrationGoal} glasses
            </p>
            <p className="mt-1 font-mono text-xs text-[#4A4A46] tabular-nums">
              {state.dailySteps.toLocaleString()} of {state.stepsGoal.toLocaleString()} daily steps
            </p>
          </div>

          <div className="rounded-2xl border border-[#D5C4AE]/70 bg-white p-5">
            <p className="text-xs font-medium text-[#6B4A2E]">Active Consent Streams</p>
            <p className="mt-2 font-mono text-2xl font-medium text-[#1A120E] tabular-nums">
              {[
                state.permissions.shareVitals,
                state.permissions.shareMedications,
                state.permissions.shareAppointments,
              ].filter(Boolean).length}{' '}
              / 3
            </p>
            <p className="mt-1 text-xs text-[#4A4A46]">
              Controlled exclusively by Senior Privacy Dock
            </p>
          </div>
        </section>

        {/* ============================================================= */}
        {/* VITALS & 7-DAY TREND CHART (PRIVACY-ENFORCED)                  */}
        {/* ============================================================= */}
        <section id="family-vitals" className="mt-8 rounded-3xl border border-[#D5C4AE]/70 bg-white p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-medium text-[#6B4A2E]">
                <Activity className="h-4 w-4" />
                <span>7-Day Vitals &amp; Rest Trend</span>
              </p>
              <h2 className="mt-1 font-serif text-2xl font-medium text-[#1A120E]">
                Cardio &amp; Rest Overview
              </h2>
            </div>

            {visible.vitals && (
              <div className="inline-flex items-center gap-1 rounded-xl bg-[#FAF7F2] p-1 border border-[#D5C4AE]/60 self-start">
                {(
                  [
                    { id: 'heartRate', label: 'Heart Rate' },
                    { id: 'systolic', label: 'Systolic BP' },
                    { id: 'sleepHours', label: 'Sleep (hrs)' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMetric(tab.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      metric === tab.id
                        ? 'bg-[#3A2418] text-[#FAF7F2]'
                        : 'text-[#4A4A46] hover:text-[#1A120E]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6">
            {!visible.vitals ? (
              <AccessPausedCard
                sectionTitle="Vitals"
                onOpenSeniorPrivacy={() => onSelectPortal('senior', 'privacy-dock')}
              />
            ) : (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Key Numbers */}
                <div className="space-y-4 lg:col-span-4">
                  <div className="rounded-2xl bg-[#FAF7F2] p-4 border border-[#D5C4AE]/55">
                    <p className="text-xs text-[#4A4A46]">Resting Heart Rate</p>
                    <p
                      data-testid="family-heart-rate"
                      className="mt-1 font-mono text-2xl font-semibold text-[#1A120E] tabular-nums"
                    >
                      {visible.vitals.heartRate} bpm
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B4A2E]">
                      {visible.vitals.heartRateLabel} · Updated {visible.vitals.updatedAt}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#FAF7F2] p-4 border border-[#D5C4AE]/55">
                    <p className="text-xs text-[#4A4A46]">Blood Pressure</p>
                    <p
                      data-testid="family-bp"
                      className="mt-1 font-mono text-2xl font-semibold text-[#1A120E] tabular-nums"
                    >
                      {visible.vitals.systolic}/{visible.vitals.diastolic} mmHg
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B4A2E]">Steady morning reading</p>
                  </div>

                  <div className="rounded-2xl bg-[#FAF7F2] p-4 border border-[#D5C4AE]/55">
                    <p className="text-xs text-[#4A4A46]">Restorative Sleep</p>
                    <p className="mt-1 font-mono text-2xl font-semibold text-[#1A120E] tabular-nums">
                      {formatSleep(visible.vitals.sleepHours, visible.vitals.sleepMinutes)}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B4A2E]">Uninterrupted overnight rest</p>
                  </div>
                </div>

                {/* Interactive SVG 7-Day Trend Chart */}
                <div className="flex flex-col justify-between rounded-2xl border border-[#D5C4AE]/55 bg-[#1A120E] p-5 text-[#FAF7F2] lg:col-span-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <p className="text-xs text-[#A88462]">Selected Day Detail</p>
                      {activePoint && (
                        <p className="mt-0.5 font-mono text-lg font-medium text-[#FAF7F2] tabular-nums">
                          {activePoint.pt.day}:{' '}
                          {metric === 'heartRate'
                            ? `${activePoint.pt.heartRate} bpm`
                            : metric === 'systolic'
                              ? `${activePoint.pt.systolic}/${activePoint.pt.diastolic} mmHg`
                              : `${activePoint.pt.sleepHours} hrs`}
                        </p>
                      )}
                    </div>
                    <span className="font-mono text-[11px] text-[#E0B589]">
                      7-Day Rolling Window
                    </span>
                  </div>

                  <div className="mt-4 w-full overflow-x-auto">
                    <svg
                      viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                      className="h-44 w-full min-w-[360px]"
                      role="img"
                      aria-label={`7-day ${metric} trend chart for Margaret Vance`}
                    >
                      <defs>
                        <linearGradient id="trendAreaFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#E0B589" stopOpacity="0.34" />
                          <stop offset="100%" stopColor="#E0B589" stopOpacity="0.02" />
                        </linearGradient>
                      </defs>

                      {/* Horizontal subtle grid lines */}
                      {[0.25, 0.5, 0.75].map((ratio) => {
                        const y = padY + ratio * (chartHeight - padY * 2);
                        return (
                          <line
                            key={ratio}
                            x1={padX}
                            y1={y}
                            x2={chartWidth - padX}
                            y2={y}
                            stroke="rgba(255,255,255,0.08)"
                            strokeDasharray="4 4"
                          />
                        );
                      })}

                      {areaPath && <path d={areaPath} fill="url(#trendAreaFill)" />}
                      {polylineStr && (
                        <polyline
                          points={polylineStr}
                          fill="none"
                          stroke="#E0B589"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      )}

                      {coords.map((c, idx) => {
                        const isSelected = idx === selectedDayIdx;
                        return (
                          <g key={c.pt.day}>
                            <circle
                              cx={c.x}
                              cy={c.y}
                              r={isSelected ? 6 : 4}
                              fill={isSelected ? '#FAF7F2' : '#E0B589'}
                              stroke="#1A120E"
                              strokeWidth="2"
                              className="cursor-pointer"
                              onClick={() => setSelectedDayIdx(idx)}
                            />
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  {/* Accessible Day Buttons below chart */}
                  <div className="mt-2 grid grid-cols-7 gap-1 border-t border-white/10 pt-3">
                    {coords.map((c, idx) => (
                      <button
                        key={c.pt.day}
                        type="button"
                        onClick={() => setSelectedDayIdx(idx)}
                        className={`rounded-lg py-1.5 text-center font-mono text-[11px] transition-colors ${
                          idx === selectedDayIdx
                            ? 'bg-[#6B4A2E] text-[#FAF7F2] font-semibold'
                            : 'text-[#A88462] hover:bg-white/[0.06] hover:text-[#FAF7F2]'
                        }`}
                      >
                        {c.pt.day}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Bottom 2-Column Split: Medication Adherence + Appointments */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Medication Adherence (Privacy-Enforced) */}
          <section className="rounded-3xl border border-[#D5C4AE]/70 bg-white p-6 sm:p-7 lg:col-span-6">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-serif text-2xl font-medium text-[#1A120E]">
                Medication &amp; Routine Adherence
              </h2>
              {visible.adherence && (
                <span className="font-mono text-sm font-semibold text-[#6B4A2E] tabular-nums">
                  {visible.adherence.percent}% Today
                </span>
              )}
            </div>

            <div className="mt-5">
              {!visible.medications || !visible.adherence ? (
                <AccessPausedCard
                  sectionTitle="Medications"
                  onOpenSeniorPrivacy={() => onSelectPortal('senior', 'privacy-dock')}
                />
              ) : (
                <>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#FAF7F2]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#E0B589] to-[#6B4A2E] transition-all duration-300"
                      style={{ width: `${visible.adherence.percent}%` }}
                    />
                  </div>
                  <div className="mt-5 divide-y divide-[#D5C4AE]/45">
                    {visible.medications.map((med) => (
                      <div key={med.id} className="flex items-center justify-between gap-3 py-3.5">
                        <div>
                          <p className="text-sm font-semibold text-[#1A120E]">{med.title}</p>
                          <p className="text-xs text-[#4A4A46]">
                            {med.time} · {med.dosage}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 font-mono text-xs font-medium whitespace-nowrap ${
                            med.taken ? 'text-[#6B4A2E]' : 'text-[#A88462]'
                          }`}
                        >
                          {med.taken ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Taken</span>
                            </>
                          ) : (
                            <>
                              <Clock className="h-3.5 w-3.5" />
                              <span>Scheduled</span>
                            </>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Upcoming Appointments + Booking Modal Trigger (Privacy-Enforced) */}
          <section className="rounded-3xl border border-[#D5C4AE]/70 bg-white p-6 sm:p-7 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl font-medium text-[#1A120E]">
                Clinic Appointments
              </h2>
              {visible.appointments && (
                <button
                  type="button"
                  onClick={() => setBookingOpen(true)}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[#3A2418] px-4 text-xs font-semibold text-[#FAF7F2] hover:bg-[#6B4A2E] transition-colors whitespace-nowrap"
                >
                  <CalendarPlus className="h-3.5 w-3.5 text-[#E0B589]" />
                  <span>Book Appointment</span>
                </button>
              )}
            </div>

            <div className="mt-5">
              {!visible.appointments ? (
                <AccessPausedCard
                  sectionTitle="Appointments"
                  onOpenSeniorPrivacy={() => onSelectPortal('senior', 'privacy-dock')}
                />
              ) : visible.appointments.length === 0 ? (
                <div className="rounded-2xl border border-[#D5C4AE]/60 bg-[#FAF7F2] p-6 text-center">
                  <p className="text-sm text-[#4A4A46]">No upcoming clinic visits scheduled.</p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {visible.appointments.map((apt) => (
                    <div
                      key={apt.id}
                      className="rounded-2xl border border-[#D5C4AE]/60 bg-[#FAF7F2] p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-[#1A120E]">{apt.specialty}</p>
                          <p className="mt-0.5 text-xs text-[#4A4A46]">
                            {apt.clinician} · {apt.visitType}
                          </p>
                        </div>
                        <span className="font-mono text-xs font-medium text-[#6B4A2E]">
                          {apt.status}
                        </span>
                      </div>
                      <p className="mt-2 font-mono text-xs text-[#3A2418] tabular-nums">
                        {apt.date} · {apt.time} · {apt.location}
                      </p>
                      {apt.notes && <p className="mt-1.5 text-xs text-[#4A4A46]">{apt.notes}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Appointment Booking Modal */}
      {bookingOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#120C09]/80 p-4 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
        >
          <div className="relative w-full max-w-lg rounded-3xl border border-[#E0B589]/25 bg-[#1A120E] p-6 sm:p-8 text-[#FAF7F2] shadow-2xl">
            <button
              type="button"
              onClick={() => setBookingOpen(false)}
              aria-label="Close appointment booking modal"
              className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-[#D5C4AE] hover:text-[#FAF7F2]"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E0B589]">
              Syncs Live to Senior &amp; Clinic Portals
            </p>
            <h2 id="booking-modal-title" className="mt-2 font-serif text-3xl font-medium">
              Book Clinic Visit
            </h2>

            <form onSubmit={handleBookingSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="book-specialty" className="block text-xs font-medium text-[#D5C4AE]">
                  Visit Reason / Specialty
                </label>
                <input
                  id="book-specialty"
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#120C09] px-3.5 text-sm text-[#FAF7F2] focus:border-[#E0B589] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="book-clinician" className="block text-xs font-medium text-[#D5C4AE]">
                    Clinician
                  </label>
                  <select
                    id="book-clinician"
                    value={clinician}
                    onChange={(e) => setClinician(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#120C09] px-3 text-sm text-[#FAF7F2] focus:border-[#E0B589] focus:outline-none"
                  >
                    <option value="Dr. Priya Kapoor, MD">Dr. Priya Kapoor, MD</option>
                    <option value="Hannah Lindqvist, RN">Hannah Lindqvist, RN</option>
                    <option value="Dr. Marcus Thorne, MD">Dr. Marcus Thorne, MD</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="book-type" className="block text-xs font-medium text-[#D5C4AE]">
                    Visit Format
                  </label>
                  <select
                    id="book-type"
                    value={visitType}
                    onChange={(e) => setVisitType(e.target.value as Appointment['visitType'])}
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#120C09] px-3 text-sm text-[#FAF7F2] focus:border-[#E0B589] focus:outline-none"
                  >
                    <option value="In-Clinic">In-Clinic</option>
                    <option value="Video Visit">Video Visit</option>
                    <option value="Home Nurse">Home Nurse</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="book-date" className="block text-xs font-medium text-[#D5C4AE]">
                    Date
                  </label>
                  <input
                    id="book-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#120C09] px-3.5 text-sm text-[#FAF7F2] focus:border-[#E0B589] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="book-time" className="block text-xs font-medium text-[#D5C4AE]">
                    Time
                  </label>
                  <select
                    id="book-time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#120C09] px-3 text-sm text-[#FAF7F2] focus:border-[#E0B589] focus:outline-none"
                  >
                    <option value="9:30 AM">9:30 AM</option>
                    <option value="11:00 AM">11:00 AM</option>
                    <option value="2:00 PM">2:00 PM</option>
                    <option value="4:15 PM">4:15 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="book-notes" className="block text-xs font-medium text-[#D5C4AE]">
                  Family Notes (Optional)
                </label>
                <textarea
                  id="book-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any questions for Dr. Kapoor..."
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#120C09] p-3 text-sm text-[#FAF7F2] placeholder:text-[#A88462]/60 focus:border-[#E0B589] focus:outline-none"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-amber-300">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingOpen(false)}
                  className="h-11 rounded-full border border-white/15 px-5 text-xs font-medium text-[#D5C4AE] hover:bg-white/[0.06]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-11 rounded-full bg-gradient-to-r from-[#E0B589] to-[#A88462] px-6 text-xs font-semibold text-[#120C09] hover:brightness-105"
                >
                  Confirm Booking Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

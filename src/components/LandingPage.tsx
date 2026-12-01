import { useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Stethoscope,
  Users,
} from 'lucide-react';
import { ASSETS } from '../lib/assets';
import type { AureliaState, LegalTopic, PortalView } from '../types/aurelia';
import { HeroGlassSlate } from './HeroGlassSlate';

interface LandingPageProps {
  state: AureliaState;
  onIncrementHeart: () => void;
  onToggleMedication: (id: string) => void;
  onSelectPortal: (portal: PortalView, sectionId?: string) => void;
  onOpenAuth: (mode?: 'signin' | 'get-started') => void;
  onOpenLegal: (topic: LegalTopic) => void;
}

const HOW_IT_WORKS_STEPS = [
  {
    num: '01',
    title: 'Verify via Demo OTP',
    desc: 'Authenticate cleanly with a mobile number and one-time code—no dense passwords to remember.',
    icon: KeyRound,
  },
  {
    num: '02',
    title: 'Link Circle via Code',
    desc: 'Invite adult family members and clinicians using a private Circle Code such as AUR-LINK-8842.',
    icon: Users,
  },
  {
    num: '03',
    title: 'Set Granular Privacy Toggles',
    desc: 'Seniors choose exactly which streams—vitals, medications, or visits—are shared or paused.',
    icon: Sliders,
  },
  {
    num: '04',
    title: 'Live Sync Across Portals',
    desc: 'Every check-in, routine update, or clinical note syncs calmly across all authorized views.',
    icon: RefreshCw,
  },
];

export function LandingPage({
  state,
  onIncrementHeart,
  onToggleMedication,
  onSelectPortal,
  onOpenAuth,
  onOpenLegal,
}: LandingPageProps) {
  const [seniorImgError, setSeniorImgError] = useState(false);
  const [familyImgError, setFamilyImgError] = useState(false);

  return (
    <div id="top" className="w-full overflow-x-clip">
      {/* ================================================================= */}
      {/* LUXURY HERO SECTION (#120C09)                                      */}
      {/* ================================================================= */}
      <section className="relative bg-[#120C09] text-[#FAF7F2]">
        {/* Subtle Warm Bronze Radial Backlighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -top-24 right-[10%] h-[540px] w-[540px] rounded-full bg-[#6B4A2E]/26 blur-[130px]" />
          <div className="absolute bottom-20 left-[-8%] h-[420px] w-[420px] rounded-full bg-[#A88462]/14 blur-[120px]" />
          {/* 4-Point Champagne Star Accent */}
          <svg
            width="38"
            height="38"
            viewBox="0 0 38 38"
            fill="none"
            className="animate-champagne-twinkle absolute right-[8%] top-12 opacity-80 hidden md:block"
          >
            <path
              d="M19 0C19.8 11.4 26.6 18.2 38 19C26.6 19.8 19.8 26.6 19 38C18.2 26.6 11.4 19.8 0 19C11.4 18.2 18.2 11.4 19 0Z"
              fill="url(#starChampagne)"
            />
            <defs>
              <radialGradient id="starChampagne" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(19 19) rotate(90) scale(19)">
                <stop stopColor="#FAF7F2" />
                <stop offset="0.45" stopColor="#E0B589" />
                <stop offset="1" stopColor="#E0B589" stopOpacity="0" />
              </radialGradient>
            </defs>
          </svg>
        </div>

        <div className="relative mx-auto max-w-7xl px-5 pb-24 pt-12 sm:px-8 lg:pb-32 lg:pt-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Column */}
            <div className="lg:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A88462]">
                QUIET PRESENCE ACROSS ANY DISTANCE
              </p>

              <h1
                className="mt-5 font-serif text-[clamp(2.5rem,4.4vw,4rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[#FAF7F2]"
                style={{ textWrap: 'balance' }}
              >
                Care that feels present. Even miles apart.
              </h1>

              <p className="mt-6 max-w-lg text-base leading-relaxed text-[#D5C4AE]/90 sm:text-[17px]">
                A calm, consent-first companion simplifying daily routines for seniors while giving families and clinicians effortless peace of mind.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onOpenAuth('get-started')}
                  className="inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-[#E0B589] via-[#C69767] to-[#A88462] px-7 text-sm font-semibold text-[#120C09] shadow-[0_12px_32px_rgba(224,181,137,0.28)] hover:brightness-105 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF7F2]"
                >
                  Get Started
                </button>
                <button
                  type="button"
                  onClick={() => onSelectPortal('senior')}
                  className="inline-flex h-12 items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-6 text-sm font-medium text-[#FAF7F2] backdrop-blur-xl hover:bg-white/[0.12] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B589]"
                >
                  <span>Explore Demo</span>
                  <ChevronRight className="h-4 w-4 text-[#E0B589]" />
                </button>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-white/10 pt-6 text-[11px] text-[#A88462]">
                <span className="whitespace-nowrap">Senior-Owned Consent</span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">De-Identified Clinical Sync</span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">Fictional Prototype Data</span>
              </div>
            </div>

            {/* Right Column — Interactive Cursor-Movable 3D Liquid Glass Slate */}
            <div className="lg:col-span-7">
              <HeroGlassSlate
                state={state}
                onIncrementHeart={onIncrementHeart}
                onToggleMedication={onToggleMedication}
                onNavigatePortal={onSelectPortal}
              />
            </div>
          </div>
        </div>

        {/* Smooth Organic Wave Divider transitioning into #FAF7F2 */}
        <div className="relative -mb-px w-full overflow-hidden leading-none">
          <svg
            viewBox="0 0 1440 108"
            fill="none"
            preserveAspectRatio="none"
            className="block h-14 w-full sm:h-20 lg:h-24"
            aria-hidden="true"
          >
            <path
              d="M0 32C240 104 490 104 760 56C1030 8 1260 12 1440 52V108H0V32Z"
              fill="#FAF7F2"
            />
          </svg>
        </div>
      </section>

      {/* ================================================================= */}
      {/* THREE CONNECTED EXPERIENCES (BENTO GRID)                           */}
      {/* ================================================================= */}
      <section id="experiences" className="bg-[#FAF7F2] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6B4A2E]">
              THREE CONNECTED EXPERIENCES
            </p>
            <h2
              className="mt-3 font-serif text-3xl font-medium leading-tight text-[#1A120E] sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              One calm language of care, tailored to every seat at the table.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4A4A46]">
              Each portal respects the rhythms of its reader—never overwhelming seniors, never intruding on independence, and always preserving clinical clarity.
            </p>
          </div>

          {/* Asymmetric Bento Grid */}
          <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Senior Mode (Spans 7 cols on desktop) */}
            <article className="flex flex-col overflow-hidden rounded-3xl border border-[#D5C4AE]/60 bg-white lg:col-span-7">
              <div className="grid h-full grid-cols-1 md:grid-cols-12">
                <div className="flex flex-col justify-between p-7 sm:p-9 md:col-span-7">
                  <div>
                    <p className="text-xs font-medium text-[#6B4A2E]">
                      01 · Senior Mode
                    </p>
                    <h3 className="mt-3 font-serif text-2xl font-medium text-[#1A120E] sm:text-3xl">
                      Dignified clarity with large, tactile daily guidance.
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#4A4A46]">
                      High-contrast typography, unhurried medication checklists with warm completion moments, hydration and step tallies, a one-tap SOS simulation, and an intuitive Privacy Dock.
                    </p>
                    <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B4A2E]">
                      <span>Large 48px+ targets</span>
                      <span aria-hidden="true">·</span>
                      <span>One-tap consent switches</span>
                      <span aria-hidden="true">·</span>
                      <span>Calm morning routines</span>
                    </div>
                  </div>

                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={() => onSelectPortal('senior')}
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-[#3A2418] px-6 text-xs font-semibold text-[#FAF7F2] hover:bg-[#6B4A2E] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B4A2E]"
                    >
                      <span>Try Demo · Senior Mode</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#E0B589]" />
                    </button>
                  </div>
                </div>

                <div className="relative min-h-[240px] bg-[#3A2418] md:col-span-5">
                  {!seniorImgError ? (
                    <img
                      src={ASSETS.seniorCalmScene}
                      alt="Sunlit morning tea table representing serene senior daily routines"
                      referrerPolicy="no-referrer"
                      onError={() => setSeniorImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#3A2418] to-[#6B4A2E] p-6 text-center font-serif text-xl text-[#FAF7F2]">
                      Unhurried Daily Presence
                    </div>
                  )}
                </div>
              </div>
            </article>

            {/* Family Mode (Spans 5 cols on desktop) */}
            <article className="flex flex-col justify-between overflow-hidden rounded-3xl border border-[#D5C4AE]/60 bg-[#1A120E] text-[#FAF7F2] lg:col-span-5">
              <div className="relative h-48 w-full overflow-hidden bg-[#120C09]">
                {!familyImgError ? (
                  <img
                    src={ASSETS.familyPresenceScene}
                    alt="Warm golden afternoon sunbeams across walnut paneling and frosted architectural glass"
                    referrerPolicy="no-referrer"
                    onError={() => setFamilyImgError(true)}
                    className="h-full w-full object-cover opacity-90"
                  />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-[#3A2418] to-[#120C09]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A120E] via-[#1A120E]/35 to-transparent" />
              </div>

              <div className="flex flex-1 flex-col justify-between p-7 sm:p-8 pt-4">
                <div>
                  <p className="text-xs font-medium text-[#E0B589]">02 · Family Mode</p>
                  <h3 className="mt-2.5 font-serif text-2xl font-medium text-[#FAF7F2]">
                    Live summaries without intrusive check-in calls.
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#D5C4AE]">
                    Glance at 7-day resting trends, send a quiet heart tap, and book upcoming clinic appointments—automatically respecting every permission Meera chooses to share or pause.
                  </p>
                </div>

                <div className="mt-7">
                  <button
                    type="button"
                    onClick={() => onSelectPortal('family')}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#E0B589] to-[#A88462] px-6 text-xs font-semibold text-[#120C09] hover:brightness-105 transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF7F2]"
                  >
                    <span>Try Demo · Family Mode</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>

            {/* Clinic Mode (Full-width bottom bento bar spanning 12 cols) */}
            <article className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#D5C4AE]/60 bg-white p-7 sm:p-9 lg:col-span-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-xs font-medium text-[#6B4A2E]">03 · Clinic Mode</p>
                <h3 className="mt-2.5 font-serif text-2xl font-medium text-[#1A120E] sm:text-3xl">
                  De-identified geriatric oversight synced in real time.
                </h3>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4A4A46]">
                  Geriatric care teams review de-identified identifiers like{' '}
                  <span className="font-mono font-medium text-[#3A2418]">AUR-408</span> and{' '}
                  <span className="font-mono font-medium text-[#3A2418]">AUR-409</span>, update verified vitals that propagate instantaneously to Senior and Family dashboards, coordinate visits, and audit every consent event.
                </p>
              </div>

              <div className="flex flex-col gap-4 border-t border-[#D5C4AE]/50 pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <div className="flex items-center justify-between text-xs text-[#4A4A46]">
                  <span className="inline-flex items-center gap-2 font-medium text-[#1A120E]">
                    <Stethoscope className="h-4 w-4 text-[#6B4A2E]" />
                    Active Prototype Roster
                  </span>
                  <span className="font-mono text-[#6B4A2E]">3 Records</span>
                </div>
                <div className="divide-y divide-[#D5C4AE]/45 border-y border-[#D5C4AE]/45 py-1 text-xs">
                  {state.patients.slice(0, 2).map((patient) => (
                    <div key={patient.id} className="flex items-center justify-between py-2.5">
                      <div>
                        <span className="font-mono font-medium text-[#1A120E]">{patient.id}</span>
                        <span className="mx-2 text-[#A88462]">·</span>
                        <span className="text-[#4A4A46]">{patient.careTier}</span>
                      </div>
                      <span className="font-mono text-[#6B4A2E] tabular-nums">
                        {patient.vitals.heartRate} bpm · {patient.vitals.systolic}/{patient.vitals.diastolic}
                      </span>
                    </div>
                  ))}
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => onSelectPortal('clinic')}
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-[#3A2418] px-6 text-xs font-semibold text-[#3A2418] hover:bg-[#3A2418] hover:text-[#FAF7F2] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B4A2E]"
                  >
                    <span>Try Demo · Clinic Mode</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* HOW IT WORKS (4-STEP HORIZONTAL FLOW)                             */}
      {/* ================================================================= */}
      <section
        id="how-it-works"
        className="border-y border-[#D5C4AE]/55 bg-[#F4EFE6] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6B4A2E]">
                HOW IT WORKS
              </p>
              <h2
                className="mt-3 font-serif text-3xl font-medium text-[#1A120E] sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Four calm steps from invitation to quiet sync.
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#4A4A46]">
              Designed for zero technical friction—ready in under two minutes with demo code{' '}
              <span className="font-mono font-medium text-[#3A2418]">123456</span>.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="relative flex flex-col justify-between rounded-2xl border border-[#D5C4AE]/70 bg-[#FAF7F2] p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-medium text-[#A88462]">
                        {step.num}
                      </span>
                      <Icon className="h-4 w-4 text-[#6B4A2E]" aria-hidden="true" />
                    </div>
                    <h3 className="mt-5 font-serif text-xl font-medium text-[#1A120E]">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4A4A46]">{step.desc}</p>
                  </div>

                  {idx < HOW_IT_WORKS_STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none hidden lg:block absolute -right-4 top-1/2 z-10 h-px w-5 bg-[#A88462]/60"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CONSENT-FIRST PRIVACY SECTION                                     */}
      {/* ================================================================= */}
      <section id="privacy" className="bg-[#FAF7F2] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="relative overflow-hidden rounded-[32px] border border-[#E0B589]/25 bg-gradient-to-br from-[#2B1A12] via-[#1A120E] to-[#120C09] p-8 text-[#FAF7F2] shadow-[0_28px_70px_rgba(18,12,9,0.22)] sm:p-12 lg:p-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#A88462]/20 blur-[100px]"
            />

            <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#E0B589]">
                  CONSENT-FIRST PRIVACY ARCHITECTURE
                </p>
                <h2
                  className="mt-4 font-serif text-3xl font-medium leading-tight text-[#FAF7F2] sm:text-5xl"
                  style={{ textWrap: 'balance' }}
                >
                  Seniors own 100% of their story. Always.
                </h2>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#D5C4AE]">
                  Care should never feel like surveillance. Inside the Senior Privacy Dock, Meera controls independent switches for Vitals, Medications, and Appointments. Family members cannot override or bypass paused permissions—ever.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => onSelectPortal('senior', 'privacy-dock')}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#E0B589] to-[#A88462] px-6 text-xs font-semibold text-[#120C09] hover:brightness-105 transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF7F2]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Test Senior Privacy Dock</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectPortal('family')}
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-6 text-xs font-medium text-[#FAF7F2] hover:bg-white/[0.11] transition-colors whitespace-nowrap"
                  >
                    <span>Inspect Family Enforcement</span>
                  </button>
                </div>
              </div>

              {/* Live Readout of Current Consent State */}
              <div className="rounded-2xl border border-white/12 bg-white/[0.045] p-6 backdrop-blur-2xl lg:col-span-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="text-xs font-semibold tracking-wide text-[#FAF7F2]">
                    Live Sovereign Consent State
                  </span>
                  <Lock className="h-4 w-4 text-[#E0B589]" aria-hidden="true" />
                </div>

                <div className="mt-4 space-y-3.5 text-sm">
                  {[
                    { label: 'Vitals & Rest Metrics', active: state.permissions.shareVitals },
                    { label: 'Medication Adherence', active: state.permissions.shareMedications },
                    { label: 'Upcoming Appointments', active: state.permissions.shareAppointments },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between border-b border-white/[0.07] pb-3 last:border-b-0 last:pb-0"
                    >
                      <span className="text-[#D5C4AE]">{row.label}</span>
                      <span
                        className={`font-mono text-xs font-medium ${
                          row.active ? 'text-[#E0B589]' : 'text-[#A88462]'
                        }`}
                      >
                        {row.active ? 'Shared with Circle' : 'Paused by Senior'}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="mt-5 text-xs leading-relaxed text-[#A88462]">
                  Every permission change is immediately enforced on the Family Portal and logged under de-identified record{' '}
                  <span className="font-mono text-[#D5C4AE]">AUR-408</span>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* FOOTER (#120C09)                                                  */}
      {/* ================================================================= */}
      <footer className="border-t border-white/10 bg-[#120C09] text-[#D5C4AE]">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div>
              <span className="font-sans text-xs font-semibold tracking-[0.22em] text-[#FAF7F2]">
                DIGITAL COMPANION
              </span>
              <p className="mt-2.5 max-w-md text-xs leading-relaxed text-[#A88462]">
                Interactive design &amp; care-coordination prototype. All personas, vital trends, patient IDs (AUR-408, AUR-409, AUR-412), and clinical notes are fictional prototype data stored locally in your browser.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#D5C4AE]">
              <button
                type="button"
                onClick={() => onOpenLegal('privacy')}
                className="hover:text-[#E0B589] transition-colors"
              >
                Privacy
              </button>
              <button
                type="button"
                onClick={() => onOpenLegal('terms')}
                className="hover:text-[#E0B589] transition-colors"
              >
                Terms
              </button>
              <button
                type="button"
                onClick={() => onOpenLegal('medical')}
                className="hover:text-[#E0B589] transition-colors"
              >
                Medical Disclaimer
              </button>
            </div>
          </div>

          <div className="mt-10 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-[#A88462] sm:flex-row">
            <span>© {new Date().getFullYear()} Digital Companion. Fictional Prototype Demonstration.</span>
            <span>Zero external telemetry · Local browser persistence</span>
          </div>
          <p className="mt-5 text-center text-xs tracking-wide text-[#D5C4AE]/80">
            made with love by Vishesh
          </p>
        </div>
      </footer>
    </div>
  );
}

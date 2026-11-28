import { useEffect, useRef, useState } from 'react';
import {
  BatteryCharging,
  Check,
  Heart,
  Move,
  RotateCcw,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { ASSETS } from '../lib/assets';
import { formatSleep, getPrimaryPatient } from '../lib/careStore';
import type { AureliaState, PortalView } from '../types/aurelia';

interface HeroGlassSlateProps {
  state: AureliaState;
  onIncrementHeart: () => void;
  onToggleMedication: (id: string) => void;
  onNavigatePortal: (portal: PortalView, sectionId?: string) => void;
}

const DRAG_THRESHOLD_PX = 6;

export function HeroGlassSlate({
  state,
  onIncrementHeart,
  onToggleMedication,
  onNavigatePortal,
}: HeroGlassSlateProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [sheen, setSheen] = useState({ x: 50, y: 35, active: false });
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [imgError, setImgError] = useState(false);

  const dragMeta = useRef({
    pointerDown: false,
    didDrag: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    pointerId: -1,
  });

  const primary = getPrimaryPatient(state);
  const hasMoved = Math.abs(offset.x) > 2 || Math.abs(offset.y) > 2;

  // Featured two routine items for the hero card matching the prompt
  const morningItem = state.medications.find((m) => m.id === 'med-1') ?? state.medications[0];
  const eveningItem = state.medications.find((m) => m.id === 'med-3') ?? state.medications[1];
  const heroChecklist = [morningItem, eveningItem].filter(Boolean);

  useEffect(() => {
    const handleWindowMove = (e: PointerEvent) => {
      if (!dragMeta.current.pointerDown) return;
      const dx = e.clientX - dragMeta.current.startX;
      const dy = e.clientY - dragMeta.current.startY;

      if (!dragMeta.current.didDrag && Math.hypot(dx, dy) > DRAG_THRESHOLD_PX) {
        dragMeta.current.didDrag = true;
        setIsDragging(true);
      }

      if (dragMeta.current.didDrag) {
        setOffset({
          x: dragMeta.current.originX + dx,
          y: dragMeta.current.originY + dy,
        });
      }
    };

    const handleWindowUp = () => {
      if (!dragMeta.current.pointerDown) return;
      dragMeta.current.pointerDown = false;
      setIsDragging(false);
      // Clear didDrag slightly after click cycle so card clicks aren't triggered by drag release
      window.setTimeout(() => {
        dragMeta.current.didDrag = false;
      }, 40);
    };

    window.addEventListener('pointermove', handleWindowMove);
    window.addEventListener('pointerup', handleWindowUp);
    window.addEventListener('pointercancel', handleWindowUp);
    return () => {
      window.removeEventListener('pointermove', handleWindowMove);
      window.removeEventListener('pointerup', handleWindowUp);
      window.removeEventListener('pointercancel', handleWindowUp);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow direct button interactions (heart, checkbox, reset) without initiating drag unless dragged
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('[data-no-drag="true"]')) return;

    dragMeta.current = {
      pointerDown: true,
      didDrag: false,
      startX: e.clientX,
      startY: e.clientY,
      originX: offset.x,
      originY: offset.y,
      pointerId: e.pointerId,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || isDragging) return;
    const rect = containerRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 14;
    const rotateX = (0.5 - py) * 12;

    setTilt({ rotateX, rotateY });
    setSheen({ x: px * 100, y: py * 100, active: true });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
    setSheen((prev) => ({ ...prev, active: false }));
  };

  const handleCardNavigation = (portal: PortalView, sectionId?: string) => {
    if (dragMeta.current.didDrag) return;
    onNavigatePortal(portal, sectionId);
  };

  const consentSummary =
    state.permissions.shareVitals &&
    state.permissions.shareMedications &&
    state.permissions.shareAppointments
      ? 'Sovereign Consent Active'
      : 'Selective Consent Active';

  return (
    <div
      className="relative w-full"
      style={{ perspective: '1300px' }}
      data-testid="hero-glass-slate-wrapper"
    >
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        data-testid="hero-glass-slate"
        data-moved={hasMoved ? 'true' : 'false'}
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transition: isDragging
            ? 'box-shadow 180ms ease'
            : 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 260ms ease',
          transformStyle: 'preserve-3d',
        }}
        className={`relative select-none rounded-[28px] border border-[#E0B589]/25 bg-gradient-to-br from-[#2B1B13]/75 via-[#1A120E]/80 to-[#120C09]/88 p-5 sm:p-6 backdrop-blur-3xl ${
          isDragging
            ? 'z-40 cursor-grabbing shadow-[0_38px_90px_rgba(0,0,0,0.75),0_0_60px_rgba(224,181,137,0.18)]'
            : 'z-20 cursor-grab shadow-[0_28px_72px_rgba(0,0,0,0.62),0_0_44px_rgba(168,132,98,0.12)]'
        }`}
      >
        {/* Cursor-following radial champagne specular light sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[28px] transition-opacity duration-300"
          style={{
            opacity: sheen.active ? 1 : 0.35,
            background: `radial-gradient(420px circle at ${sheen.x}% ${sheen.y}%, rgba(224, 181, 137, 0.22), rgba(213, 196, 174, 0.06) 42%, transparent 72%)`,
          }}
        />

        {/* Top hairline highlight rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#E0B589]/55 to-transparent"
        />

        {/* Top Slate Bar: Drag badge & Reset when moved */}
        <div className="relative z-10 mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[11px] font-medium text-[#D5C4AE]/90">
            <Move className="h-3.5 w-3.5 text-[#E0B589]" />
            <span>Drag to Move</span>
            <span aria-hidden="true" className="text-white/25">·</span>
            <span className="font-mono text-[10px] text-[#A88462]">Prototype Preview</span>
          </div>

          <div className="flex items-center gap-2">
            {hasMoved && (
              <button
                type="button"
                data-no-drag="true"
                onClick={(e) => {
                  e.stopPropagation();
                  setOffset({ x: 0, y: 0 });
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E0B589]/40 bg-[#E0B589]/15 px-3 py-1 text-[11px] font-medium text-[#FAF7F2] hover:bg-[#E0B589]/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B589]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            )}
            <span className="font-mono text-[11px] text-[#A88462] tabular-nums">
              {primary.id}
            </span>
          </div>
        </div>

        {/* 2x2 Grid of Interactive Glass Sub-Cards */}
        <div className="relative z-10 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {/* 1. Daily Wellness Check-In */}
          <div className="group relative flex flex-col justify-between rounded-2xl border border-white/12 bg-white/[0.045] p-4 transition-all duration-200 hover:border-[#E0B589]/40 hover:bg-white/[0.075]">
            <button
              type="button"
              onClick={() => handleCardNavigation('senior')}
              className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B589] rounded-lg"
              aria-label="Open Senior Portal from Daily Wellness Check-In"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#A88462]">
                <span className="font-medium text-[#D5C4AE]">Daily Wellness Check-In</span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#D5C4AE] tabular-nums">
                  <Wifi className="h-3 w-3 text-[#E0B589]" />
                  <BatteryCharging className="h-3.5 w-3.5 text-[#E0B589]" />
                  {primary.vitals.batteryPct}%
                </span>
              </div>

              <div className="mt-3.5 flex items-center gap-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#E0B589]/45 bg-[#3A2418]">
                  {!imgError ? (
                    <img
                      src={ASSETS.margaretPortrait}
                      alt="Margaret Vance, Senior Companion portrait"
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-serif text-base text-[#FAF7F2]">
                      MV
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    </span>
                    <span className="text-[11px] font-medium text-emerald-300">Live Check-In</span>
                  </div>
                  <p className="mt-0.5 text-sm font-medium text-[#FAF7F2] leading-snug">
                    Margaret&apos;s Status: {state.wellnessStatus}
                  </p>
                </div>
              </div>
            </button>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
              <span className="text-[11px] text-[#A88462]">Open Senior Portal</span>
              <button
                type="button"
                data-no-drag="true"
                onClick={(e) => {
                  e.stopPropagation();
                  onIncrementHeart();
                }}
                aria-label={`Send warm heart reaction to Margaret (${state.heartReactions} sent)`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E0B589]/35 bg-[#E0B589]/12 px-2.5 py-1 text-xs font-medium text-[#FAF7F2] hover:bg-[#E0B589]/25 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B589]"
              >
                <Heart className="h-3.5 w-3.5 fill-[#E0B589] text-[#E0B589]" />
                <span className="font-mono tabular-nums">{state.heartReactions}</span>
              </button>
            </div>
          </div>

          {/* 2. Cardio & Rest Metrics */}
          <button
            type="button"
            onClick={() => handleCardNavigation('family', 'family-vitals')}
            aria-label="Open Vitals View from Cardio and Rest Metrics"
            className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-white/[0.045] p-4 text-left transition-all duration-200 hover:border-[#E0B589]/40 hover:bg-white/[0.075] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B589]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#D5C4AE]">Cardio &amp; Rest Metrics</span>
              <span className="text-[11px] text-[#E0B589]">{primary.vitals.heartRateLabel}</span>
            </div>

            <div className="mt-2.5">
              <p className="text-sm font-semibold text-[#FAF7F2] tabular-nums">
                Heart Rate: {primary.vitals.heartRate} bpm{' '}
                <span className="font-normal text-[#D5C4AE]">({primary.vitals.heartRateLabel})</span>
              </p>

              {/* Animated glowing champagne gold SVG pulse wave */}
              <div className="my-2.5 overflow-hidden rounded-lg bg-[#120C09]/55 px-2.5 py-2 border border-white/[0.07]">
                <svg
                  viewBox="0 0 260 42"
                  preserveAspectRatio="none"
                  className="h-9 w-full"
                  fill="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="pulseGold" x1="0" y1="21" x2="260" y2="21" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#A88462" stopOpacity="0.45" />
                      <stop offset="0.45" stopColor="#E0B589" />
                      <stop offset="0.78" stopColor="#FAF7F2" />
                      <stop offset="1" stopColor="#E0B589" stopOpacity="0.5" />
                    </linearGradient>
                    <filter id="pulseGlow" x="-8%" y="-40%" width="116%" height="180%">
                      <feGaussianBlur stdDeviation="2.2" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  {/* Subtle full-width baseline guide */}
                  <path
                    d="M0 22 H40 L52 22 L60 11 L68 33 L77 6 L86 30 L94 22 H152 L162 22 L170 12 L178 32 L187 7 L196 29 L204 22 H260"
                    stroke="rgba(224, 181, 137, 0.2)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M0 22 H40 L52 22 L60 11 L68 33 L77 6 L86 30 L94 22 H152 L162 22 L170 12 L178 32 L187 7 L196 29 L204 22 H260"
                    stroke="url(#pulseGold)"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#pulseGlow)"
                    className="animate-pulse-wave"
                  />
                </svg>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[11px] text-[#D5C4AE] tabular-nums">
              <span>
                BP {primary.vitals.systolic}/{primary.vitals.diastolic}
              </span>
              <span aria-hidden="true" className="text-white/25">·</span>
              <span>
                Sleep {formatSleep(primary.vitals.sleepHours, primary.vitals.sleepMinutes)}
              </span>
            </div>
          </button>

          {/* 3. Routine & Medication */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-white/[0.045] p-4 transition-all duration-200 hover:border-[#E0B589]/40 hover:bg-white/[0.075]">
            <button
              type="button"
              onClick={() => handleCardNavigation('senior', 'senior-routine')}
              className="flex items-center justify-between gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B589] rounded"
              aria-label="Open Senior Routine view"
            >
              <span className="text-[11px] font-medium text-[#D5C4AE]">Routine &amp; Medication</span>
              <span className="text-[11px] text-[#A88462]">Open Routine</span>
            </button>

            <div className="mt-3 space-y-2">
              {heroChecklist.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-no-drag="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleMedication(item.id);
                  }}
                  aria-pressed={item.taken}
                  className="flex w-full items-center justify-between gap-2.5 rounded-xl border border-white/10 bg-[#120C09]/45 px-3 py-2 text-left transition-colors hover:border-[#E0B589]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B589]"
                >
                  <div className="min-w-0">
                    <p
                      className={`truncate text-xs font-medium ${
                        item.taken ? 'text-[#FAF7F2]' : 'text-[#D5C4AE]'
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="font-mono text-[10px] text-[#A88462] tabular-nums">{item.time}</p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-medium whitespace-nowrap ${
                      item.taken ? 'text-[#E0B589]' : 'text-[#A88462]'
                    }`}
                  >
                    {item.taken ? (
                      <>
                        <span>Taken</span>
                        <Check className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <span>Scheduled</span>
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 4. Circle of Care */}
          <button
            type="button"
            onClick={() => handleCardNavigation('family')}
            aria-label="Open Family Portal from Circle of Care"
            className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-white/[0.045] p-4 text-left transition-all duration-200 hover:border-[#E0B589]/40 hover:bg-white/[0.075] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B589]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#D5C4AE]">Circle of Care</span>
              <span className="font-mono text-[10px] text-[#A88462]">3 Linked</span>
            </div>

            <div className="my-3.5 flex items-center gap-3">
              {[
                { initials: 'JV', label: 'Julian Vance · Son' },
                { initials: 'EV', label: 'Elena Vance · Daughter' },
                { initials: 'Dr. K', label: 'Dr. Priya Kapoor · MD' },
              ].map((member) => (
                <div key={member.initials} className="relative flex flex-col items-center">
                  <div className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#E0B589]/40 bg-gradient-to-br from-[#3A2418] to-[#1A120E] text-xs font-semibold text-[#FAF7F2]">
                    {member.initials}
                    <span
                      aria-hidden="true"
                      className="absolute -right-0.5 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-[#1A120E] bg-emerald-400"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-2.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#E0B589]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span>{consentSummary}</span>
              </span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

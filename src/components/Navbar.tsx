import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Menu, X } from 'lucide-react';
import type { AuthSession, PortalView } from '../types/aurelia';

interface NavbarProps {
  activePortal: PortalView;
  session: AuthSession | null;
  onSelectPortal: (portal: PortalView, sectionId?: string) => void;
  onOpenAuth: (mode?: 'signin' | 'get-started') => void;
  onSignOut: () => void;
}

const PORTAL_OPTIONS: { id: PortalView; label: string; subtitle: string }[] = [
  { id: 'landing', label: 'Landing Overview', subtitle: 'Editorial Showcase' },
  { id: 'senior', label: 'Senior Portal', subtitle: 'Margaret Vance · Large UI' },
  { id: 'family', label: 'Family Portal', subtitle: 'Julian Vance · Live Summary' },
  { id: 'clinic', label: 'Clinic Portal', subtitle: 'Dr. Kapoor · AUR-408' },
];

export function Navbar({
  activePortal,
  session,
  onSelectPortal,
  onOpenAuth,
  onSignOut,
}: NavbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const currentPortalLabel =
    activePortal === 'landing'
      ? 'Demo Portals'
      : activePortal === 'senior'
        ? 'Senior Portal'
        : activePortal === 'family'
          ? 'Family Portal'
          : 'Clinic Portal';

  const handleNavAnchor = (sectionId?: string) => {
    setMobileOpen(false);
    onSelectPortal('landing', sectionId);
  };

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-2xl bg-[#120C09]/80 border-b border-white/10">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        {/* Left: Sun-dune emblem + spaced uppercase DIGITAL COMPANION wordmark */}
        <button
          type="button"
          onClick={() => handleNavAnchor('top')}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B589] rounded-md shrink-0 whitespace-nowrap group"
          aria-label="Digital Companion Home"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0 transition-transform duration-300 group-hover:scale-105"
          >
            <circle cx="16" cy="16" r="14.5" stroke="#E0B589" strokeOpacity="0.7" strokeWidth="1.2" />
            <circle cx="16" cy="12" r="4.2" fill="url(#aureliaSun)" />
            <path
              d="M4.5 21.5C8.5 17.8 13.2 17.2 17.8 19.6C21.2 21.4 24.5 21.3 27.5 19.4"
              stroke="#E0B589"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
            <path
              d="M7.5 25.2C11.8 22.8 17.5 22.8 24.5 24.8"
              stroke="#A88462"
              strokeOpacity="0.8"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="aureliaSun" x1="12" y1="8" x2="20" y2="16" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FAF7F2" />
                <stop offset="0.55" stopColor="#E0B589" />
                <stop offset="1" stopColor="#A88462" />
              </linearGradient>
            </defs>
          </svg>
          <span className="font-sans text-[12px] font-semibold tracking-[0.22em] text-[#FAF7F2] whitespace-nowrap">
            DIGITAL COMPANION
          </span>
        </button>

        {/* Center: Perfectly aligned single-line links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8">
          {[
            { label: 'Home', id: 'top' },
            { label: 'Experiences', id: 'experiences' },
            { label: 'How It Works', id: 'how-it-works' },
            { label: 'Privacy', id: 'privacy' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavAnchor(item.id)}
              className="relative py-1 text-sm font-medium text-[#D5C4AE] hover:text-[#FAF7F2] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B589] rounded"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right: Uniform h-9 controls */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {/* Portal Demo Switcher Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((v) => !v)}
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 text-xs font-medium text-[#FAF7F2] hover:bg-white/[0.11] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B589]"
            >
              <span>{currentPortalLabel}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#E0B589] transition-transform duration-200 ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {dropdownOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 rounded-2xl border border-white/15 bg-[#1A120E]/95 p-1.5 shadow-2xl backdrop-blur-2xl"
              >
                {PORTAL_OPTIONS.map((opt) => {
                  const isActive = activePortal === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setDropdownOpen(false);
                        onSelectPortal(opt.id);
                      }}
                      className={`flex w-full flex-col rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'bg-[#6B4A2E]/45 text-[#FAF7F2]'
                          : 'text-[#D5C4AE] hover:bg-white/[0.06] hover:text-[#FAF7F2]'
                      }`}
                    >
                      <span className="text-xs font-semibold tracking-wide">{opt.label}</span>
                      <span className="text-[11px] text-[#A88462]">{opt.subtitle}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sign In / Signed In Control */}
          {session ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-[#D5C4AE] hover:text-[#FAF7F2] hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B589]"
              aria-label={`Sign out ${session.name}`}
            >
              <span className="max-w-[110px] truncate">{session.name.split(' ')[0]}</span>
              <LogOut className="h-3.5 w-3.5 text-[#A88462]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth('signin')}
              className="inline-flex h-9 items-center rounded-full px-4 text-xs font-medium text-[#D5C4AE] hover:text-[#FAF7F2] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B589]"
            >
              Sign In
            </button>
          )}

          {/* Warm Gold Gradient Get Started Pill */}
          <button
            type="button"
            onClick={() => onOpenAuth('get-started')}
            className="inline-flex h-9 items-center rounded-full bg-gradient-to-r from-[#E0B589] via-[#C69767] to-[#A88462] px-5 text-xs font-semibold text-[#120C09] shadow-[0_6px_22px_rgba(224,181,137,0.28)] hover:brightness-105 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF7F2]"
          >
            Get Started
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-[#FAF7F2] md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#120C09]/95 px-5 py-5 backdrop-blur-2xl md:hidden">
          <div className="flex flex-col gap-1">
            {[
              { label: 'Home', id: 'top' },
              { label: 'Experiences', id: 'experiences' },
              { label: 'How It Works', id: 'how-it-works' },
              { label: 'Privacy', id: 'privacy' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavAnchor(item.id)}
                className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#D5C4AE] hover:bg-white/[0.06] hover:text-[#FAF7F2]"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="my-4 h-px bg-white/10" />

          <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[#A88462]">
            Switch Demo Portal
          </p>
          <div className="grid grid-cols-2 gap-2">
            {PORTAL_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onSelectPortal(opt.id);
                }}
                className={`rounded-xl border px-3 py-2.5 text-left text-xs font-medium ${
                  activePortal === opt.id
                    ? 'border-[#E0B589]/60 bg-[#6B4A2E]/40 text-[#FAF7F2]'
                    : 'border-white/10 bg-white/[0.04] text-[#D5C4AE]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-2.5">
            {session ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onSignOut();
                }}
                className="h-10 flex-1 rounded-full border border-white/15 text-xs font-medium text-[#D5C4AE]"
              >
                Sign Out ({session.name.split(' ')[0]})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth('signin');
                }}
                className="h-10 flex-1 rounded-full border border-white/15 text-xs font-medium text-[#FAF7F2]"
              >
                Sign In
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth('get-started');
              }}
              className="h-10 flex-1 rounded-full bg-gradient-to-r from-[#E0B589] to-[#A88462] text-xs font-semibold text-[#120C09]"
            >
              Get Started
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

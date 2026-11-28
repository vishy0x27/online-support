import { useState } from 'react';
import { ArrowRight, Lock, Phone, ShieldCheck, X } from 'lucide-react';
import { DEMO_OTP, validateDemoOtp, validateMobileNumber } from '../lib/careStore';
import type { PortalView, UserRole } from '../types/aurelia';

interface AuthModalProps {
  isOpen: boolean;
  mode: 'signin' | 'get-started';
  onClose: () => void;
  onAuthenticated: (role: UserRole, name: string, phone: string, targetPortal: PortalView) => void;
}

const DEMO_ROLES: {
  role: UserRole;
  name: string;
  phone: string;
  title: string;
  detail: string;
}[] = [
  {
    role: 'senior',
    name: 'Margaret Vance',
    phone: '+1 (415) 555-0148',
    title: 'Senior Portal',
    detail: 'Margaret Vance · Large accessible view & Privacy Dock',
  },
  {
    role: 'family',
    name: 'Julian Vance',
    phone: '+1 (415) 555-0192',
    title: 'Family Portal',
    detail: 'Julian Vance · Live wellness summary & visit booking',
  },
  {
    role: 'clinic',
    name: 'Dr. Priya Kapoor, MD',
    phone: '+1 (415) 555-0174',
    title: 'Clinic Portal',
    detail: 'Dr. Priya Kapoor · De-identified roster AUR-408 / AUR-409',
  },
];

export function AuthModal({ isOpen, mode, onClose, onAuthenticated }: AuthModalProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>('senior');
  const [phone, setPhone] = useState('+1 (415) 555-0148');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateMobileNumber(phone);
    if (!check.valid) {
      setError(check.error ?? 'Enter a valid mobile number.');
      return;
    }
    setError(null);
    setStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateDemoOtp(otp);
    if (!check.valid) {
      setError(check.error ?? 'Invalid verification code.');
      return;
    }
    setError(null);
    const matched = DEMO_ROLES.find((r) => r.role === selectedRole) ?? DEMO_ROLES[0];
    onAuthenticated(matched.role, matched.name, phone, matched.role);
  };

  const handleOneClickDemo = (preset: (typeof DEMO_ROLES)[number]) => {
    setError(null);
    onAuthenticated(preset.role, preset.name, preset.phone, preset.role);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#120C09]/80 p-4 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-3xl border border-[#E0B589]/25 bg-[#1A120E] p-6 sm:p-8 text-[#FAF7F2] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[#D5C4AE] hover:bg-white/10 hover:text-[#FAF7F2]"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#A88462]">
          {mode === 'get-started' ? 'Begin Prototype Experience' : 'Digital Companion Portal Access'}
        </p>
        <h2 id="auth-modal-title" className="mt-2 font-serif text-3xl font-medium text-[#FAF7F2]">
          Verify with Demo OTP
        </h2>
        <p className="mt-1.5 text-sm text-[#D5C4AE]">
          All profiles and health metrics in this interactive demo are fictional prototype data stored locally in your browser.
        </p>

        {/* Role Selector */}
        <div className="mt-6">
          <span className="block text-xs font-medium text-[#A88462]">Choose Portal Role</span>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {DEMO_ROLES.map((item) => (
              <button
                key={item.role}
                type="button"
                onClick={() => {
                  setSelectedRole(item.role);
                  setPhone(item.phone);
                  setError(null);
                }}
                className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                  selectedRole === item.role
                    ? 'border-[#E0B589] bg-[#6B4A2E]/45 text-[#FAF7F2]'
                    : 'border-white/12 bg-white/[0.04] text-[#D5C4AE] hover:bg-white/[0.08]'
                }`}
              >
                {item.title.replace(' Portal', '')}
              </button>
            ))}
          </div>
        </div>

        {/* OTP Flow Form */}
        {step === 'phone' ? (
          <form onSubmit={handleRequestOtp} className="mt-5 space-y-4">
            <div>
              <label htmlFor="aurelia-mobile" className="block text-xs font-medium text-[#D5C4AE]">
                Mobile Number
              </label>
              <div className="relative mt-1.5">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A88462]" />
                <input
                  id="aurelia-mobile"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (415) 555-0192"
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#120C09] pl-10 pr-4 text-sm text-[#FAF7F2] placeholder:text-[#A88462]/60 focus:border-[#E0B589] focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-amber-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E0B589] via-[#C69767] to-[#A88462] text-sm font-semibold text-[#120C09] hover:brightness-105 transition-all"
            >
              <span>Send Demo OTP</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
            <div className="flex items-center justify-between text-xs text-[#D5C4AE]">
              <span>
                Code sent to <strong className="font-mono text-[#FAF7F2]">{phone}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setStep('phone');
                  setError(null);
                }}
                className="text-[#E0B589] underline underline-offset-4 hover:text-[#FAF7F2]"
              >
                Change
              </button>
            </div>

            <div>
              <label htmlFor="aurelia-otp" className="block text-xs font-medium text-[#D5C4AE]">
                6-Digit Verification Code{' '}
                <span className="font-mono text-[#E0B589]">(Demo OTP: {DEMO_OTP})</span>
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A88462]" />
                <input
                  id="aurelia-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 123456"
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#120C09] pl-10 pr-4 font-mono text-sm tracking-[0.28em] text-[#FAF7F2] placeholder:tracking-normal placeholder:text-[#A88462]/60 focus:border-[#E0B589] focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-amber-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E0B589] via-[#C69767] to-[#A88462] text-sm font-semibold text-[#120C09] hover:brightness-105 transition-all"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Verify &amp; Enter Portal</span>
            </button>
          </form>
        )}

        {/* 1-Click Demo Role Buttons */}
        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="text-xs font-medium text-[#A88462]">Or jump in with 1-click demo access</p>
          <div className="mt-3 space-y-2">
            {DEMO_ROLES.map((preset) => (
              <button
                key={preset.role}
                type="button"
                onClick={() => handleOneClickDemo(preset)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-left transition-colors hover:border-[#E0B589]/45 hover:bg-white/[0.08]"
              >
                <div>
                  <p className="text-xs font-semibold text-[#FAF7F2]">{preset.title}</p>
                  <p className="text-[11px] text-[#A88462]">{preset.detail}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#E0B589]" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

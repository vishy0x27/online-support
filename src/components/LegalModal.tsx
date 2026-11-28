import { ShieldCheck, X } from 'lucide-react';
import type { LegalTopic } from '../types/aurelia';

interface LegalModalProps {
  topic: LegalTopic | null;
  onClose: () => void;
}

const LEGAL_COPY: Record<LegalTopic, { title: string; subtitle: string; body: string[] }> = {
  privacy: {
    title: 'Sovereign Privacy Architecture',
    subtitle: 'Consent-first by design · Local prototype storage only',
    body: [
      'Digital Companion is built around a strict senior-owned consent model. Every category of daily care information—vitals, medication adherence, and clinical appointments—is governed by explicit toggles inside the Senior Privacy Dock.',
      'Family members and invited relatives cannot override or bypass paused permissions. When a senior pauses a category, family portals immediately replace those readings with a quiet, respectful notice.',
      'In this interactive prototype, all profiles, vitals, and audit logs are fictional sample records stored solely in your browser localStorage. No personal health information is transmitted to external servers.',
    ],
  },
  terms: {
    title: 'Prototype Terms of Use',
    subtitle: 'Interactive product demonstration',
    body: [
      'This Digital Companion web experience is a self-contained functional prototype illustrating connected workflows between Senior Citizens, Adult Family Members, and Geriatric Clinics.',
      'Demo authentication uses a simulated verification code (123456) and pre-populated fictional personas (Margaret Vance, Julian Vance, and Dr. Priya Kapoor). You may reset all demo records at any time.',
    ],
  },
  medical: {
    title: 'Medical & Emergency Disclaimer',
    subtitle: 'Not a clinical diagnostic device',
    body: [
      'Digital Companion is presented here as a luxury elder-care prototype and is not a certified medical device, clinical diagnostic system, or real emergency dispatch service.',
      'All vital readings (such as Heart Rate, Blood Pressure, and Sleep duration), patient identifiers (AUR-408, AUR-409, AUR-412), and the Emergency SOS workflow are simulated for demonstration purposes only. In a real medical emergency, always contact local emergency services immediately.',
    ],
  },
};

export function LegalModal({ topic, onClose }: LegalModalProps) {
  if (!topic) return null;
  const content = LEGAL_COPY[topic];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#120C09]/80 p-4 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-3xl border border-[#E0B589]/25 bg-[#1A120E] p-6 sm:p-8 text-[#FAF7F2] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close legal notice"
          className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[#D5C4AE] hover:bg-white/10 hover:text-[#FAF7F2]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#E0B589]">
          <ShieldCheck className="h-4 w-4" />
          <span>{content.subtitle}</span>
        </div>
        <h2 id="legal-modal-title" className="mt-2 font-serif text-3xl font-medium text-[#FAF7F2]">
          {content.title}
        </h2>
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#D5C4AE]">
          {content.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center rounded-full bg-gradient-to-r from-[#E0B589] to-[#A88462] px-6 text-xs font-semibold text-[#120C09]"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
}

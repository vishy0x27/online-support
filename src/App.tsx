import { useEffect, useReducer, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { ClinicDashboard } from './components/ClinicDashboard';
import { FamilyDashboard } from './components/FamilyDashboard';
import { LandingPage } from './components/LandingPage';
import { LegalModal } from './components/LegalModal';
import { Navbar } from './components/Navbar';
import { SeniorDashboard } from './components/SeniorDashboard';
import {
  aureliaReducer,
  loadPersistedState,
  savePersistedState,
} from './lib/careStore';
import type { LegalTopic, PortalView, UserRole } from './types/aurelia';

export default function App() {
  const [state, dispatch] = useReducer(aureliaReducer, undefined, loadPersistedState);
  const [activePortal, setActivePortal] = useState<PortalView>('landing');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'get-started'>('signin');
  const [legalTopic, setLegalTopic] = useState<LegalTopic | null>(null);

  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  const handleSelectPortal = (portal: PortalView, sectionId?: string) => {
    setActivePortal(portal);
    window.requestAnimationFrame(() => {
      if (sectionId && sectionId !== 'top') {
        const target = document.getElementById(sectionId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const handleOpenAuth = (mode: 'signin' | 'get-started' = 'signin') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthenticated = (
    role: UserRole,
    name: string,
    phone: string,
    targetPortal: PortalView
  ) => {
    dispatch({ type: 'SIGN_IN', role, name, phone });
    setAuthModalOpen(false);
    handleSelectPortal(targetPortal);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1A120E]">
      <Navbar
        activePortal={activePortal}
        session={state.session}
        onSelectPortal={handleSelectPortal}
        onOpenAuth={handleOpenAuth}
        onSignOut={() => dispatch({ type: 'SIGN_OUT' })}
      />

      <main>
        {activePortal === 'landing' && (
          <LandingPage
            state={state}
            onIncrementHeart={() => dispatch({ type: 'INCREMENT_HEART' })}
            onToggleMedication={(id) => dispatch({ type: 'TOGGLE_MEDICATION', id })}
            onSelectPortal={handleSelectPortal}
            onOpenAuth={handleOpenAuth}
            onOpenLegal={(topic) => setLegalTopic(topic)}
          />
        )}

        {activePortal === 'senior' && (
          <SeniorDashboard
            state={state}
            onToggleMedication={(id) => dispatch({ type: 'TOGGLE_MEDICATION', id })}
            onAddHydration={(delta) => dispatch({ type: 'ADD_HYDRATION', delta })}
            onAddSteps={(delta) => dispatch({ type: 'ADD_STEPS', delta })}
            onSetWellnessStatus={(status) => dispatch({ type: 'SET_WELLNESS_STATUS', status })}
            onTogglePermission={(key) => dispatch({ type: 'TOGGLE_PERMISSION', key })}
            onTriggerSos={() => dispatch({ type: 'TRIGGER_SOS' })}
            onCancelSos={() => dispatch({ type: 'CANCEL_SOS' })}
            onSelectPortal={handleSelectPortal}
          />
        )}

        {activePortal === 'family' && (
          <FamilyDashboard
            state={state}
            onIncrementHeart={() => dispatch({ type: 'INCREMENT_HEART', actor: 'Rohan Sharma' })}
            onBookAppointment={(appointment) =>
              dispatch({
                type: 'ADD_APPOINTMENT',
                appointment,
                actor: 'Rohan Sharma (Family)',
                role: 'family',
              })
            }
            onSelectPortal={handleSelectPortal}
          />
        )}

        {activePortal === 'clinic' && (
          <ClinicDashboard
            state={state}
            onUpdateVitals={(payload) => dispatch({ type: 'UPDATE_PATIENT_VITALS', ...payload })}
            onAddAppointment={(appointment) =>
              dispatch({
                type: 'ADD_APPOINTMENT',
                appointment,
                actor: 'Dr. Priya Kapoor, MD',
                role: 'clinic',
              })
            }
            onUpdateAppointmentStatus={(id, status) =>
              dispatch({ type: 'UPDATE_APPOINTMENT_STATUS', id, status })
            }
            onSelectPortal={handleSelectPortal}
          />
        )}
      </main>

      {/* Quiet Portal Sub-Footer when viewing dashboards */}
      {activePortal !== 'landing' && (
        <footer className="border-t border-[#D5C4AE]/65 bg-[#120C09] py-6 text-xs text-[#A88462]">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-5 sm:flex-row sm:items-center sm:px-8">
            <span>
              Digital Companion · Fictional Prototype Data · Stored locally in browser state
            </span>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => handleSelectPortal('landing')}
                className="text-[#D5C4AE] hover:text-[#E0B589] transition-colors"
              >
                Back to Landing
              </button>
              <button
                type="button"
                onClick={() => setLegalTopic('medical')}
                className="text-[#D5C4AE] hover:text-[#E0B589] transition-colors"
              >
                Medical Disclaimer
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'RESET_DEMO' })}
                className="text-[#E0B589] hover:text-[#FAF7F2] transition-colors"
              >
                Reset Prototype Data
              </button>
            </div>
          </div>
          <p className="mt-4 border-t border-white/10 pt-4 text-center text-xs tracking-wide text-[#D5C4AE]/80">
            made with love by Vishesh
          </p>
        </footer>
      )}

      <AuthModal
        isOpen={authModalOpen}
        mode={authMode}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />

      <LegalModal topic={legalTopic} onClose={() => setLegalTopic(null)} />
    </div>
  );
}

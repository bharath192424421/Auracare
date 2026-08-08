import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usePatients } from '../../context/PatientContext';
import {
  Sparkles,
  Menu,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Mail,
  LogOut,
  User,
  ShieldCheck,
  RefreshCw,
  Sliders,
  Database,
  Smile
} from 'lucide-react';
import { isConfigured } from '../../firebase.js';

interface NavbarProps {
  onToggleSidebar: () => void;
  activeTab: string;
  onNavigate: (route: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar, activeTab, onNavigate }) => {
  const { userProfile, emailVerified, logout, resendVerificationEmail, simulateVerifyEmail, isDemoUser } = useAuth();
  const { addToast, assessments } = usePatients();
  const [resending, setResending] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const handleResend = async () => {
    setResending(true);
    try {
      await resendVerificationEmail();
      addToast('success', 'Verification Sent', 'Please check your email inbox to verify your account.');
    } catch (e: any) {
      addToast('info', 'Demo Mode Verification', 'Click "Verify for Demo" below to simulate verification immediately.');
    } finally {
      setResending(false);
    }
  };

  const roleColors = {
    DENTIST: 'bg-teal-100 text-teal-800 border-teal-300',
    PARENT: 'bg-cyan-100 text-cyan-800 border-cyan-300'
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 shadow-md">
      {/* Top Banner if Email Unverified */}
      {!emailVerified && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs md:text-sm font-medium flex flex-wrap items-center justify-between gap-2 shadow-inner">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              <strong>Email Verification Required:</strong> Please verify your email to access full assessment features.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleResend}
              disabled={resending}
              className="px-2.5 py-1 bg-slate-900 text-amber-300 hover:bg-slate-950 rounded font-semibold text-xs transition-colors flex items-center gap-1"
            >
              <Mail className="w-3.5 h-3.5" />
              {resending ? 'Sending...' : 'Resend Verification Email'}
            </button>
            <button
              onClick={simulateVerifyEmail}
              className="px-2.5 py-1 bg-amber-700 hover:bg-amber-800 text-white rounded font-semibold text-xs transition-colors flex items-center gap-1 border border-amber-400"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-200" />
              Verify for Demo
            </button>
          </div>
        </div>
      )}

      <div className="px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors md:hidden"
            aria-label="Toggle navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div
            onClick={() => onNavigate('/dashboard')}
            className="flex items-center gap-2.5 cursor-pointer group select-none"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-500 to-cyan-400 flex items-center justify-center text-slate-950 shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform font-black">
              <Smile className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-white text-lg tracking-tight">PediPredict AI</span>
                <span className="text-[10px] bg-teal-500/20 text-teal-300 font-bold px-1.5 py-0.5 rounded border border-teal-500/40 uppercase tracking-wider">
                  Sync
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium hidden sm:block">
                Pediatric Cooperation & Anxiety Predictor
              </p>
            </div>
          </div>
        </div>

        {/* Right Nav Actions */}
        <div className="flex items-center gap-3">
          {/* Firestore Sync Badge */}
          <button
            onClick={() => onNavigate('/settings')}
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
              isConfigured
                ? 'bg-teal-950 text-teal-300 border-teal-700/60 hover:bg-teal-900'
                : 'bg-amber-950 text-amber-300 border-amber-700/60 hover:bg-amber-900'
            }`}
            title="Click to view Firebase Sync Settings"
          >
            <Database className="w-3.5 h-3.5" />
            <span>{isConfigured ? 'Firestore Synced' : 'Demo Sync Active'}</span>
          </button>

          {/* Notifications button */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg relative transition-colors"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-teal-400 rounded-full ring-2 ring-slate-900"></span>
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-slate-900 text-slate-100 rounded-xl shadow-2xl border border-slate-800 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-4 py-2 border-b border-slate-800 flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-teal-400">Live Pediatric Activity</h4>
                  <span className="text-[11px] text-cyan-400 font-semibold">Real-time</span>
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-slate-800 text-xs">
                  {assessments.length === 0 ? (
                    <div className="p-4 text-center text-slate-400 text-xs">
                      No activity recorded yet.
                    </div>
                  ) : (
                    assessments.slice(0, 5).map((a) => (
                      <div key={a.id} className="p-3 hover:bg-slate-800/60 transition-colors">
                        <div className="flex items-center justify-between font-semibold text-white">
                          <span>{a.patientName || 'Patient Assessment'}</span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(a.date || a.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-slate-400 mt-0.5">
                          Frankl Class {a.franklRating}. Anxiety score: {a.anxietyScore}/100.
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Pill */}
          {userProfile && (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-teal-500 to-cyan-500 flex items-center justify-center text-slate-950 text-xs font-bold uppercase shadow-xs">
                {userProfile.displayName ? userProfile.displayName.charAt(0) : 'U'}
              </div>
              <div className="hidden lg:block text-left">
                <div className="text-xs font-bold text-white leading-tight">
                  {userProfile.displayName || 'Pediatric Specialist'}
                </div>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className={`text-[10px] uppercase font-bold px-1.5 py-0.2 rounded border ${roleColors[userProfile.role] || roleColors.DENTIST}`}>
                    {userProfile.role === 'DENTIST' ? 'Dentist' : 'Parent'}
                  </span>
                </div>
              </div>

              <button
                onClick={logout}
                className="px-2.5 py-1.5 text-slate-300 hover:text-rose-400 hover:bg-slate-800/80 rounded-lg transition-colors ml-1 flex items-center gap-1.5 border border-slate-800 hover:border-rose-900/50"
                title="Sign Out of Account"
              >
                <LogOut className="w-4 h-4 text-rose-400" />
                <span className="hidden sm:inline text-xs font-semibold">Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

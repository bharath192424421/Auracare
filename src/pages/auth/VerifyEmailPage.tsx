import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usePatients } from '../../context/PatientContext';
import { Mail, CheckCircle2, RefreshCw, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';

interface VerifyEmailPageProps {
  onNavigate: (route: string) => void;
}

export const VerifyEmailPage: React.FC<VerifyEmailPageProps> = ({ onNavigate }) => {
  const { user, emailVerified, resendVerificationEmail, simulateVerifyEmail } = useAuth();
  const { addToast } = usePatients();
  const [resending, setResending] = useState(false);

  const handleResend = async () => {
    setResending(true);
    try {
      await resendVerificationEmail();
      addToast('success', 'Email Sent', 'Verification link sent to your registered email address.');
    } catch (e: any) {
      addToast('info', 'Demo Notice', 'Use "Simulate Verification" below if running without SMTP backend.');
    } finally {
      setResending(false);
    }
  };

  const handleSimulate = () => {
    simulateVerifyEmail();
    addToast('success', 'Email Verified', 'Email status verified successfully!');
    onNavigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center px-4 py-12 relative">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl text-center space-y-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 mx-auto">
          <Mail className="w-8 h-8" />
        </div>

        <div>
          <h1 className="text-xl font-extrabold text-white">Please Verify Your Email</h1>
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
            We sent a verification link to{' '}
            <strong className="text-slate-200">{user?.email || 'your registered email'}</strong>.
            Please verify your email to access protected clinical records & assessments.
          </p>
        </div>

        {emailVerified ? (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs space-y-3">
            <div className="flex items-center justify-center gap-2 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              <span>Email Verified!</span>
            </div>
            <button
              onClick={() => onNavigate('/dashboard')}
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <span>Continue to Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-3 pt-2">
            <button
              onClick={handleResend}
              disabled={resending}
              className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl border border-slate-700 transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${resending ? 'animate-spin' : ''}`} />
              <span>{resending ? 'Sending Email...' : 'Resend Verification Email'}</span>
            </button>

            <button
              onClick={handleSimulate}
              className="w-full py-3 px-4 bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-400 hover:to-teal-400 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Simulate Email Verification (Demo Mode)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

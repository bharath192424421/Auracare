import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usePatients } from '../../context/PatientContext';
import { Smile, Mail, Lock, LogIn, Shield, Eye, EyeOff, Stethoscope, HeartHandshake } from 'lucide-react';
import { UserRole } from '../../types';

interface LoginPageProps {
  onNavigate: (route: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { login, loginAsDemoRole } = useAuth();
  const { addToast } = usePatients();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');

    try {
      await login(email, password);
      addToast('success', 'Welcome Back', 'Logged in to PediPredict AI Platform.');
      onNavigate('/dashboard');
    } catch (err: any) {
      console.warn("Login notice:", err);
      setErrorMsg(err.message || 'Invalid email or password. You can also use Quick Demo Mode below.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = (role: UserRole) => {
    loginAsDemoRole(role);
    addToast('success', `Demo Session Activated`, `Logged in as ${role === 'DENTIST' ? 'Pediatric Dentist' : 'Parent/Guardian'}`);
    onNavigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10">
        {/* Header Logo */}
        <div className="text-center space-y-3 mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-teal-500 to-cyan-400 text-slate-950 shadow-lg shadow-teal-500/25 mb-1 font-black">
            <Smile className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">PediPredict AI</h1>
            <p className="text-xs text-teal-300 font-medium mt-1">
              Pediatric Cooperation Predictor & Anxiety Scan
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-6 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dentist@pedipredict.ai"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-colors"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Password
              </label>
              <button
                type="button"
                onClick={() => onNavigate('/forgot-password')}
                className="text-xs text-teal-400 hover:text-teal-300 font-medium"
              >
                Forgot?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-colors"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-extrabold text-sm rounded-xl shadow-lg shadow-teal-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {submitting ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Sign In to PediPredict AI</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-slate-800 text-center">
          <p className="text-xs text-slate-400 mb-4">
            Don't have an account?{' '}
            <button
              onClick={() => onNavigate('/register')}
              className="text-teal-400 font-bold hover:underline"
            >
              Create Account
            </button>
          </p>

          {/* Quick Demo Access Buttons */}
          <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800/80 text-left space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <span>Instant Demo Access</span>
              <span className="text-teal-400 flex items-center gap-1">
                <Shield className="w-3 h-3" /> Ready
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleDemoLogin('DENTIST')}
                className="py-2 px-3 bg-teal-950/70 hover:bg-teal-900/80 border border-teal-700/60 rounded-xl text-teal-300 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <Stethoscope className="w-4 h-4 text-teal-400" />
                <span>Dentist / Clinic</span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('PARENT')}
                className="py-2 px-3 bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-700/60 rounded-xl text-cyan-300 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <HeartHandshake className="w-4 h-4 text-cyan-400" />
                <span>Parent / Guardian</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

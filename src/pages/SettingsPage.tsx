import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { usePatients } from '../context/PatientContext';
import { defaultFirebaseConfig, getStoredFirebaseConfig, isConfigured } from '../firebase.js';
import {
  User,
  Database,
  Save,
  RefreshCw,
  Copy,
  Check,
  Stethoscope,
  HeartHandshake,
  Sparkles
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { userProfile, isDemoUser } = useAuth();
  const { addToast } = usePatients();

  // Firebase Config Form state
  const stored = getStoredFirebaseConfig();
  const [apiKey, setApiKey] = useState(stored.apiKey || '');
  const [authDomain, setAuthDomain] = useState(stored.authDomain || '');
  const [projectId, setProjectId] = useState(stored.projectId || '');
  const [storageBucket, setStorageBucket] = useState(stored.storageBucket || '');
  const [messagingSenderId, setMessagingSenderId] = useState(stored.messagingSenderId || '');
  const [appId, setAppId] = useState(stored.appId || '');

  // Gemini API Key state
  const [geminiKey, setGeminiKey] = useState(localStorage.getItem('pedipredict_gemini_key') || '');

  const [copied, setCopied] = useState(false);

  const handleSaveFirebaseConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const configToSave = {
      apiKey: apiKey.trim(),
      authDomain: authDomain.trim(),
      projectId: projectId.trim(),
      storageBucket: storageBucket.trim(),
      messagingSenderId: messagingSenderId.trim(),
      appId: appId.trim()
    };

    localStorage.setItem('pedipredict_firebase_config', JSON.stringify(configToSave));
    addToast('success', 'Firebase Credentials Updated', 'Re-initializing Firebase SDK with new credentials...');
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  const handleResetToDefault = () => {
    localStorage.removeItem('pedipredict_firebase_config');
    setApiKey(defaultFirebaseConfig.apiKey);
    setAuthDomain(defaultFirebaseConfig.authDomain);
    setProjectId(defaultFirebaseConfig.projectId);
    setStorageBucket(defaultFirebaseConfig.storageBucket);
    setMessagingSenderId(defaultFirebaseConfig.messagingSenderId);
    setAppId(defaultFirebaseConfig.appId);
    addToast('info', 'Reset Config', 'Reset to default credentials.');
  };

  const copyBlueprintJson = () => {
    const jsonStr = JSON.stringify(stored, null, 2);
    navigator.clipboard.writeText(jsonStr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveGeminiKey = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('pedipredict_gemini_key', geminiKey.trim());
    addToast('success', 'Gemini Key Saved', 'Gemini AI API Key has been saved to your local session.');
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">System & Profile Settings</h1>
        <p className="text-xs text-slate-500 mt-1">
          Manage user profile role and Firebase backend/Gemini API integration credentials
        </p>
      </div>

      {/* User Profile Summary */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
          <User className="w-4 h-4 text-teal-600" />
          <span>User Profile & Role Info</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 font-bold block uppercase">Name</span>
            <span className="font-bold text-slate-900 text-sm">{userProfile?.displayName || 'User'}</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 font-bold block uppercase">Email</span>
            <span className="font-bold text-slate-900 text-sm">{userProfile?.email || 'N/A'}</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 font-bold block uppercase">Role</span>
            <span className="font-bold text-teal-700 text-sm flex items-center gap-1 mt-0.5">
              {userProfile?.role === 'DENTIST' ? (
                <>
                  <Stethoscope className="w-3.5 h-3.5 text-teal-600" /> Pediatric Dentist
                </>
              ) : (
                <>
                  <HeartHandshake className="w-3.5 h-3.5 text-cyan-600" /> Parent / Guardian
                </>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Gemini AI Integration */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Sparkles className="w-5 h-5 text-teal-600" />
            <span>Gemini AI Configuration</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Configure your custom Gemini API key to enable fully dynamic pediatric behavior recommendations and dentist assistant chat.
          </p>
        </div>

        <form onSubmit={handleSaveGeminiKey} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Gemini API Key
            </label>
            <input
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-none focus:border-teal-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-between border-t border-slate-100">
            <span className="text-[10px] text-slate-400 font-bold">
              {geminiKey ? 'Custom Gemini Key Saved' : 'No Gemini Key saved (using client-side dynamic simulator)'}
            </span>

            <button
              type="submit"
              className="px-5 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Gemini Key</span>
            </button>
          </div>
        </form>
      </div>

      {/* Firebase Backend Integration Manager */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-5 h-5 text-teal-600" />
              <span>Firebase Project Configuration</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Firebase configuration keys for live Firestore database synchronization.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
              isConfigured
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}>
              {isConfigured ? 'Live Firebase Connected' : 'Demo Credentials'}
            </span>
          </div>
        </div>

        <form onSubmit={handleSaveFirebaseConfig} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                apiKey
              </label>
              <input
                type="text"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-none focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                authDomain
              </label>
              <input
                type="text"
                value={authDomain}
                onChange={(e) => setAuthDomain(e.target.value)}
                placeholder="pedipredict.firebaseapp.com"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-none focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                projectId
              </label>
              <input
                type="text"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                placeholder="pedipredict"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-none focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                storageBucket
              </label>
              <input
                type="text"
                value={storageBucket}
                onChange={(e) => setStorageBucket(e.target.value)}
                placeholder="pedipredict.appspot.com"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-none focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                messagingSenderId
              </label>
              <input
                type="text"
                value={apiKey ? messagingSenderId : ''}
                onChange={(e) => setMessagingSenderId(e.target.value)}
                placeholder="1029384756"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-none focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                appId
              </label>
              <input
                type="text"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                placeholder="1:1029384756:web:abcdef..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleResetToDefault}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Credentials</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={copyBlueprintJson}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied JSON!' : 'Copy Config JSON'}</span>
              </button>

              <button
                type="submit"
                className="px-5 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>Save Credentials & Reload</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

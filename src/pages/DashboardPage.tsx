import React from 'react';
import { usePatients } from '../context/PatientContext';
import { useAuth } from '../context/AuthContext';
import { RiskBadge } from '../components/common/RiskBadge';
import {
  Users,
  AlertTriangle,
  Brain,
  Activity,
  PlusCircle,
  Camera,
  ArrowRight,
  TrendingUp,
  ChevronRight,
  ShieldAlert,
  Sparkles,
  Smile,
  Bot,
  FileCheck2,
  HeartHandshake,
  Stethoscope
} from 'lucide-react';

interface DashboardPageProps {
  onNavigate: (route: string) => void;
  onSelectPatient: (patientId: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate, onSelectPatient }) => {
  const { patients, assessments } = usePatients();
  const { userProfile } = useAuth();

  const isParent = userProfile?.role === 'PARENT';

  const totalPatients = patients.length;
  const highRiskPatients = patients.filter((p) => p.riskLevel === 'High');
  const mediumRiskPatients = patients.filter((p) => p.riskLevel === 'Medium');

  // Frankl Scale breakdown
  const frankl1 = assessments.filter((a) => a.franklRating === 1).length;
  const frankl2 = assessments.filter((a) => a.franklRating === 2).length;
  const frankl3 = assessments.filter((a) => a.franklRating === 3).length;
  const frankl4 = assessments.filter((a) => a.franklRating === 4).length;

  const mismatchesCount = assessments.filter((a) => a.isMismatch).length;

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-teal-500/10 to-transparent pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>PediPredict AI Platform</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Welcome, {userProfile?.displayName || (isParent ? 'Parent' : 'Pediatric Dentist')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              {isParent
                ? "Track your child's dental anxiety history, prepare for upcoming visits, and consult the AI Pediatric Dental Assistant."
                : 'Predict child cooperation, assess dental anxiety with 3-question screening & facial scan, and review Frankl Behavior Ratings.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('/assessment')}
              className="px-4 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-teal-500/25 flex items-center gap-2 transition-all hover:scale-[1.02]"
            >
              <Brain className="w-4 h-4" />
              <span>Start AI Assessment</span>
            </button>

            <button
              onClick={() => onNavigate('/emotion-scan')}
              className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-teal-300 font-bold text-xs sm:text-sm rounded-xl border border-slate-700 flex items-center gap-2 transition-all"
            >
              <Camera className="w-4 h-4" />
              <span>Facial Scan</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Children/Patients */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {isParent ? 'My Children' : 'Total Patients'}
            </span>
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{totalPatients}</span>
            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> Synced
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Firestore Realtime Collection</p>
        </div>

        {/* High Risk Cases */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600">High Anxiety Cases</span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-rose-600">{highRiskPatients.length}</span>
            <span className="text-xs font-medium text-slate-500">Frankl 1/2 History</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Requires behavior management</p>
        </div>

        {/* Total Assessments */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Assessments Completed</span>
            <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
              <Brain className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{assessments.length}</span>
            <span className="text-xs font-medium text-amber-600">{mismatchesCount} Masked</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Questionnaire + Emotion Scan</p>
        </div>

        {/* Frankl Scale Class 1 & 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Frankl 1/2 (Negative)</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Smile className="w-5 h-5 rotate-180" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{frankl1 + frankl2}</span>
            <span className="text-xs text-slate-500 font-semibold">of {assessments.length}</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Definitely/Slightly Negative</p>
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Patient Roster / Watchlist */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-teal-600" />
                <span>Pediatric Patient Directory</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Children registered for pediatric dental assessments</p>
            </div>
            <button
              onClick={() => onNavigate('/patients')}
              className="text-xs text-teal-600 font-bold hover:text-teal-700 flex items-center gap-1"
            >
              <span>View Directory</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {patients.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs">
                No patients registered yet. Click "Add Patient" to register a child.
              </div>
            ) : (
              patients.slice(0, 5).map((patient) => (
                <div
                  key={patient.id}
                  onClick={() => onSelectPatient(patient.id)}
                  className="py-3.5 flex items-center justify-between hover:bg-slate-50/80 px-2 rounded-xl transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-teal-100 font-black text-teal-800 flex items-center justify-center text-sm shrink-0 border border-teal-200">
                      {patient.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 text-sm group-hover:text-teal-600 transition-colors truncate">
                        {patient.name}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {patient.age} yrs • {patient.gender} • {patient.notes || 'No notes'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <RiskBadge level={patient.riskLevel || 'Low'} size="sm" />
                    <button className="p-1.5 text-slate-400 group-hover:text-teal-600 rounded-lg">
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Assistant Callout & Recent Feed */}
        <div className="space-y-6">
          {/* AI Assistant Banner */}
          <div className="bg-gradient-to-br from-teal-900 to-cyan-900 text-white rounded-3xl p-5 border border-teal-800 shadow-md space-y-3">
            <div className="flex items-center gap-2">
              <Bot className="w-6 h-6 text-teal-300" />
              <h3 className="font-bold text-sm">AI Behavior Guidance Assistant</h3>
            </div>
            <p className="text-xs text-teal-100 leading-relaxed">
              Ask AI Assistant for pediatric dental behavior techniques, Tell-Show-Do phrasing, or Nitrous Oxide sedation protocols.
            </p>
            <button
              onClick={() => onNavigate('/assistant')}
              className="w-full py-2.5 bg-teal-400 hover:bg-teal-300 text-slate-950 font-black text-xs rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
            >
              <span>Launch AI Assistant</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { usePatients } from '../context/PatientContext';
import { useAuth } from '../context/AuthContext';
import { RiskBadge } from '../components/common/RiskBadge';
import {
  ArrowLeft,
  Calendar,
  UserCheck,
  Brain,
  Activity,
  AlertTriangle,
  Clock,
  Camera,
  Send,
  MessageSquare,
  FileText,
  Smile,
  Sparkles,
  Stethoscope
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface PatientDetailPageProps {
  patientId: string;
  onBack: () => void;
  onNavigateToAssessment: (patientId: string) => void;
}

export const PatientDetailPage: React.FC<PatientDetailPageProps> = ({
  patientId,
  onBack,
  onNavigateToAssessment
}) => {
  const { getPatientById, getPatientAssessments, chatMessages, sendMessage } = usePatients();
  const { userProfile } = useAuth();

  const patient = getPatientById(patientId);
  const assessments = getPatientAssessments(patientId);

  const [messageText, setMessageText] = useState('');

  if (!patient) {
    return (
      <div className="p-8 max-w-4xl mx-auto text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800">Child Record Not Found</h2>
        <p className="text-xs text-slate-500">The requested child record could not be retrieved from Firestore.</p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
        >
          Return to Patients
        </button>
      </div>
    );
  }

  // Filter chat notes for this patient
  const patientChat = chatMessages.filter(
    (m) => m.receiverId === patient.id || m.senderId === patient.id
  );

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    await sendMessage(
      patient.id,
      messageText,
      userProfile?.displayName || 'Clinical Note'
    );
    setMessageText('');
  };

  // Prepare chart data for Anxiety score over time
  const chartData = assessments
    .map((a) => ({
      date: new Date(a.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      anxietyScore: a.anxietyScore,
      frankl: a.franklRating
    }))
    .reverse();

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Header & Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Children</span>
        </button>

        <button
          onClick={() => onNavigateToAssessment(patient.id)}
          className="px-4 py-2.5 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-black text-xs rounded-xl shadow-md flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <Brain className="w-4 h-4" />
          <span>Run AI Assessment for {patient.name.split(' ')[0]}</span>
        </button>
      </div>

      {/* Patient Profile Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-teal-500 to-cyan-400 text-slate-950 font-black text-2xl flex items-center justify-center shadow-lg shadow-teal-500/20 shrink-0">
              {patient.name.charAt(0)}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">{patient.name}</h1>
                <RiskBadge level={patient.riskLevel || 'Medium'} size="md" />
              </div>
              <p className="text-xs text-slate-500">
                {patient.age} years old • {patient.gender} • Child Record ID: <code className="text-slate-700 font-bold">{patient.id}</code>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Parent ID</span>
              <span className="font-bold text-slate-800">{patient.parentId || 'Self / Guardian'}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Dentist ID / Owner</span>
              <span className="font-bold text-slate-800">{patient.dentistId || userProfile?.email || 'Assigned Dentist'}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Last Assessment</span>
              <span className="font-bold text-slate-800">
                {patient.lastAssessmentDate ? new Date(patient.lastAssessmentDate).toLocaleDateString() : 'None'}
              </span>
            </div>
          </div>
        </div>

        {/* Behavioral History Box */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-teal-600" />
            <span>Behavioral & Dental History Notes</span>
          </h3>
          <p className="text-xs text-slate-700 leading-relaxed bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/60">
            {patient.notes || 'No baseline notes recorded for this child.'}
          </p>
        </div>
      </div>

      {/* Analytics & Past Assessment Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Past Assessment History */}
        <div className="lg:col-span-2 space-y-6">
          {/* Score Trend Chart */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-teal-600" />
                  <span>Anxiety Score Progress Trend</span>
                </h3>
                <p className="text-xs text-slate-500">Historical anxiety score trajectory across dental visits</p>
              </div>
            </div>

            {chartData.length > 0 ? (
              <div className="h-56 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                    <Line type="monotone" dataKey="anxietyScore" stroke="#008080" strokeWidth={3} name="Anxiety Score" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-400">
                No prior assessments recorded for this child yet.
              </div>
            )}
          </div>

          {/* Assessment Logs Timeline */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Brain className="w-4 h-4 text-cyan-600" />
              <span>Assessment & Frankl Scale History</span>
            </h3>

            <div className="space-y-4">
              {assessments.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  No previous assessment entries found.
                </div>
              ) : (
                assessments.map((a) => (
                  <div key={a.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-900 text-sm">
                          Anxiety Score: {a.anxietyScore} / 100
                        </span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800">
                          Frankl Rating: Class {a.franklRating}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(a.date).toLocaleString()}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700">
                      <strong>Detected Emotion:</strong> {a.emotionDetected}
                    </p>

                    {/* Mismatch Alert Box if flagged */}
                    {a.isMismatch && (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 text-xs space-y-1">
                        <div className="font-bold flex items-center gap-1.5 text-amber-800">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>Facial Emotion & Questionnaire Mismatch (Masked Anxiety)</span>
                        </div>
                        <p className="text-[11px] text-amber-900 leading-relaxed">
                          Child reported low anxiety verbally/parent survey, but facial micro-expressions indicated tension.
                        </p>
                      </div>
                    )}

                    {a.notes && (
                      <div className="text-xs text-slate-600 italic bg-white p-2.5 rounded-xl border border-slate-200/60">
                        <strong>Clinical Recommendation:</strong> "{a.notes}"
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Real-time Patient Clinical Notes / Messaging */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between space-y-4 h-[600px]">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-teal-600" />
              <span>Real-Time Clinical Notes</span>
            </h3>
            <span className="text-[10px] bg-teal-100 text-teal-800 font-bold px-2 py-0.5 rounded-full">
              Firestore Live
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {patientChat.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-xs">
                No notes or messages logged for this child yet. Type a note below.
              </div>
            ) : (
              patientChat.map((msg) => (
                <div key={msg.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/60 text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-slate-800 text-[11px]">
                    <span>{msg.senderName}</span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">{msg.message}</p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSendChat} className="pt-2 border-t border-slate-100 flex gap-2">
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Log note for dentist / parent..."
              className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-teal-500"
            />
            <button
              type="submit"
              className="p-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl shadow-xs transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { usePatients } from '../context/PatientContext';
import {
  BarChart3,
  PieChart as PieIcon,
  Printer,
  FileText,
  X
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';

export const AnalyticsPage: React.FC = () => {
  const { patients, assessments } = usePatients();
  const [selectedReportPatient, setSelectedReportPatient] = useState<string>(
    patients.length > 0 ? patients[0].id : ''
  );
  const [showPrintModal, setShowPrintModal] = useState(false);

  React.useEffect(() => {
    if (!selectedReportPatient && patients.length > 0) {
      setSelectedReportPatient(patients[0].id);
    }
  }, [patients, selectedReportPatient]);

  // Risk Distribution Data
  const lowCount = patients.filter((p) => p.riskLevel === 'Low').length;
  const medCount = patients.filter((p) => p.riskLevel === 'Medium').length;
  const highCount = patients.filter((p) => p.riskLevel === 'High').length;

  const riskPieData = [
    { name: 'Low Risk', value: lowCount, color: '#10b981' },
    { name: 'Medium Risk', value: medCount, color: '#06b6d4' },
    { name: 'High Risk', value: highCount, color: '#ef4444' }
  ];

  // Frankl Behavior Scale Distribution
  const franklBins = [
    { class: 'Frankl 1 (Def. Neg)', count: assessments.filter((a) => a.franklRating === 1).length },
    { class: 'Frankl 2 (Sl. Neg)', count: assessments.filter((a) => a.franklRating === 2).length },
    { class: 'Frankl 3 (Sl. Pos)', count: assessments.filter((a) => a.franklRating === 3).length },
    { class: 'Frankl 4 (Def. Pos)', count: assessments.filter((a) => a.franklRating === 4).length }
  ];

  const reportPatient = patients.find((p) => p.id === selectedReportPatient);
  const reportAssessments = assessments.filter((a) => a.patientId === selectedReportPatient);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Pediatric Analytics & Clinical Reports</h1>
          <p className="text-xs text-slate-500 mt-1">
            Frankl rating distribution, child anxiety metrics, and printable clinical summaries
          </p>
        </div>

        <button
          onClick={() => setShowPrintModal(true)}
          className="px-4 py-2.5 bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-black text-xs rounded-xl shadow-md flex items-center gap-2 hover:brightness-110 transition-all self-start sm:self-auto"
        >
          <Printer className="w-4 h-4" />
          <span>Export Printable Child Report</span>
        </button>
      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Risk Level Distribution Pie Chart */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-teal-600" />
              <span>Anxiety Risk Tier Breakdown</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Distribution of pediatric patient baseline risk levels</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {riskPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                <Legend formatter={(value) => <span className="text-xs font-bold text-slate-700">{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Frankl Behavior Rating Bar Chart */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-600" />
              <span>Frankl Behavior Rating Distribution</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Assessment counts per Frankl rating class (1 to 4)</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={franklBins}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="class" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                <Bar dataKey="count" fill="#008080" radius={[8, 8, 0, 0]} name="Assessments" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Export Patient Report Modal */}
      {showPrintModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 print:hidden">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-teal-600" />
                <span>PediPredict AI Report Generator</span>
              </h3>
              <button
                onClick={() => setShowPrintModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Select Patient for Report */}
            <div className="space-y-2 print:hidden">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Select Child Profile
              </label>
              <select
                value={selectedReportPatient}
                onChange={(e) => setSelectedReportPatient(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-teal-500 font-bold"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.riskLevel || 'Medium'} Risk)
                  </option>
                ))}
              </select>
            </div>

            {/* Printable Document Preview Area */}
            {reportPatient ? (
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-5 print:bg-white print:p-0 print:border-none">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div>
                    <h2 className="text-xl font-black text-slate-900">PEDIPREDICT AI CLINICAL REPORT</h2>
                    <p className="text-xs text-slate-500">Pediatric Cooperation & Facial Emotion Summary</p>
                  </div>
                  <div className="text-right text-xs text-slate-400">
                    <div>Date: {new Date().toLocaleDateString()}</div>
                    <div>Record ID: {reportPatient.id}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block font-bold">Child Name</span>
                    <span className="font-bold text-slate-900 text-sm">{reportPatient.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-bold">Age & Gender</span>
                    <span className="font-bold text-slate-900 text-sm">{reportPatient.age} yrs / {reportPatient.gender}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-bold">Baseline Risk</span>
                    <span className="font-bold text-slate-900 text-sm">{reportPatient.riskLevel || 'Medium'} Risk</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-bold">Parent ID / Dentist ID</span>
                    <span className="font-bold text-slate-900 text-sm">{reportPatient.parentId} / {reportPatient.dentistId}</span>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-3 text-xs space-y-1">
                  <span className="text-slate-400 font-bold block">Behavioral Notes</span>
                  <p className="text-slate-700">{reportPatient.notes || 'None recorded'}</p>
                </div>

                <div className="border-t border-slate-200 pt-3 text-xs space-y-2">
                  <span className="text-slate-400 font-bold block">Assessment Logs ({reportAssessments.length})</span>
                  {reportAssessments.map((a) => (
                    <div key={a.id} className="p-2.5 bg-white rounded-xl border border-slate-200 space-y-1">
                      <div className="flex justify-between font-bold text-slate-800">
                        <span>Anxiety Score: {a.anxietyScore}/100</span>
                        <span>Frankl Class {a.franklRating}</span>
                        <span>{new Date(a.date).toLocaleDateString()}</span>
                      </div>
                      <p className="text-slate-600">{a.notes}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-400">Select a child profile to generate report</div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 print:hidden">
              <button
                onClick={() => setShowPrintModal(false)}
                className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl"
              >
                Close
              </button>
              <button
                onClick={handlePrint}
                className="px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-black text-xs rounded-xl shadow-md flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print Document</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

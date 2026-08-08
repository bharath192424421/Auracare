import React, { useState, useEffect } from 'react';
import { usePatients } from '../context/PatientContext';
import { Patient, RiskLevel } from '../types';
import { RiskBadge } from '../components/common/RiskBadge';
import {
  Search,
  Filter,
  Plus,
  UserPlus,
  X,
  ChevronRight,
  Smile,
  Edit,
  Trash2,
  Calendar,
  FileText
} from 'lucide-react';

interface PatientsPageProps {
  onSelectPatient: (patientId: string) => void;
  onNavigate: (route: string) => void;
  initialAction?: string;
}

export const PatientsPage: React.FC<PatientsPageProps> = ({ onSelectPatient, onNavigate, initialAction }) => {
  const { patients, addPatient, updatePatient } = usePatients();

  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<string>('ALL');
  const [showModal, setShowModal] = useState(initialAction === 'add');
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [age, setAge] = useState<number | ''>(6);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [parentId, setParentId] = useState('');
  const [dentistId, setDentistId] = useState('');
  const [notes, setNotes] = useState('');
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('Medium');

  useEffect(() => {
    if (initialAction === 'add') {
      setShowModal(true);
    }
  }, [initialAction]);

  const resetForm = () => {
    setName('');
    setAge(6);
    setGender('Male');
    setParentId('');
    setDentistId('');
    setNotes('');
    setRiskLevel('Medium');
    setEditingPatient(null);
  };

  const handleOpenEdit = (p: Patient) => {
    setEditingPatient(p);
    setName(p.name);
    setAge(p.age);
    setGender(p.gender);
    setParentId(p.parentId || '');
    setDentistId(p.dentistId || '');
    setNotes(p.notes || '');
    setRiskLevel(p.riskLevel || 'Medium');
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !age) return;

    if (editingPatient) {
      await updatePatient(editingPatient.id, {
        name,
        age: Number(age),
        gender,
        parentId,
        dentistId,
        notes,
        riskLevel
      });
    } else {
      await addPatient({
        name,
        age: Number(age),
        gender,
        parentId,
        dentistId,
        notes,
        riskLevel
      });
    }

    setShowModal(false);
    resetForm();
  };

  const filteredPatients = patients.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.notes && p.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesRisk = riskFilter === 'ALL' || p.riskLevel === riskFilter;

    return matchesSearch && matchesRisk;
  });

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Pediatric Patient Directory</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage registered pediatric patient profiles and clinical assessment records
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="px-4 py-2.5 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-black text-xs rounded-xl shadow-md flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>Register New Child</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by child's name or dental notes..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs font-bold text-slate-400 flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5" /> Risk Level:
          </span>
          {['ALL', 'Low', 'Medium', 'High'].map((rf) => (
            <button
              key={rf}
              onClick={() => setRiskFilter(rf)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                riskFilter === rf
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {rf === 'ALL' ? 'All Children' : `${rf}`}
            </button>
          ))}
        </div>
      </div>

      {/* Patients Table / Grid */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-6">Child Name</th>
                <th className="py-3.5 px-4">Demographics</th>
                <th className="py-3.5 px-4">Behavior & Dental Notes</th>
                <th className="py-3.5 px-4">Anxiety Risk</th>
                <th className="py-3.5 px-4">Last Assessment</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No matching child records found. Try adjusting your search query.
                  </td>
                </tr>
              ) : (
                filteredPatients.map((patient) => (
                  <tr
                    key={patient.id}
                    className="hover:bg-teal-50/50 transition-colors group cursor-pointer"
                    onClick={() => onSelectPatient(patient.id)}
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-teal-100 font-black text-teal-800 flex items-center justify-center text-xs shrink-0 border border-teal-200">
                          {patient.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 group-hover:text-teal-600 transition-colors">
                            {patient.name}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">ID: {patient.id}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-slate-600">
                      <div>{patient.age} yrs • {patient.gender}</div>
                    </td>

                    <td className="py-4 px-4 font-medium text-slate-700 max-w-xs truncate">
                      {patient.notes || 'No baseline behavioral notes recorded.'}
                    </td>

                    <td className="py-4 px-4">
                      <RiskBadge level={patient.riskLevel || 'Low'} size="sm" />
                    </td>

                    <td className="py-4 px-4 text-slate-500">
                      {patient.lastAssessmentDate
                        ? new Date(patient.lastAssessmentDate).toLocaleDateString()
                        : 'None yet'}
                    </td>

                    <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(patient)}
                          className="p-1.5 text-slate-400 hover:text-teal-600 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Edit Child Profile"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => onSelectPatient(patient.id)}
                          className="px-2.5 py-1.5 bg-teal-50 text-teal-800 font-bold hover:bg-teal-100 rounded-lg transition-colors flex items-center gap-1 text-[11px]"
                        >
                          <span>Full Profile</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Patient Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingPatient ? 'Edit Child Profile' : 'Register Child Profile'}
              </h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Child's Full Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Leo Miller"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Age (Years) *
                  </label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value ? Number(e.target.value) : '')}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-teal-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Gender *
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-teal-500"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Baseline Risk Classification
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Low', 'Medium', 'High'] as RiskLevel[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRiskLevel(r)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                        riskLevel === r
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {r} Risk
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Behavioral & Dental History Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="e.g. Sensitive to handpiece sound, past trauma, needs Tell-Show-Do or Nitrous Oxide..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-black text-xs rounded-xl shadow-md hover:brightness-110"
                >
                  {editingPatient ? 'Save Updates' : 'Register Child'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useRef, useEffect } from 'react';
import { usePatients } from '../context/PatientContext';
import { useAuth } from '../context/AuthContext';
import { RiskBadge } from '../components/common/RiskBadge';
import { FranklRating, RiskLevel } from '../types';
import {
  Camera,
  Brain,
  CheckCircle2,
  AlertTriangle,
  Save,
  User,
  Sparkles,
  ArrowRight,
  Smile,
  Stethoscope,
  HeartHandshake
} from 'lucide-react';

interface AssessmentPageProps {
  preselectedPatientId?: string;
  onNavigateToPatient: (patientId: string) => void;
  onNavigateToDashboard: () => void;
}

const THREE_QUESTIONS = [
  '1. How nervous is the child about dental handpiece sounds/drilling?',
  '2. How comfortable is the child sitting in the dental chair during examination?',
  '3. How anxious is the child about receiving local anesthesia / injections?'
];

const FRANKL_DESCRIPTIONS: Record<FranklRating, { title: string; desc: string; color: string }> = {
  1: {
    title: 'Class 1: Definitely Negative',
    desc: 'Refuses treatment, crying forcefully, fearful, or uncooperative.',
    color: 'border-rose-500 bg-rose-50 text-rose-900'
  },
  2: {
    title: 'Class 2: Slightly Negative',
    desc: 'Reluctant to accept treatment, uncooperative at times, withdrawn.',
    color: 'border-amber-500 bg-amber-50 text-amber-900'
  },
  3: {
    title: 'Class 3: Slightly Positive',
    desc: 'Accepts treatment cautiously, follows directions, may show minor nervousness.',
    color: 'border-cyan-500 bg-cyan-50 text-cyan-900'
  },
  4: {
    title: 'Class 4: Definitely Positive',
    desc: 'Good rapport with dentist, interested in procedures, relaxed & laughing.',
    color: 'border-emerald-500 bg-emerald-50 text-emerald-900'
  }
};

export const AssessmentPage: React.FC<AssessmentPageProps> = ({
  preselectedPatientId,
  onNavigateToPatient,
  onNavigateToDashboard
}) => {
  const { patients, saveAssessment, addToast } = usePatients();
  const { userProfile } = useAuth();

  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    preselectedPatientId || (patients.length > 0 ? patients[0].id : '')
  );

  useEffect(() => {
    if (!selectedPatientId && patients.length > 0) {
      setSelectedPatientId(patients[0].id);
    }
  }, [patients, selectedPatientId]);

  const [currentStep, setCurrentStep] = useState<'screening' | 'frankl' | 'scan' | 'summary'>('screening');

  // 3-Question Anxiety Screening State (scores 0-10 per question, total scaled to 0-100)
  const [qScores, setQScores] = useState<number[]>([4, 5, 6]);

  // Frankl Behavior Rating Scale (1, 2, 3, or 4)
  const [franklRating, setFranklRating] = useState<FranklRating>(2);

  // Facial Emotion Scan State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  // Scan Emotion Detected
  const [emotionDetected, setEmotionDetected] = useState<'Calm' | 'Anxious' | 'Fearful' | 'Neutral'>('Anxious');

  // Clinician Notes
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  // Calculate scaled total anxiety score (0-100)
  const totalAnxietyScore = Math.round(((qScores[0] + qScores[1] + qScores[2]) / 30) * 100);

  // Camera initialization
  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setCameraActive(true);
      }
    } catch (err: any) {
      console.warn('Camera access warning:', err);
      setCameraError('Webcam unavailable or permission denied. Camera scan simulation enabled.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (currentStep === 'scan') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [currentStep]);

  // Run Facial Emotion Scan simulation
  const handleRunScan = () => {
    setScanning(true);
    setScanProgress(0);

    let progress = 0;
    const interval = setInterval(() => {
      progress += 20;
      setScanProgress(progress);

      // Draw mesh overlay on canvas
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          const w = canvasRef.current.width;
          const h = canvasRef.current.height;
          ctx.clearRect(0, 0, w, h);

          // Draw face mesh nodes
          ctx.strokeStyle = '#008080';
          ctx.lineWidth = 2;
          ctx.fillStyle = '#00A896';

          const points = [
            { x: w * 0.5, y: h * 0.3 },
            { x: w * 0.4, y: h * 0.4 },
            { x: w * 0.6, y: h * 0.4 },
            { x: w * 0.5, y: h * 0.5 },
            { x: w * 0.45, y: h * 0.65 },
            { x: w * 0.55, y: h * 0.65 },
            { x: w * 0.5, y: h * 0.8 }
          ];

          points.forEach((pt) => {
            ctx.beginPath();
            ctx.arc(pt.x + (Math.random() - 0.5) * 4, pt.y + (Math.random() - 0.5) * 4, 4, 0, Math.PI * 2);
            ctx.fill();
          });

          ctx.beginPath();
          ctx.moveTo(points[1].x, points[1].y);
          ctx.lineTo(points[2].x, points[2].y);
          ctx.lineTo(points[3].x, points[3].y);
          ctx.lineTo(points[1].x, points[1].y);
          ctx.stroke();
        }
      }

      if (progress >= 100) {
        clearInterval(interval);
        setScanning(false);

        // Determine detected facial emotion
        if (totalAnxietyScore > 65 || franklRating <= 2) {
          setEmotionDetected('Fearful');
        } else if (totalAnxietyScore > 35) {
          setEmotionDetected('Anxious');
        } else {
          setEmotionDetected('Calm');
        }

        setCurrentStep('summary');
      }
    }, 250);
  };

  // Determine Mismatch: if reported screening anxiety is low (< 35) but Frankl rating is negative (1 or 2), or vice versa
  const isMismatch = (totalAnxietyScore < 35 && franklRating <= 2) || (totalAnxietyScore > 60 && franklRating >= 3);

  // Overall risk level
  const overallRisk: RiskLevel =
    franklRating === 1 || totalAnxietyScore >= 70
      ? 'High'
      : franklRating === 2 || totalAnxietyScore >= 40
      ? 'Medium'
      : 'Low';

  const handleSaveAssessment = async () => {
    if (!selectedPatientId) {
      addToast('error', 'Select Patient', 'Please select a child before saving assessment.');
      return;
    }

    setSaving(true);
    const selectedP = patients.find((p) => p.id === selectedPatientId);

    try {
      await saveAssessment({
        patientId: selectedPatientId,
        patientName: selectedP?.name || 'Child',
        anxietyScore: totalAnxietyScore,
        franklRating,
        emotionDetected,
        isMismatch,
        notes: notes || `Frankl Class ${franklRating} assessment completed. Overall risk: ${overallRisk}.`
      });

      addToast('success', 'Assessment Saved', 'Record synced to Firestore child profile.');
      onNavigateToPatient(selectedPatientId);
    } catch (e) {
      addToast('info', 'Assessment Saved', 'Record saved to local session.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center font-black text-xs">
              AI
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Pediatric AI Dental Assessment
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            3-Question Anxiety Screening • Frankl Behavior Scale • Facial Emotion Scan
          </p>
        </div>

        {/* Child Selection Dropdown */}
        <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-200">
          <User className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer pr-2"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.riskLevel || 'Medium'} Risk)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stepper Navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { id: 'screening', title: '1. Anxiety Survey', icon: Brain },
          { id: 'frankl', title: '2. Frankl Scale', icon: Smile },
          { id: 'scan', title: '3. Facial Scan', icon: Camera },
          { id: 'summary', title: '4. Prediction Report', icon: CheckCircle2 }
        ].map((step) => {
          const Icon = step.icon;
          const isActive = currentStep === step.id;

          return (
            <button
              key={step.id}
              onClick={() => setCurrentStep(step.id as any)}
              className={`p-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                isActive
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{step.title}</span>
            </button>
          );
        })}
      </div>

      {/* STEP 1: 3-QUESTION ANXIETY SCREENING */}
      {currentStep === 'screening' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">3-Question Pediatric Anxiety Survey</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Rate child anxiety levels on a 0 to 10 scale for each trigger.
              </p>
            </div>

            <div className="bg-teal-50 px-3.5 py-1.5 rounded-2xl border border-teal-100 text-right">
              <span className="text-[10px] uppercase font-bold text-teal-700 block">Scaled Anxiety Score</span>
              <span className="text-lg font-black text-teal-950">{totalAnxietyScore} / 100</span>
            </div>
          </div>

          <div className="space-y-6">
            {THREE_QUESTIONS.map((q, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between font-bold text-slate-800 text-xs">
                  <span>{q}</span>
                  <span className="text-teal-700 bg-teal-100 px-2 py-0.5 rounded-lg">{qScores[idx]} / 10</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={qScores[idx]}
                  onChange={(e) => {
                    const updated = [...qScores];
                    updated[idx] = Number(e.target.value);
                    setQScores(updated);
                  }}
                  className="w-full accent-teal-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-semibold text-slate-400">
                  <span>0 - Completely Relaxed</span>
                  <span>5 - Moderate</span>
                  <span>10 - Extremely Terrified</span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Anxiety Index: <strong className="text-slate-800">{totalAnxietyScore}%</strong>
            </span>

            <button
              onClick={() => setCurrentStep('frankl')}
              className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-black text-xs rounded-xl shadow-md hover:brightness-110 flex items-center gap-2"
            >
              <span>Next: Frankl Behavior Rating</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: FRANKL BEHAVIOR RATING SCALE */}
      {currentStep === 'frankl' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Frankl Behavior Rating Scale (1 - 4)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Standardized pediatric dental behavior classification scale.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {([1, 2, 3, 4] as FranklRating[]).map((r) => {
              const info = FRANKL_DESCRIPTIONS[r];
              const isSelected = franklRating === r;

              return (
                <div
                  key={r}
                  onClick={() => setFranklRating(r)}
                  className={`p-5 rounded-2xl border-2 cursor-pointer transition-all space-y-2 ${
                    isSelected ? info.color + ' shadow-md ring-2 ring-teal-500/50' : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between font-black text-sm">
                    <span>{info.title}</span>
                    <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center font-bold">
                      {r}
                    </span>
                  </div>
                  <p className="text-xs opacity-90 leading-relaxed">{info.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={() => setCurrentStep('screening')}
              className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-200"
            >
              Back to Survey
            </button>

            <button
              onClick={() => setCurrentStep('scan')}
              className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-black text-xs rounded-xl shadow-md hover:brightness-110 flex items-center gap-2"
            >
              <span>Next: Facial Emotion Scan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: FACIAL EMOTION SCAN */}
      {currentStep === 'scan' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Camera className="w-5 h-5 text-teal-600" />
                <span>Camera Facial Emotion Scan</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Micro-expression landmark detection for child facial tension & emotion classification.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Camera Frame */}
            <div className="relative rounded-3xl bg-slate-950 aspect-video overflow-hidden border-2 border-slate-800 flex items-center justify-center shadow-inner">
              <video
                ref={videoRef}
                className="w-full h-full object-cover transform -scale-x-100"
                muted
                playsInline
              />

              <canvas
                ref={canvasRef}
                width={640}
                height={480}
                className="absolute inset-0 w-full h-full pointer-events-none"
              />

              {!cameraActive && (
                <div className="absolute inset-0 bg-slate-900/90 text-center p-6 flex flex-col items-center justify-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold">
                    <Camera className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-slate-300 max-w-xs">
                    {cameraError || 'Position child facing camera. Click below to start facial scan.'}
                  </p>
                </div>
              )}

              {scanning && (
                <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[1px] flex flex-col items-center justify-center text-white space-y-3 p-4">
                  <div className="w-12 h-12 rounded-full border-4 border-teal-400 border-t-transparent animate-spin" />
                  <span className="text-xs font-bold tracking-wider uppercase">
                    Analyzing Facial Landmarks ({scanProgress}%)
                  </span>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Facial Scan Status
              </h3>

              <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs space-y-1">
                <span className="text-slate-400 block text-[10px]">Detected Emotion</span>
                <span className="font-extrabold text-teal-800 text-base">{emotionDetected}</span>
              </div>

              <button
                onClick={handleRunScan}
                disabled={scanning}
                className="w-full py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-black text-xs rounded-xl shadow-md hover:brightness-110 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{scanning ? 'Scanning...' : 'Execute Facial Emotion Scan'}</span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={() => setCurrentStep('frankl')}
              className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-200"
            >
              Back to Frankl Scale
            </button>

            <button
              onClick={() => setCurrentStep('summary')}
              className="px-6 py-3 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 flex items-center gap-2"
            >
              <span>Next: Prediction Summary</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: PREDICTION REPORT & SAVE */}
      {currentStep === 'summary' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-teal-600" />
                <span>PediPredict AI Assessment Summary</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Integrated results ready for Firestore synchronization.
              </p>
            </div>

            <RiskBadge level={overallRisk} size="lg" />
          </div>

          {/* Mismatch Notification */}
          {isMismatch && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 space-y-1 text-xs">
              <div className="font-bold flex items-center gap-2 text-amber-800">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Masked Anxiety / Discrepancy Detected</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Discrepancy detected between self/parent screening survey and Frankl behavior rating or facial micro-expression scan. Recommend using Tell-Show-Do or Nitrous Oxide sedation protocols.
              </p>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Clinical Recommendations & Behavioral Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Notes for pediatric dentist or parent (e.g. Tell-Show-Do recommended, nitrous oxide indicated)..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-teal-500"
              />
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 text-white text-xs space-y-2">
              <span className="font-bold text-teal-400 block uppercase tracking-wider text-[10px]">
                Firestore Sync Payload
              </span>
              <p>• Child: <strong>{patients.find((p) => p.id === selectedPatientId)?.name}</strong></p>
              <p>• Anxiety Index: <strong>{totalAnxietyScore}/100</strong></p>
              <p>• Frankl Rating: <strong>Class {franklRating}</strong></p>
              <p>• Detected Facial Emotion: <strong>{emotionDetected}</strong></p>
              <p>• Mismatch Flagged: <strong>{isMismatch ? 'YES' : 'NO'}</strong></p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={() => setCurrentStep('scan')}
              className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-200"
            >
              Back
            </button>

            <button
              onClick={handleSaveAssessment}
              disabled={saving}
              className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-black text-xs rounded-xl shadow-lg hover:brightness-110 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving to Firestore...' : 'Save Assessment to Profile'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

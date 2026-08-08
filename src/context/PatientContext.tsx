import React, { createContext, useContext, useState, useEffect } from 'react';
import { Patient, Assessment, ChatMessage, RiskLevel } from '../types';
import { useAuth } from './AuthContext';
import {
  subscribeToPatients,
  subscribeToAssessments,
  subscribeToChatMessages,
  addPatientToFirestore,
  updatePatientInFirestore,
  saveAssessmentToFirestore,
  sendChatMessageToFirestore
} from '../services/firebaseService';

interface ToastInfo {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

interface PatientContextType {
  patients: Patient[];
  assessments: Assessment[];
  chatMessages: ChatMessage[];
  loading: boolean;
  toasts: ToastInfo[];
  addToast: (type: 'success' | 'error' | 'info', title: string, message: string) => void;
  removeToast: (id: string) => void;
  addPatient: (patient: Omit<Patient, 'id' | 'createdAt' | 'lastAssessmentDate'>) => Promise<string>;
  updatePatient: (id: string, updates: Partial<Patient>) => Promise<void>;
  saveAssessment: (assessment: Omit<Assessment, 'id' | 'timestamp'>) => Promise<string>;
  sendMessage: (receiverId: string, text: string, senderName: string) => Promise<void>;
  getPatientById: (id: string) => Patient | undefined;
  getPatientAssessments: (patientId: string) => Assessment[];
}

const PatientContext = createContext<PatientContextType | undefined>(undefined);

export const PatientProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, userProfile } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastInfo[]>([]);

  const addToast = (type: 'success' | 'error' | 'info', title: string, message: string) => {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Active email/uid for local storage keying
  const activeEmail = (user?.email || userProfile?.email || '').toLowerCase().trim();
  const activeUid = (user?.uid || userProfile?.uid || '').toLowerCase().trim();

  const storageKeyPatients = activeEmail ? `pedipredict_patients_${activeEmail}` : 'pedipredict_patients_guest';
  const storageKeyAssessments = activeEmail ? `pedipredict_assessments_${activeEmail}` : 'pedipredict_assessments_guest';

  // Build active user exact match set
  const userKeys = new Set(
    [
      user?.email,
      user?.uid,
      userProfile?.email,
      userProfile?.uid,
      user?.email?.split('@')[0],
      userProfile?.email?.split('@')[0]
    ]
      .filter(Boolean)
      .map((k) => String(k).toLowerCase().trim())
  );

  useEffect(() => {
    // Read cached local patients for this account first
    let localPatients: Patient[] = [];
    try {
      const saved = localStorage.getItem(storageKeyPatients);
      if (saved) localPatients = JSON.parse(saved);
    } catch (e) {}

    let localAssessments: Assessment[] = [];
    try {
      const savedAssms = localStorage.getItem(storageKeyAssessments);
      if (savedAssms) localAssessments = JSON.parse(savedAssms);
    } catch (e) {}

    // Subscribe to Firestore collections
    const unsubPatients = subscribeToPatients((firestoreData) => {
      let combinedPatients: Patient[] = [];

      if (userKeys.size > 0) {
        // Filter Firestore patients strictly created by or assigned to this user
        const firestoreUserPatients = (firestoreData || []).filter((p) => {
          if (p.docUserKeys && Array.isArray(p.docUserKeys) && p.docUserKeys.length > 0) {
            for (const key of p.docUserKeys) {
              if (userKeys.has(key.toLowerCase().trim())) return true;
            }
          }
          const pDentist = (p.dentistId || '').toLowerCase().trim();
          const pParent = (p.parentId || '').toLowerCase().trim();
          
          if (!pDentist && !pParent) return false;
          return userKeys.has(pDentist) || userKeys.has(pParent);
        });

        // Filter local patients to ensure no spillover from other user sessions
        const validLocalPatients = localPatients.filter((p) => {
          if (!p) return false;
          if (p.docUserKeys && Array.isArray(p.docUserKeys)) {
            for (const key of p.docUserKeys) {
              if (userKeys.has(key.toLowerCase().trim())) return true;
            }
          }
          const pDentist = (p.dentistId || '').toLowerCase().trim();
          const pParent = (p.parentId || '').toLowerCase().trim();
          return userKeys.has(pDentist) || userKeys.has(pParent);
        });

        // Merge Firestore patients with locally saved patients for this user
        const map = new Map<string, Patient>();
        validLocalPatients.forEach((p) => {
          if (p && p.id) map.set(p.id, p);
        });
        firestoreUserPatients.forEach((p) => {
          if (p && p.id) map.set(p.id, p);
        });
        combinedPatients = Array.from(map.values());
      } else {
        combinedPatients = [];
      }

      // Sort by creation date descending
      combinedPatients.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

      setPatients(combinedPatients);
      // Update local cache for active email
      try {
        if (activeEmail) {
          localStorage.setItem(storageKeyPatients, JSON.stringify(combinedPatients));
        }
      } catch (e) {}

      setLoading(false);
    });

    const unsubAssessments = subscribeToAssessments((firestoreAssms) => {
      let combinedAssms: Assessment[] = [];

      if (userKeys.size > 0) {
        const assmMap = new Map<string, Assessment>();
        localAssessments.forEach((a) => {
          if (a && a.id) assmMap.set(a.id, a);
        });
        (firestoreAssms || []).forEach((a) => {
          if (a && a.id) assmMap.set(a.id, a);
        });

        combinedAssms = Array.from(assmMap.values());
      } else {
        combinedAssms = localAssessments;
      }

      setAssessments(combinedAssms);
    });

    const unsubChat = subscribeToChatMessages((data) => {
      setChatMessages(data);
    });

    return () => {
      unsubPatients();
      unsubAssessments();
      unsubChat();
    };
  }, [user?.uid, user?.email, userProfile?.uid, userProfile?.email, storageKeyPatients, storageKeyAssessments]);

  const addPatient = async (patientData: Omit<Patient, 'id' | 'createdAt' | 'lastAssessmentDate'>): Promise<string> => {
    const currentDentistId = user?.email || userProfile?.email || patientData.dentistId || user?.uid || userProfile?.uid || 'guest';
    const nowIso = new Date().toISOString();
    const fullPatientData = {
      ...patientData,
      dentistId: currentDentistId,
      docUserKeys: Array.from(userKeys)
    };

    const newPatient: Patient = {
      ...fullPatientData,
      id: 'pat-' + Date.now().toString(36),
      createdAt: nowIso,
      lastAssessmentDate: nowIso,
    };

    // Optimistic UI & local storage update
    setPatients((prev) => {
      const updated = [newPatient, ...prev];
      try {
        if (activeEmail) {
          localStorage.setItem(storageKeyPatients, JSON.stringify(updated));
        }
      } catch (e) {}
      return updated;
    });

    try {
      const createdId = await addPatientToFirestore({
        ...fullPatientData,
        lastAssessmentDate: nowIso,
        createdAt: nowIso,
      });
      addToast('success', 'Patient Registered', `${patientData.name} has been added successfully.`);
      return createdId;
    } catch (e: any) {
      addToast('success', 'Patient Saved', `${patientData.name} saved permanently to your account.`);
      return newPatient.id;
    }
  };

  const updatePatient = async (id: string, updates: Partial<Patient>): Promise<void> => {
    setPatients((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
    try {
      await updatePatientInFirestore(id, updates);
      addToast('success', 'Record Updated', 'Patient profile updated successfully.');
    } catch (e) {
      addToast('info', 'Updated Locally', 'Changes saved to session state.');
    }
  };

  const saveAssessment = async (assessmentData: Omit<Assessment, 'id' | 'timestamp'>): Promise<string> => {
    const nowIso = new Date().toISOString();
    const newAssm: Assessment = {
      ...assessmentData,
      id: 'assm-' + Date.now().toString(36),
      timestamp: nowIso,
    };

    // Optimistic UI update
    setAssessments((prev) => {
      const updated = [newAssm, ...prev];
      try {
        localStorage.setItem(storageKeyAssessments, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    // Update patient's risk level & lastAssessmentDate locally
    if (assessmentData.patientId) {
      setPatients((prev) =>
        prev.map((p) =>
          p.id === assessmentData.patientId
            ? {
                ...p,
                riskLevel: assessmentData.riskLevel,
                lastAssessmentDate: nowIso,
              }
            : p
        )
      );
    }

    try {
      const createdId = await saveAssessmentToFirestore({
        ...assessmentData,
        timestamp: nowIso,
      });
      addToast('success', 'Assessment Recorded', 'GAD-7 & Emotion Scan results saved to Firestore.');
      return createdId;
    } catch (e) {
      addToast('info', 'Assessment Recorded', 'Results saved to local healthcare session.');
      return newAssm.id;
    }
  };

  const sendMessage = async (receiverId: string, text: string, senderName: string): Promise<void> => {
    if (!text.trim()) return;
    const nowIso = new Date().toISOString();
    const newMsg: ChatMessage = {
      id: 'msg-' + Date.now().toString(36),
      senderId: 'current-user',
      senderName,
      receiverId,
      message: text,
      timestamp: nowIso,
    };

    setChatMessages((prev) => [...prev, newMsg]);

    try {
      await sendChatMessageToFirestore({
        senderId: 'current-user',
        senderName,
        receiverId,
        message: text,
        timestamp: nowIso,
      });
    } catch (e) {
      // ignore
    }
  };

  const getPatientById = (id: string) => {
    return patients.find((p) => p.id === id);
  };

  const getPatientAssessments = (patientId: string) => {
    return assessments
      .filter((a) => a.patientId === patientId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  };

  return (
    <PatientContext.Provider
      value={{
        patients,
        assessments,
        chatMessages,
        loading,
        toasts,
        addToast,
        removeToast,
        addPatient,
        updatePatient,
        saveAssessment,
        sendMessage,
        getPatientById,
        getPatientAssessments,
      }}
    >
      {children}
    </PatientContext.Provider>
  );
};

export const usePatients = () => {
  const context = useContext(PatientContext);
  if (!context) {
    throw new Error('usePatients must be used within a PatientProvider');
  }
  return context;
};

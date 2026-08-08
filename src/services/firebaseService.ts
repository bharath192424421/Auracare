import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  where,
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { db, auth } from '../firebase.js';
import { Patient, Assessment, ChatMessage, UserProfile, RiskLevel, FranklRating, EmotionType } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.warn('Firestore Operation Notice: ', JSON.stringify(errInfo));
  return errInfo;
}

// Empty initial lists - data is synced live with Firestore for both Web and Android app users
export const INITIAL_DEMO_PATIENTS: Patient[] = [];
export const INITIAL_DEMO_ASSESSMENTS: Assessment[] = [];

// --- USER PROFILE FIRESTORE FUNCTIONS ---
export async function saveUserProfile(profile: UserProfile): Promise<void> {
  try {
    const userRef = doc(db, 'users', profile.uid);
    await setDoc(userRef, {
      id: profile.uid,
      name: profile.displayName,
      email: profile.email,
      role: profile.role, // "DENTIST" | "PARENT"
      specialty: profile.specialty || (profile.role === 'DENTIST' ? 'Pediatric Dentistry' : 'Parent/Guardian'),
      createdAt: profile.createdAt || new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${profile.uid}`);
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: data.id || snap.id,
        displayName: data.name || data.displayName || 'User',
        email: data.email || '',
        role: data.role || 'DENTIST',
        specialty: data.specialty || '',
        createdAt: data.createdAt || new Date().toISOString()
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }
  return null;
}

function parseRiskLevel(raw: any): RiskLevel {
  const str = String(raw || '').toLowerCase();
  if (str.includes('high')) return 'High';
  if (str.includes('med') || str.includes('mod')) return 'Medium';
  return 'Low';
}

// --- PATIENT FIRESTORE FUNCTIONS ---
// Fetch live patients - supports both subscribeToPatients(callback) and subscribeToPatients(userId, callback)
export function subscribeToPatients(
  arg1: string | ((patients: Patient[]) => void),
  arg2?: (patients: Patient[]) => void
) {
  const callback = typeof arg1 === 'function' ? arg1 : arg2;
  const userId = typeof arg1 === 'string' ? arg1 : undefined;

  if (!callback) return () => {};

  try {
    const patientsRef = collection(db, 'patients');
    const q = userId ? query(patientsRef, where('dentistId', '==', userId)) : patientsRef;

    return onSnapshot(q, (snapshot) => {
      const list: Patient[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() || {};
        
        const rawKeys = new Set<string>();
        const addKey = (val: any) => {
          if (typeof val === 'string' && val.trim()) {
            rawKeys.add(val.toLowerCase().trim());
          }
        };
        addKey(data.dentistId);
        addKey(data.dentist_id);
        addKey(data.parentId);
        addKey(data.parent_id);
        addKey(data.userId);
        addKey(data.user_id);
        addKey(data.uid);
        addKey(data.email);
        addKey(data.userEmail);
        addKey(data.user_email);
        addKey(data.dentistEmail);
        addKey(data.dentist_email);
        addKey(data.parentEmail);
        addKey(data.parent_email);
        addKey(data.createdBy);
        addKey(data.created_by);
        addKey(data.doctorId);
        addKey(data.doctor_id);
        addKey(data.owner);
        addKey(data.author);

        const extractedDentistId = data.dentistId || data.dentist_id || data.userId || data.user_id || data.createdBy || data.created_by || data.doctorId || data.doctor_id || data.email || data.dentistEmail || data.dentist_email || data.userEmail || data.user_email || '';
        const extractedParentId = data.parentId || data.parent_id || data.parentEmail || data.parent_email || '';

        const normalizedPatient: Patient = {
          id: docSnap.id || data.id || ('p' + Date.now()),
          name: data.name || data.patientName || data.patient_name || 'Unnamed Patient',
          age: Number(data.age || 0),
          gender: data.gender || 'Male',
          parentId: extractedParentId,
          dentistId: extractedDentistId,
          notes: data.notes || '',
          riskLevel: parseRiskLevel(data.riskLevel || data.risk_level),
          lastAssessmentDate: data.lastAssessmentDate || data.createdAt || new Date().toISOString().split('T')[0],
          createdAt: data.createdAt || data.created_at || new Date().toISOString().split('T')[0],
          docUserKeys: Array.from(rawKeys)
        };
        list.push(normalizedPatient);
      });

      // Sort by latest created date
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      callback(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'patients');
      callback([]);
    });
  } catch (e) {
    console.warn("Using fallback patients subscriber", e);
    callback([]);
    return () => {};
  }
}

export async function addPatientToFirestore(patient: Omit<Patient, 'id'>): Promise<string> {
  const newId = 'p' + Date.now();
  try {
    const patientRef = doc(db, 'patients', newId);
    const currentUid = auth.currentUser?.uid || '';
    const currentEmail = (auth.currentUser?.email || patient.dentistId || '').toLowerCase().trim();
    const todayDate = new Date().toISOString().split('T')[0];
    const payload = {
      id: newId,
      name: patient.name || '',
      age: Number(patient.age || 0),
      gender: patient.gender || 'Male',
      dentistId: patient.dentistId || currentEmail || currentUid,
      dentist_id: currentUid || currentEmail,
      dentistEmail: currentEmail,
      dentist_email: currentEmail,
      userId: currentUid || currentEmail,
      user_id: currentUid || currentEmail,
      userEmail: currentEmail,
      user_email: currentEmail,
      email: currentEmail,
      createdBy: currentUid || currentEmail,
      created_by: currentUid || currentEmail,
      doctorId: currentUid || currentEmail,
      doctor_id: currentUid || currentEmail,
      parentId: patient.parentId || '',
      createdAt: patient.createdAt ? patient.createdAt.split('T')[0] : todayDate,
      lastAssessmentDate: patient.lastAssessmentDate ? patient.lastAssessmentDate.split('T')[0] : todayDate,
      notes: patient.notes || '',
      riskLevel: patient.riskLevel || 'Low'
    };
    await setDoc(patientRef, payload);
    return newId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `patients/${newId}`);
    return newId;
  }
}

export async function updatePatientInFirestore(id: string, updates: Partial<Patient>): Promise<void> {
  try {
    const patientRef = doc(db, 'patients', id);
    await updateDoc(patientRef, updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `patients/${id}`);
  }
}

// --- ASSESSMENT FIRESTORE FUNCTIONS ---
// Fetch live assessment history - supports both subscribeToAssessments(callback) and subscribeToAssessments(patientId, callback)
export function subscribeToAssessments(
  arg1: string | ((assessments: Assessment[]) => void),
  arg2?: (assessments: Assessment[]) => void
) {
  const callback = typeof arg1 === 'function' ? arg1 : arg2;
  const patientId = typeof arg1 === 'string' ? arg1 : undefined;

  if (!callback) return () => {};

  try {
    const assessmentsRef = collection(db, 'assessments');
    const q = patientId ? query(assessmentsRef, where('patientId', '==', patientId)) : assessmentsRef;

    return onSnapshot(q, (snapshot) => {
      const list: Assessment[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() || {};
        const normalizedAssessment: Assessment = {
          id: docSnap.id || data.id,
          patientId: data.patientId || data.patient_id || '',
          patientName: data.patientName || data.patient_name || 'Patient',
          date: data.date || data.timestamp || new Date().toISOString().split('T')[0],
          q1Score: Number(data.q1Score ?? data.q1_score ?? 0),
          q2Score: Number(data.q2Score ?? data.q2_score ?? 0),
          q3Score: Number(data.q3Score ?? data.q3_score ?? 0),
          anxietyScore: Number(data.anxietyScore ?? data.anxiety_score ?? 0),
          emotion: (data.emotion || 'Calm') as EmotionType,
          cooperationLevel: data.cooperationLevel || data.cooperation_level || 'High',
          franklRating: Number(data.franklRating ?? data.frankl_rating ?? 4) as FranklRating,
          riskLevel: parseRiskLevel(data.riskLevel || data.risk_level),
          isMismatch: Boolean(data.isMismatch ?? data.is_mismatch ?? false),
          mismatchDetails: data.mismatchDetails || data.mismatch_details || '',
          recommendation: data.recommendation || '',
          notes: data.notes || '',
          timestamp: data.timestamp || new Date().toISOString()
        };
        list.push(normalizedAssessment);
      });

      // Sort by date descending
      list.sort((a, b) => new Date(b.date || b.timestamp).getTime() - new Date(a.date || a.timestamp).getTime());
      callback(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'assessments');
      callback([]);
    });
  } catch (e) {
    console.warn("Using fallback assessments subscriber", e);
    callback([]);
    return () => {};
  }
}

export async function saveAssessmentToFirestore(assessment: Omit<Assessment, 'id'>): Promise<string> {
  const newId = 'a' + Date.now();
  try {
    const ref = doc(db, 'assessments', newId);
    const todayDate = new Date().toISOString().split('T')[0];
    const payload = {
      id: newId,
      patientId: assessment.patientId || '',
      date: assessment.date ? assessment.date.split('T')[0] : todayDate,
      q1Score: Number(assessment.q1Score || 0),
      q2Score: Number(assessment.q2Score || 0),
      q3Score: Number(assessment.q3Score || 0),
      anxietyScore: Number(assessment.anxietyScore || 0),
      emotion: assessment.emotion || 'Calm',
      cooperationLevel: assessment.cooperationLevel || 'High',
      franklRating: Number(assessment.franklRating || 4),
      riskLevel: assessment.riskLevel || 'Low',
      isMismatch: Boolean(assessment.isMismatch),
      recommendation: assessment.recommendation || '',
      notes: assessment.notes || '',
      timestamp: new Date().toISOString()
    };
    await setDoc(ref, payload);

    if (assessment.patientId) {
      const pRef = doc(db, 'patients', assessment.patientId);
      await updateDoc(pRef, {
        riskLevel: assessment.riskLevel,
        lastAssessmentDate: todayDate
      }).catch(() => {});
    }

    return newId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `assessments/${newId}`);
    return newId;
  }
}

// --- CHAT MESSAGES FIRESTORE FUNCTIONS ---
export function subscribeToChatMessages(callback: (messages: ChatMessage[]) => void) {
  try {
    const chatRef = collection(db, 'chat_messages');
    return onSnapshot(chatRef, (snapshot) => {
      const list: ChatMessage[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as ChatMessage);
      });
      list.sort((a, b) => {
        const timeA = typeof a.timestamp === 'number' ? a.timestamp : new Date(a.timestamp).getTime();
        const timeB = typeof b.timestamp === 'number' ? b.timestamp : new Date(b.timestamp).getTime();
        return timeA - timeB;
      });
      callback(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'chat_messages');
      callback([]);
    });
  } catch (e) {
    callback([]);
    return () => {};
  }
}

export async function sendChatMessageToFirestore(msg: Omit<ChatMessage, 'id'>): Promise<string> {
  const newId = 'msg-' + Date.now().toString(36);
  try {
    const ref = doc(db, 'chat_messages', newId);
    const payload = {
      ...msg,
      id: newId,
      timestamp: typeof msg.timestamp === 'number' ? msg.timestamp : Date.now()
    };
    await setDoc(ref, payload);
    return newId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `chat_messages/${newId}`);
    return newId;
  }
}

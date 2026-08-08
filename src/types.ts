export type UserRole = 'DENTIST' | 'PARENT';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  specialty?: string;
  createdAt: string | number;
}

export type RiskLevel = 'Low' | 'Medium' | 'High';
export type EmotionType = 'Calm' | 'Neutral' | 'Anxious' | 'Fearful' | 'Crying';
export type CooperationLevel = 'High' | 'Moderate' | 'Slightly Negative' | 'Definitely Negative';
export type FranklRating = 1 | 2 | 3 | 4; // 1: Definitely Negative, 2: Slightly Negative, 3: Slightly Positive, 4: Definitely Positive

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  parentId: string;
  dentistId: string;
  createdAt: string;
  notes: string;
  riskLevel?: RiskLevel;
  lastAssessmentDate?: string;
  docUserKeys?: string[];
}

export interface EmotionScanResult {
  dominantEmotion: EmotionType;
  confidence: number;
  emotions: {
    calm: number;
    neutral: number;
    anxious: number;
    fearful: number;
    crying: number;
  };
  microExpressions: {
    browFurrow: number;
    lipCompression: number;
    jawTension: number;
    eyeBlinkRate: number;
  };
  estimatedHeartRateBpm: number;
  facialTensionScore: number; // 0-100
}

export interface Assessment {
  id: string;
  patientId: string;
  patientName?: string;
  date: string;
  q1Score?: number; // 1-5
  q2Score?: number; // 1-5
  q3Score?: number; // 1-5
  anxietyScore: number; // 0-100 scale
  emotion?: EmotionType;
  cooperationLevel?: CooperationLevel;
  franklRating: FranklRating;
  riskLevel?: RiskLevel;
  isMismatch?: boolean;
  mismatchDetails?: string;
  recommendation?: string;
  notes: string;
  timestamp?: string;
  emotionScanResult?: EmotionScanResult;
  emotionDetected?: string;
}

export interface ChatMessage {
  id: string;
  senderId?: string;
  senderName?: string;
  receiverId?: string;
  userId?: string;
  message: string;
  isUser?: boolean;
  timestamp: number | string;
}

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
}

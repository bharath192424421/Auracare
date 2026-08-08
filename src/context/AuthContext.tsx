import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';
import { auth } from '../firebase.js';
import { UserProfile, UserRole } from '../types';
import { saveUserProfile, getUserProfile } from '../services/firebaseService';

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  emailVerified: boolean;
  isDemoUser: boolean;
  login: (email: string, pass: string) => Promise<void>;
  signup: (email: string, pass: string, name: string, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  simulateVerifyEmail: () => void;
  loginAsDemoRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [emailVerified, setEmailVerified] = useState(false);
  const [isDemoUser, setIsDemoUser] = useState(false);

  useEffect(() => {
    // Check if demo user session exists in localStorage
    const savedDemoUser = localStorage.getItem('pedipredict_demo_user');
    if (savedDemoUser) {
      try {
        const parsed = JSON.parse(savedDemoUser);
        setUserProfile(parsed.profile);
        setEmailVerified(parsed.emailVerified ?? true);
        setIsDemoUser(true);
        setUser({
          uid: parsed.profile.uid,
          email: parsed.profile.email,
          displayName: parsed.profile.displayName,
          emailVerified: parsed.emailVerified ?? true,
        } as unknown as User);
        setLoading(false);
        return;
      } catch (e) {
        localStorage.removeItem('pedipredict_demo_user');
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setEmailVerified(currentUser.emailVerified);
        // Fetch Firestore user profile
        try {
          const profile = await getUserProfile(currentUser.uid);
          if (profile) {
            setUserProfile(profile);
          } else {
            // Default profile if not found yet
            const defaultProf: UserProfile = {
              uid: currentUser.uid,
              email: currentUser.email || '',
              displayName: currentUser.displayName || currentUser.email?.split('@')[0] || 'Dentist',
              role: 'DENTIST',
              specialty: 'Pediatric Dentistry',
              createdAt: new Date().toISOString()
            };
            setUserProfile(defaultProf);
            saveUserProfile(defaultProf).catch(() => {});
          }
        } catch (e) {
          console.warn("Could not load user profile", e);
        }
      } else {
        if (!isDemoUser) {
          setUserProfile(null);
          setEmailVerified(false);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [isDemoUser]);

  const login = async (email: string, pass: string) => {
    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();
    try {
      const res = await signInWithEmailAndPassword(auth, email, pass);
      setEmailVerified(res.user.emailVerified);
      setIsDemoUser(false);
      localStorage.removeItem('pedipredict_demo_user');
    } catch (err: any) {
      console.warn("Firebase Auth Login notice:", err?.message);
      // Fallback to local persistent account store if Firebase Auth key is missing or offline
      let localUsers: any[] = [];
      try {
        const saved = localStorage.getItem('pedipredict_registered_users');
        if (saved) localUsers = JSON.parse(saved);
      } catch (e) {}

      const existing = localUsers.find((u) => u.email.toLowerCase() === cleanEmail);
      if (!existing) {
        throw new Error('User account not found. Please register first.');
      }

      if (existing.password && existing.password !== pass) {
        throw new Error('Incorrect password. Please verify your credentials.');
      } else if (!existing.password) {
        // Retroactively save password if missing from previous version
        existing.password = pass;
        localStorage.setItem('pedipredict_registered_users', JSON.stringify(localUsers));
      }

      const profile: UserProfile = {
        uid: existing.uid,
        email: existing.email,
        displayName: existing.displayName,
        role: existing.role,
        specialty: existing.specialty || (existing.role === 'DENTIST' ? 'Pediatric Dentistry' : 'Parent/Guardian'),
        createdAt: existing.createdAt || new Date().toISOString()
      };

      setUserProfile(profile);
      setEmailVerified(true);
      setIsDemoUser(true);
      const sessionData = { profile, emailVerified: true };
      localStorage.setItem('pedipredict_demo_user', JSON.stringify(sessionData));
      setUser({
        uid: profile.uid,
        email: profile.email,
        displayName: profile.displayName,
        emailVerified: true,
      } as unknown as User);

      // Save user profile to Firestore in background
      saveUserProfile(profile).catch(() => {});
      return;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email: string, pass: string, name: string, role: UserRole) => {
    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();
    const deterministicUid = 'usr_' + cleanEmail.replace(/[^a-z0-9]/g, '_');

    try {
      const res = await createUserWithEmailAndPassword(auth, email, pass);
      await updateProfile(res.user, { displayName: name });
      
      const profile: UserProfile = {
        uid: res.user.uid,
        email: cleanEmail,
        displayName: name,
        role,
        createdAt: new Date().toISOString()
      };

      await saveUserProfile(profile);
      setUserProfile(profile);

      // Also cache in local registry
      try {
        const saved = localStorage.getItem('pedipredict_registered_users');
        const localUsers: any[] = saved ? JSON.parse(saved) : [];
        if (!localUsers.some(u => u.email.toLowerCase() === cleanEmail)) {
          localUsers.push({ ...profile, password: pass });
          localStorage.setItem('pedipredict_registered_users', JSON.stringify(localUsers));
        }
      } catch (e) {}

      // Send verification email
      try {
        await sendEmailVerification(res.user);
      } catch (e) {
        console.warn("Notice: Email verification trigger message:", e);
      }

      setEmailVerified(res.user.emailVerified);
      setIsDemoUser(false);
      localStorage.removeItem('pedipredict_demo_user');
    } catch (err: any) {
      console.warn("Firebase Auth Signup notice:", err?.message);
      
      // Fallback persistent registration
      try {
        const saved = localStorage.getItem('pedipredict_registered_users');
        const localUsers: any[] = saved ? JSON.parse(saved) : [];
        if (localUsers.some(u => u.email.toLowerCase() === cleanEmail)) {
          throw new Error('This email address is already registered.');
        }

        const profile: UserProfile = {
          uid: deterministicUid,
          email: cleanEmail,
          displayName: name,
          role,
          specialty: role === 'DENTIST' ? 'Pediatric Dentistry' : 'Parent/Guardian',
          createdAt: new Date().toISOString()
        };

        const profileWithPass = {
          ...profile,
          password: pass
        };

        localUsers.push(profileWithPass);
        localStorage.setItem('pedipredict_registered_users', JSON.stringify(localUsers));

        setUserProfile(profile);
        setEmailVerified(true);
        setIsDemoUser(true);
        const sessionData = { profile, emailVerified: true };
        localStorage.setItem('pedipredict_demo_user', JSON.stringify(sessionData));
        setUser({
          uid: profile.uid,
          email: cleanEmail,
          displayName: name,
          emailVerified: true,
        } as unknown as User);

        saveUserProfile(profile).catch(() => {});
      } catch (localSignupErr: any) {
        throw new Error(localSignupErr.message || 'Error creating account. Please try again.');
      }
      return;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    localStorage.removeItem('pedipredict_demo_user');
    localStorage.removeItem('auracare_demo_user');
    setIsDemoUser(false);
    setUserProfile(null);
    setUser(null);
    setEmailVerified(false);
    try {
      await signOut(auth);
    } catch (e) {
      console.warn("Sign out notice:", e);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (e: any) {
      if (e?.code === 'auth/invalid-api-key' || e?.message?.includes('api-key')) {
        // Demo notice
        return;
      }
      throw e;
    }
  };

  const resendVerificationEmail = async () => {
    if (user && !isDemoUser) {
      await sendEmailVerification(user);
    }
  };

  const simulateVerifyEmail = () => {
    setEmailVerified(true);
    if (isDemoUser && userProfile) {
      const demoData = { profile: userProfile, emailVerified: true };
      localStorage.setItem('pedipredict_demo_user', JSON.stringify(demoData));
    }
  };

  const loginAsDemoRole = (role: UserRole) => {
    const roleTitles = {
      DENTIST: 'Dr. Evelyn Vance, DDS',
      PARENT: 'Sarah Miller (Parent)'
    };
    const profile: UserProfile = {
      uid: `demo-${role.toLowerCase()}-001`,
      email: `${role.toLowerCase()}@pedipredict.ai`,
      displayName: roleTitles[role] || 'Pediatric Practitioner',
      role,
      specialty: role === 'DENTIST' ? 'Pediatric Dentistry' : 'Parent/Guardian',
      createdAt: new Date().toISOString()
    };
    setUserProfile(profile);
    setEmailVerified(true);
    setIsDemoUser(true);
    const demoData = { profile, emailVerified: true };
    localStorage.setItem('pedipredict_demo_user', JSON.stringify(demoData));
    setUser({
      uid: profile.uid,
      email: profile.email,
      displayName: profile.displayName,
      emailVerified: true,
    } as unknown as User);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        emailVerified,
        isDemoUser,
        login,
        signup,
        logout,
        resetPassword,
        resendVerificationEmail,
        simulateVerifyEmail,
        loginAsDemoRole
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

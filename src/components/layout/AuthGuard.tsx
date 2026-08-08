import React, { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Activity } from 'lucide-react';

interface AuthGuardProps {
  children: React.ReactNode;
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children, currentPath, onNavigate }) => {
  const { user, loading } = useAuth();

  const publicRoutes = ['/login', '/register', '/forgot-password', '/verify-email'];

  useEffect(() => {
    if (loading) return;

    // If user is NOT logged in and attempting to access a protected route
    if (!user && !publicRoutes.includes(currentPath)) {
      onNavigate('/login');
    }
    // If user IS logged in and trying to view /login or /register, redirect to dashboard
    else if (user && (currentPath === '/login' || currentPath === '/register')) {
      onNavigate('/dashboard');
    }
  }, [user, loading, currentPath, onNavigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-500 to-teal-500 flex items-center justify-center text-white shadow-xl shadow-sky-500/30 animate-pulse mb-4">
          <Activity className="w-6 h-6 animate-spin" />
        </div>
        <h3 className="text-base font-bold text-slate-200">Loading Healthcare Platform...</h3>
        <p className="text-xs text-slate-400 mt-1">Authenticating session & Firestore synchronization</p>
      </div>
    );
  }

  // If user is NOT logged in and attempting to access a protected route
  if (!user && !publicRoutes.includes(currentPath)) {
    return null;
  }

  // If user IS logged in and trying to view /login or /register
  if (user && (currentPath === '/login' || currentPath === '/register')) {
    return null;
  }

  return <>{children}</>;
};

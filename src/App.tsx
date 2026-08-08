import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { PatientProvider } from './context/PatientContext';
import { AuthGuard } from './components/layout/AuthGuard';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { ToastContainer } from './components/common/Toast';

import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';

import { DashboardPage } from './pages/DashboardPage';
import { PatientsPage } from './pages/PatientsPage';
import { PatientDetailPage } from './pages/PatientDetailPage';
import { AssessmentPage } from './pages/AssessmentPage';
import { AssistantPage } from './pages/AssistantPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';

export function MainLayout() {
  const [currentPath, setCurrentPath] = useState('/dashboard');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [initialAction, setInitialAction] = useState<string | undefined>(undefined);

  // Sync window path or simple SPA state routing
  const navigate = (path: string) => {
    setSidebarOpen(false);

    if (path.startsWith('/patients?action=')) {
      const action = path.split('=')[1];
      setInitialAction(action);
      setCurrentPath('/patients');
      return;
    }

    if (path.startsWith('/patients/')) {
      const pId = path.split('/patients/')[1];
      setSelectedPatientId(pId);
      setCurrentPath('/patients/detail');
      return;
    }

    setInitialAction(undefined);
    setCurrentPath(path);
  };

  const handleSelectPatient = (patientId: string) => {
    setSelectedPatientId(patientId);
    setCurrentPath('/patients/detail');
  };

  const isAuthPage = ['/login', '/register', '/verify-email', '/forgot-password'].includes(currentPath);

  return (
    <AuthGuard currentPath={currentPath} onNavigate={navigate}>
      <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased">
        <ToastContainer />

        {!isAuthPage && (
          <Navbar
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            activeTab={currentPath}
            onNavigate={navigate}
          />
        )}

        <div className="flex-1 flex min-h-0">
          {!isAuthPage && (
            <Sidebar
              currentPath={currentPath}
              onNavigate={navigate}
              isOpen={sidebarOpen}
              onCloseMobile={() => setSidebarOpen(false)}
            />
          )}

          <main className="flex-1 min-w-0 overflow-y-auto">
            {currentPath === '/login' && <LoginPage onNavigate={navigate} />}
            {currentPath === '/register' && <RegisterPage onNavigate={navigate} />}
            {currentPath === '/verify-email' && <VerifyEmailPage onNavigate={navigate} />}
            {currentPath === '/forgot-password' && <ForgotPasswordPage onNavigate={navigate} />}

            {currentPath === '/dashboard' && (
              <DashboardPage onNavigate={navigate} onSelectPatient={handleSelectPatient} />
            )}

            {currentPath === '/patients' && (
              <PatientsPage
                onSelectPatient={handleSelectPatient}
                onNavigate={navigate}
                initialAction={initialAction}
              />
            )}

            {currentPath === '/patients/detail' && selectedPatientId && (
              <PatientDetailPage
                patientId={selectedPatientId}
                onBack={() => setCurrentPath('/patients')}
                onNavigateToAssessment={(pId) => {
                  setSelectedPatientId(pId);
                  setCurrentPath('/assessment');
                }}
              />
            )}

            {(currentPath === '/assessment' || currentPath === '/emotion-scan') && (
              <AssessmentPage
                preselectedPatientId={selectedPatientId || undefined}
                onNavigateToPatient={handleSelectPatient}
                onNavigateToDashboard={() => setCurrentPath('/dashboard')}
              />
            )}

            {currentPath === '/assistant' && <AssistantPage />}

            {currentPath === '/analytics' && <AnalyticsPage />}

            {currentPath === '/settings' && <SettingsPage />}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <PatientProvider>
        <MainLayout />
      </PatientProvider>
    </AuthProvider>
  );
}

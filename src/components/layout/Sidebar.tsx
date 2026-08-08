import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Brain,
  BarChart3,
  Settings,
  PlusCircle,
  Camera,
  Bot,
  FileCheck2,
  Database,
  Smile,
  LogOut
} from 'lucide-react';

interface SidebarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPath, onNavigate, isOpen, onCloseMobile }) => {
  const { userProfile, logout } = useAuth();

  const menuItems = [
    {
      id: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: '/patients',
      label: 'Patients Directory',
      icon: Users,
      badge: 'Live'
    },
    {
      id: '/assessment',
      label: 'Anxiety Questionnaire',
      icon: Brain,
      badge: 'Step 1'
    },
    {
      id: '/emotion-scan',
      label: 'Facial Emotion Scan',
      icon: Camera,
      badge: 'Step 2'
    },
    {
      id: '/result',
      label: 'Prediction & Frankl Scale',
      icon: FileCheck2,
      badge: 'Result'
    },
    {
      id: '/analytics',
      label: 'Analytics & Reports',
      icon: BarChart3,
      badge: null
    },
    {
      id: '/assistant',
      label: 'AI Dental Assistant',
      icon: Bot,
      badge: 'AI'
    },
    {
      id: '/settings',
      label: 'Settings & Firebase Sync',
      icon: Settings,
      badge: null
    }
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-30 md:hidden animate-in fade-in"
        />
      )}

      <aside
        className={`fixed md:sticky top-0 md:top-[57px] left-0 z-40 h-[calc(100vh)] md:h-[calc(100vh-57px)] w-64 bg-slate-900 text-slate-300 border-r border-slate-800 flex flex-col justify-between transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-4 space-y-6 overflow-y-auto">
          {/* Mobile Header inside drawer */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 md:hidden">
            <span className="font-bold text-white text-sm">PediPredict AI Menu</span>
            <button onClick={onCloseMobile} className="text-slate-400 hover:text-white text-xs px-2 py-1 bg-slate-800 rounded">
              Close
            </button>
          </div>

          {/* Quick Action Buttons */}
          <div className="space-y-2">
            <p className="px-3 text-[11px] font-bold tracking-wider text-teal-400 uppercase">
              Quick Actions
            </p>
            <div className="grid grid-cols-2 gap-2 px-1">
              <button
                onClick={() => {
                  onNavigate('/assessment');
                  onCloseMobile();
                }}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 text-slate-950 font-bold text-xs hover:brightness-110 shadow-sm transition-all"
              >
                <Brain className="w-4 h-4 mb-1" />
                <span>New Assessment</span>
              </button>

              <button
                onClick={() => {
                  onNavigate('/patients?action=add');
                  onCloseMobile();
                }}
                className="flex flex-col items-center justify-center p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs border border-slate-700 transition-all"
              >
                <PlusCircle className="w-4 h-4 mb-1 text-teal-400" />
                <span>Add Patient</span>
              </button>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            <p className="px-3 text-[11px] font-bold tracking-wider text-slate-400 uppercase mb-2">
              Main Menu
            </p>
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPath === item.id || (item.id !== '/' && currentPath.startsWith(`${item.id}`));

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                      : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-teal-400' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className="text-[10px] bg-teal-950 text-teal-300 font-bold px-1.5 py-0.5 rounded border border-teal-800">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Profile & Logout section at bottom */}
        {userProfile && (
          <div className="p-3 border-t border-slate-800/80 bg-slate-900/60 mt-auto">
            <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-800/60 border border-slate-700/50">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-teal-500 to-cyan-500 flex items-center justify-center text-slate-950 text-xs font-black shrink-0 uppercase">
                  {userProfile.displayName ? userProfile.displayName.charAt(0) : 'U'}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">
                    {userProfile.displayName || 'Specialist'}
                  </p>
                  <p className="text-[10px] text-teal-400 truncate">
                    {userProfile.email || 'Logged In'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  logout();
                  onCloseMobile();
                }}
                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-700/80 rounded-lg transition-colors shrink-0 flex items-center gap-1"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4 text-rose-400" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

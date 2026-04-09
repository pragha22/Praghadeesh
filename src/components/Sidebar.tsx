import React from 'react';
import { 
  FilePlus2, 
  FolderClock, 
  LayoutDashboard, 
  Database, 
  Settings, 
  LogOut,
  GraduationCap,
  History,
  Users,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../AuthContext';
import { Role } from '../types';

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
  const { profile, logout } = useAuth();

  const handleLogout = () => logout();

  const studentNav = [
    { group: 'MAIN', items: [
      { id: 'new-application', label: 'New Application', icon: FilePlus2 },
      { id: 'my-applications', label: 'My Applications', icon: FolderClock },
    ]},
  ];

  const staffNav = [
    { group: 'MANAGEMENT', items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'course-history', label: 'Course History', icon: History },
    ]},
    { group: 'SYSTEM', items: [
      { id: 'equivalency-db', label: 'Equivalency DB', icon: Database },
      { id: 'system-rules', label: 'System Rules', icon: Settings },
    ]},
  ];

  const navGroups = profile?.role === 'student' ? studentNav : staffNav;

  return (
    <aside className="w-[240px] bg-white border-r border-crx-gray-200 flex flex-col h-full z-20 shrink-0">
      <div className="p-6 flex items-center gap-3 border-b border-crx-gray-100">
        <div className="w-10 h-10 bg-crx-primary rounded-crx-md flex items-center justify-center text-white shadow-crx-md">
          <GraduationCap className="h-6 w-6" />
        </div>
        <div className="flex flex-col">
          <span className="text-crx-text-base font-bold text-crx-gray-900 leading-tight">EduCred</span>
          <span className="text-[10px] font-black text-crx-primary uppercase tracking-widest">Creatrix Campus</span>
        </div>
      </div>

      <nav className="flex-1 py-6 overflow-y-auto custom-scrollbar">
        {navGroups.map((group, gIdx) => (
          <div key={group.group} className={gIdx > 0 ? 'mt-8' : ''}>
            <p className="px-6 text-[10px] font-black text-crx-gray-400 uppercase tracking-widest mb-3">
              {group.group}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={`w-full flex items-center px-6 py-3 transition-all duration-200 relative group ${
                    activeView === item.id 
                      ? 'bg-crx-blue-tint-1 text-crx-primary font-semibold' 
                      : 'text-crx-gray-600 hover:bg-crx-gray-50 hover:text-crx-gray-900'
                  }`}
                >
                  {activeView === item.id && (
                    <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-crx-primary" />
                  )}
                  <item.icon className={`h-5 w-5 mr-3 transition-colors ${
                    activeView === item.id ? 'text-crx-primary' : 'text-crx-gray-400 group-hover:text-crx-gray-600'
                  }`} />
                  <span className="text-crx-text-sm">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-6 border-t border-crx-gray-100 bg-crx-gray-50/50">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 rounded-crx-full bg-crx-blue-tint-1 flex items-center justify-center text-crx-primary font-bold border border-crx-blue-tint-2 shadow-crx-sm">
            {profile?.displayName?.charAt(0) || profile?.email?.charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col overflow-hidden">
            <p className="text-crx-text-sm font-bold text-crx-gray-900 truncate">
              {profile?.displayName || profile?.email?.split('@')[0]}
            </p>
            <p className="text-[10px] text-crx-gray-500 font-bold uppercase tracking-wider">
              {profile?.role}
            </p>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className="w-full flex items-center px-4 py-2 text-crx-gray-500 hover:text-crx-error hover:bg-crx-error/5 rounded-crx transition-all text-crx-text-xs font-semibold uppercase tracking-wider"
        >
          <LogOut className="h-4 w-4 mr-3" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};

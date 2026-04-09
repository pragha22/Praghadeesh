import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  Search, 
  ChevronRight, 
  Clock, 
  CheckCircle2, 
  XCircle,
  AlertCircle,
  ArrowUpRight,
  Filter
} from 'lucide-react';
import { Application } from '../types';

interface AssessorDashboardProps {
  onReview: (id: string) => void;
  studentId?: string;
  searchTerm?: string;
}

export const AssessorDashboard: React.FC<AssessorDashboardProps> = ({ onReview, studentId, searchTerm = '' }) => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const res = await fetch('/api/applications');
        const data = await res.json();
        
        let filteredData = studentId 
          ? data.filter((app: Application) => app.studentId === studentId)
          : data;
          
        if (searchTerm) {
          const lowerSearch = searchTerm.toLowerCase();
          filteredData = filteredData.filter((app: Application) => 
            app.id.toLowerCase().includes(lowerSearch) || 
            app.studentEmail.toLowerCase().includes(lowerSearch)
          );
        }
          
        setApplications(filteredData);
      } catch (error) {
        console.error("AssessorDashboard: Error fetching applications:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchApps();
  }, [studentId, searchTerm]);

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Submitted': return 'crx-badge-info';
      case 'Pending Assessor': return 'crx-badge-warning';
      case 'Pending Registry': return 'crx-badge-info';
      case 'Finalised': return 'crx-badge-success';
      case 'Rejected': return 'crx-badge-error';
      default: return 'crx-badge-neutral';
    }
  };

  const stats = [
    { label: 'Pending Review', value: applications.filter(a => a.status === 'Submitted').length, color: 'text-crx-info', icon: Clock, bg: 'bg-crx-info/10' },
    { label: 'In Progress', value: applications.filter(a => a.status === 'Pending Assessor').length, color: 'text-crx-warning', icon: AlertCircle, bg: 'bg-crx-warning/10' },
    { label: 'Registry', value: applications.filter(a => a.status === 'Pending Registry').length, color: 'text-crx-primary', icon: Layers, bg: 'bg-crx-primary/10' },
    { label: 'Finalised', value: applications.filter(a => a.status === 'Finalised').length, color: 'text-crx-success', icon: CheckCircle2, bg: 'bg-crx-success/10' },
    { label: 'Rejected', value: applications.filter(a => a.status === 'Rejected').length, color: 'text-crx-error', icon: XCircle, bg: 'bg-crx-error/10' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="crx-card flex flex-col justify-between group">
            <div className="flex justify-between items-start">
              <div className={`p-2.5 rounded-crx-md ${stat.bg} ${stat.color} transition-transform group-hover:scale-110`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-crx-gray-300 group-hover:text-crx-gray-500 transition-colors" />
            </div>
            <div className="mt-4">
              <p className="text-crx-text-xs font-semibold text-crx-gray-500 uppercase tracking-wider">{stat.label}</p>
              <p className={`text-crx-text-3xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Application List */}
      <div className="crx-card !p-0 overflow-hidden">
        <div className="px-8 py-6 border-b border-crx-gray-200 flex justify-between items-center bg-crx-gray-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-crx-blue-tint-1 rounded-crx-md flex items-center justify-center text-crx-primary">
              <Layers className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-crx-text-xl font-bold text-crx-gray-900">Applications Queue</h2>
              <p className="text-crx-text-xs text-crx-gray-500 font-medium uppercase tracking-widest">Real-time update</p>
            </div>
          </div>
          <button className="crx-btn-secondary !py-2 !px-4 flex items-center gap-2 text-crx-text-sm">
            <Filter className="w-4 h-4" />
            Filter
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-crx-gray-50 border-b border-crx-gray-200">
                <th className="px-8 py-4 text-crx-text-xs font-semibold text-crx-gray-600 uppercase tracking-wider">Student & ID</th>
                <th className="px-8 py-4 text-crx-text-xs font-semibold text-crx-gray-600 uppercase tracking-wider">Application Type</th>
                <th className="px-8 py-4 text-crx-text-xs font-semibold text-crx-gray-600 uppercase tracking-wider">Term</th>
                <th className="px-8 py-4 text-crx-text-xs font-semibold text-crx-gray-600 uppercase tracking-wider">Status</th>
                <th className="px-8 py-4 text-right text-crx-text-xs font-semibold text-crx-gray-600 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crx-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-8 h-8 border-4 border-crx-gray-200 border-t-crx-primary rounded-full animate-spin"></div>
                      <p className="text-crx-text-sm text-crx-gray-500 font-medium">Loading applications...</p>
                    </div>
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center">
                    <div className="flex flex-col items-center gap-3 text-crx-gray-400">
                      <Layers className="w-12 h-12 opacity-20" />
                      <p className="text-crx-text-base font-medium">No applications found</p>
                      <p className="text-crx-text-sm">New requests will appear here automatically</p>
                    </div>
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr 
                    key={app.id} 
                    onClick={() => onReview(app.id)}
                    className="hover:bg-crx-gray-50 transition-all group cursor-pointer"
                  >
                    <td className="px-8 py-5">
                      <div className="flex flex-col">
                        <span className="text-crx-text-sm font-bold text-crx-gray-900 group-hover:text-crx-primary transition-colors">{app.studentEmail}</span>
                        <span className="text-crx-text-xs text-crx-gray-500 font-medium">#{app.id.slice(-8)}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`crx-badge ${app.type === 'transfer' ? 'crx-badge-info' : 'crx-badge-warning'}`}>
                        {app.type}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-crx-text-sm font-medium text-crx-gray-700">{app.term}</span>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`crx-badge ${getStatusBadgeClass(app.status)}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <button className="crx-btn-secondary !py-1.5 !px-3 !text-crx-text-xs !rounded-crx-sm flex items-center gap-1 ml-auto group-hover:bg-crx-primary group-hover:text-white group-hover:border-crx-primary transition-all">
                        Review
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

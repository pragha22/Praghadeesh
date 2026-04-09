import React, { useState, useEffect } from 'react';
import { Search, Filter, BookOpen, GraduationCap, Calendar, User, ArrowRight, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { Mapping, Course, Institution, Application } from '../types';
import { TARGET_COURSES } from '../constants';

interface AllData {
  mappings: Mapping[];
  courses: Course[];
  institutions: Institution[];
  applications: Application[];
}

export function CourseHistory({ onReview }: { onReview?: (id: string) => void }) {
  const [allData, setAllData] = useState<AllData | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch('/api/mappings');
        const data = await res.json();
        setAllData(data);
      } catch (error) {
        console.error("Error fetching history:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const filteredMappings = allData?.mappings.filter(m => {
    if (m.status === 'Pending') return false;
    if (filterStatus !== 'all' && m.status !== filterStatus) return false;

    const sourceCourses = m.sourceCourseIds.map(sid => allData.courses.find(c => c.id === sid));
    const institution = sourceCourses[0] ? allData.institutions.find(i => i.id === sourceCourses[0]?.institutionId) : null;
    
    const searchStr = searchTerm.toLowerCase();
    const matchesCourse = sourceCourses.some(c => 
      c?.courseCode.toLowerCase().includes(searchStr) || 
      c?.courseName.toLowerCase().includes(searchStr)
    );
    const matchesInst = institution?.name.toLowerCase().includes(searchStr);
    const matchesTarget = TARGET_COURSES[m.targetCourseId]?.title.toLowerCase().includes(searchStr) ||
                         TARGET_COURSES[m.targetCourseId]?.code.toLowerCase().includes(searchStr);

    return matchesCourse || matchesInst || matchesTarget;
  }) || [];

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-64">
        <div className="w-8 h-8 border-4 border-crx-gray-200 border-t-crx-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <nav className="flex items-center gap-2 text-crx-text-sm text-crx-gray-500 mb-2">
            <span>Home</span>
            <span>/</span>
            <span>Assessor</span>
            <span>/</span>
            <span className="text-crx-primary font-medium">Course History</span>
          </nav>
          <h1 className="text-crx-text-4xl font-bold text-crx-gray-900">Course History</h1>
          <p className="text-crx-gray-600 mt-1">Search and review all previously assessed course mappings.</p>
        </div>
      </header>

      <div className="crx-card !p-0 overflow-hidden">
        <div className="p-6 border-b border-crx-gray-200 bg-crx-gray-50/50 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-crx-gray-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search by course code, name, or institution..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="crx-input !pl-12"
            />
          </div>
          <div className="flex items-center gap-3">
            <Filter className="text-crx-gray-400 w-5 h-5" />
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="crx-input !w-48"
            >
              <option value="all">All Decisions</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-crx-gray-50 border-b border-crx-gray-200">
                <th className="px-6 py-4 text-crx-text-xs font-semibold text-crx-gray-600 uppercase tracking-wider">Source Course & Institution</th>
                <th className="px-6 py-4 text-crx-text-xs font-semibold text-crx-gray-600 uppercase tracking-wider">Target WOU Course</th>
                <th className="px-6 py-4 text-crx-text-xs font-semibold text-crx-gray-600 uppercase tracking-wider">Decision</th>
                <th className="px-6 py-4 text-crx-text-xs font-semibold text-crx-gray-600 uppercase tracking-wider">Score</th>
                <th className="px-6 py-4 text-crx-text-xs font-semibold text-crx-gray-600 uppercase tracking-wider">Assessed Date</th>
                <th className="px-6 py-4 text-crx-text-xs font-semibold text-crx-gray-600 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-crx-gray-200">
              {filteredMappings.length > 0 ? (
                filteredMappings.map((m) => {
                  const sourceCourses = m.sourceCourseIds.map(sid => allData?.courses.find(c => c.id === sid));
                  const institution = sourceCourses[0] ? allData?.institutions.find(i => i.id === sourceCourses[0]?.institutionId) : null;
                  const target = TARGET_COURSES[m.targetCourseId];
                  const app = allData?.applications.find(a => a.id === m.applicationId);

                  return (
                    <tr key={m.id} className="hover:bg-crx-gray-50 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="text-crx-text-sm font-bold text-crx-gray-900">
                            {sourceCourses.map(c => `${c?.courseCode} - ${c?.courseName}`).join(' + ')}
                          </span>
                          <span className="text-crx-text-xs text-crx-gray-500 mt-1 flex items-center gap-1">
                            <GraduationCap className="w-3 h-3" />
                            {institution?.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-crx bg-crx-blue-tint-1 flex items-center justify-center text-crx-primary">
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-crx-text-sm font-semibold text-crx-gray-800">{target?.code}</span>
                            <span className="text-crx-text-xs text-crx-gray-500">{target?.title}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className={`crx-badge ${m.status === 'Approved' ? 'crx-badge-success' : 'crx-badge-error'}`}>
                          {m.status}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="text-crx-text-sm font-bold text-crx-gray-900">{m.score || m.overallScore || 0}%</span>
                          <span className="text-[10px] text-crx-gray-400 uppercase font-black">Match Score</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="text-crx-text-sm text-crx-gray-700">
                            {app?.createdAt ? new Date(app.createdAt).toLocaleDateString() : 'N/A'}
                          </span>
                          <span className="text-[10px] text-crx-gray-400 uppercase font-black">App #{m.applicationId.slice(-6)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <button 
                          onClick={() => onReview?.(m.applicationId)}
                          className="p-2 text-crx-gray-400 hover:text-crx-primary hover:bg-crx-blue-tint-1 rounded-crx transition-all"
                          title="View Application"
                        >
                          <ArrowRight className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-3 text-crx-gray-400">
                      <Search className="w-12 h-12 opacity-20" />
                      <p className="text-crx-text-base font-medium">No historical matches found</p>
                      <p className="text-crx-text-sm">Try adjusting your search or filters</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

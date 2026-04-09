import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  CheckCircle2, 
  XCircle, 
  Download, 
  Target, 
  MessageSquare, 
  Link as LinkIcon, 
  Unlock, 
  FileText, 
  SplitSquareHorizontal, 
  ArrowRightLeft, 
  Percent, 
  Clock, 
  AlertCircle, 
  Plus, 
  Trash2,
  ChevronDown,
  Search,
  X,
  ChevronRight,
  GraduationCap,
  History,
  Layers,
  Layout,
  User
} from 'lucide-react';
import { Application, Institution, Course, Mapping, InternalCourse, ApplicationStatus } from '../types';
import { useAuth } from '../AuthContext';
import { TARGET_COURSES } from '../constants';

interface ApplicationDetailProps {
  applicationId: string;
  onBack: () => void;
}

export const ApplicationDetail: React.FC<ApplicationDetailProps> = ({ applicationId, onBack }) => {
  const [application, setApplication] = useState<Application | null>(null);
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [mappings, setMappings] = useState<Mapping[]>([]);
  const [allData, setAllData] = useState<{
    mappings: Mapping[];
    courses: Course[];
    institutions: Institution[];
    applications: Application[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'details' | 'mappings'>('details');
  const [targetSearchTerms, setTargetSearchTerms] = useState<Record<string, string>>({});
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const { profile } = useAuth();

  const isMatch = (str1: string, str2: string) => {
    if (!str1 || !str2) return false;
    const s1 = str1.toLowerCase().trim();
    const s2 = str2.toLowerCase().trim();
    // Simple overlap check: if one contains the other or if they share significant words
    if (s1.includes(s2) || s2.includes(s1)) return true;
    
    const words1 = s1.split(/\W+/).filter(w => w.length > 3);
    const words2 = s2.split(/\W+/).filter(w => w.length > 3);
    return words1.some(w => words2.includes(w));
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/applications/${applicationId}`);
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        
        setApplication(data);
        setInstitutions(data.institutions || []);
        setCourses(data.courses || []);
        setMappings(data.mappings || []);
      } catch (error) {
        console.error("Error fetching application details:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchHistory = async () => {
      try {
        const res = await fetch('/api/mappings');
        const data = await res.json();
        setAllData(data);
      } catch (error) {
        console.error("Error fetching history:", error);
      }
    };

    fetchData();
    fetchHistory();
  }, [applicationId]);

  const getHistoricalMatch = (sourceCourse: Course, currentInstitution: Institution | undefined) => {
    if (!allData || !currentInstitution) return null;

    // Find other mappings for the same course and institution
    const match = allData.mappings.find(m => {
      if (m.applicationId === applicationId) return false;
      if (m.status === 'Pending') return false;

      return m.sourceCourseIds.some(sid => {
        const histCourse = allData.courses.find(c => c.id === sid);
        if (!histCourse) return false;

        const histInst = allData.institutions.find(i => i.id === histCourse.institutionId);
        if (!histInst) return false;

        return (
          histCourse.courseCode.toLowerCase().trim() === sourceCourse.courseCode.toLowerCase().trim() &&
          histCourse.courseName.toLowerCase().trim() === sourceCourse.courseName.toLowerCase().trim() &&
          histInst.name.toLowerCase().trim() === currentInstitution.name.toLowerCase().trim()
        );
      });
    });

    return match;
  };

  const handleUpdateMapping = async (mappingId: string, updates: Partial<Mapping>) => {
    try {
      const res = await fetch(`/api/mappings/${mappingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        setMappings(mappings.map(m => m.id === mappingId ? { ...m, ...updates } : m));
      }
    } catch (error) {
      console.error("Error updating mapping:", error);
    }
  };

  const handleAddMapping = async () => {
    const newMapping: Partial<Mapping> = {
      applicationId,
      targetCourseIds: [],
      sourceCourseIds: [],
      mappingMode: 'many-to-many',
      status: 'Pending',
      remarks: '',
      cloScores: []
    };

    try {
      const res = await fetch('/api/mappings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMapping),
      });
      const data = await res.json();
      if (data.id) {
        setMappings([...mappings, data]);
      }
    } catch (error) {
      console.error("Error adding mapping:", error);
    }
  };

  const handleDeleteMapping = async (mappingId: string) => {
    try {
      const res = await fetch(`/api/mappings/${mappingId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setMappings(mappings.filter(m => m.id !== mappingId));
      }
    } catch (error) {
      console.error("Error deleting mapping:", error);
    }
  };

  const handleUpdateStatus = async (status: ApplicationStatus) => {
    if (!application) return;
    try {
      const res = await fetch(`/api/applications/${applicationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setApplication({ ...application, status });
      }
    } catch (error) {
      console.error("Error updating application status:", error);
    }
  };

  if (loading) return (
    <div className="p-16 text-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-crx-gray-200 border-t-crx-primary rounded-full animate-spin"></div>
        <p className="text-crx-text-sm text-crx-gray-500 font-medium">Loading application details...</p>
      </div>
    </div>
  );
  if (!application) return (
    <div className="p-16 text-center">
      <div className="flex flex-col items-center gap-3 text-crx-error">
        <AlertCircle className="w-12 h-12 opacity-20" />
        <p className="text-crx-text-base font-bold">Application not found</p>
        <button onClick={onBack} className="crx-btn-secondary mt-4">Back to Dashboard</button>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="crx-btn-secondary !py-2 !px-4 flex items-center gap-2 text-crx-text-sm">
          <ArrowLeft className="h-4 w-4" /> 
          Back to Queue
        </button>
        <div className="flex gap-3">
          <button className="crx-btn-secondary flex items-center gap-2">
            <Download className="h-4 w-4" /> Export PDF
          </button>
          
          {(profile?.role === 'assessor' || profile?.role === 'registry') && application.status === 'Submitted' && (
            <button 
              onClick={() => handleUpdateStatus('Pending Registry')}
              className="crx-btn-primary flex items-center gap-2"
            >
              <ArrowRightLeft className="h-4 w-4" /> Send to Registry
            </button>
          )}

          {profile?.role === 'registry' && application.status === 'Pending Registry' && (
            <button 
              onClick={() => handleUpdateStatus('Finalised')}
              className="crx-btn-primary flex items-center gap-2"
            >
              <CheckCircle2 className="h-4 w-4" /> Mark Finalised
            </button>
          )}

          {(profile?.role === 'assessor' || profile?.role === 'registry') && application.status !== 'Finalised' && application.status !== 'Rejected' && (
            <button 
              onClick={() => handleUpdateStatus('Rejected')}
              className="crx-btn-error flex items-center gap-2"
            >
              <XCircle className="h-4 w-4" /> Reject Application
            </button>
          )}
        </div>
      </div>

      {/* Header Card */}
      <div className="crx-card !p-0 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-crx-blue-tint-1 rounded-bl-full -z-10 opacity-30"></div>
        <div className="p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-6">
            <div className="h-20 w-20 rounded-crx-md bg-crx-primary text-white flex items-center justify-center text-crx-text-3xl font-bold shadow-crx-md">
              {application.studentEmail.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-crx-text-2xl font-bold text-crx-gray-900">{application.studentEmail}</h2>
              <div className="flex flex-wrap items-center gap-3 mt-2">
                <span className="crx-badge crx-badge-info uppercase tracking-widest">{application.type}</span>
                <span className="text-crx-text-xs font-black text-crx-gray-400 uppercase tracking-widest">ID: #{application.id.slice(-8)}</span>
                <span className="text-crx-text-xs font-black text-crx-gray-400 uppercase tracking-widest">Term: {application.term}</span>
                <span className={`crx-badge ${
                  application.status === 'Finalised' ? 'crx-badge-success' : 
                  application.status === 'Rejected' ? 'crx-badge-error' : 'crx-badge-warning'
                }`}>
                  {application.status}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Finalised Summary Alert for Students */}
      {application.status === 'Finalised' && profile?.role === 'student' && (
        <div className="bg-crx-primary text-white p-6 rounded-crx-md shadow-crx-md flex items-center justify-between animate-in zoom-in-95 duration-500">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-crx-sm">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-crx-text-lg font-bold">Application Finalised</h3>
              <p className="text-crx-blue-tint-1 text-crx-text-sm font-medium">Your credit transfer request has been processed. Review the individual course decisions below.</p>
            </div>
          </div>
          <div className="hidden md:block px-6 py-2 bg-white/10 rounded-crx-sm border border-white/20">
            <p className="text-[10px] font-black uppercase tracking-widest opacity-70">Approved Credits</p>
            <p className="text-crx-text-xl font-bold">
              {mappings.filter(m => m.status === 'Approved').length * 3} Credits
            </p>
          </div>
        </div>
      )}

      {/* Mappings Review */}
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h3 className="text-crx-text-xl font-bold text-crx-gray-900">Course Equivalency Mappings</h3>
          {(profile?.role === 'assessor' || profile?.role === 'registry') && (
            <button 
              onClick={handleAddMapping}
              className="crx-btn-primary flex items-center gap-2"
            >
              <Plus className="h-4 w-4" /> Add New Mapping
            </button>
          )}
        </div>

        {mappings.length === 0 ? (
          <div className="crx-card p-16 text-center">
            <div className="bg-crx-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="h-10 w-10 text-crx-gray-300" />
            </div>
            <h3 className="text-crx-text-xl font-bold text-crx-gray-900">No Mappings Found</h3>
            <p className="text-crx-gray-500 mt-2 max-w-md mx-auto">This application was submitted without any course mappings. Please contact the student to provide the necessary course equivalency details.</p>
          </div>
        ) : mappings.map((mapping, idx) => {
          const targets = mapping.targetCourseIds?.map(tid => TARGET_COURSES[tid]).filter(Boolean) || [];
          const sources = courses.filter(c => (mapping.sourceCourseIds || []).includes(c.id));
          
          return (
            <div key={mapping.id} className="crx-card !p-0 overflow-visible animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${idx * 100}ms` }}>
              <div className="bg-crx-gray-50/50 p-6 border-b border-crx-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex-1 flex flex-col md:flex-row md:items-center gap-6">
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="p-3 bg-white rounded-crx-md shadow-crx-sm border border-crx-gray-200 text-crx-primary">
                      <Target className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase text-crx-primary tracking-widest bg-crx-blue-tint-1 px-2 py-0.5 rounded border border-crx-primary/10">Target WOU Course(s)</span>
                      <h3 className="text-crx-text-sm font-bold text-crx-gray-900 mt-0.5">Equivalency Mapping #{idx + 1}</h3>
                    </div>
                  </div>

                  <div className="flex-1 relative">
                    {(profile?.role === 'assessor' || profile?.role === 'registry') ? (
                      <div className="relative">
                        <div 
                          onClick={() => setOpenDropdownId(openDropdownId === mapping.id ? null : mapping.id)}
                          className="crx-input flex flex-wrap gap-2 items-center cursor-pointer min-h-[44px] !py-2 !pr-10"
                        >
                          {(mapping.targetCourseIds || []).length > 0 ? (
                            (mapping.targetCourseIds || []).map(tid => {
                              const tc = TARGET_COURSES[tid];
                              if (!tc) return null;
                              return (
                                <span key={tid} className="inline-flex items-center gap-1.5 px-2 py-1 bg-crx-primary text-white text-[10px] font-bold rounded-crx-sm">
                                  {tc.code}
                                  <X 
                                    className="h-3 w-3 cursor-pointer hover:text-crx-blue-tint-1" 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const newIds = (mapping.targetCourseIds || []).filter(id => id !== tid);
                                      handleUpdateMapping(mapping.id, { targetCourseIds: newIds });
                                    }}
                                  />
                                </span>
                              );
                            })
                          ) : (
                            <span className="text-crx-gray-400 text-crx-text-sm">Select target courses...</span>
                          )}
                          <ChevronDown className={`absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-crx-gray-400 transition-transform ${openDropdownId === mapping.id ? 'rotate-180' : ''}`} />
                        </div>

                        {openDropdownId === mapping.id && (
                          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-crx-gray-200 rounded-crx-md shadow-crx-lg z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                            <div className="p-3 border-b border-crx-gray-100 bg-crx-gray-50">
                              <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-crx-gray-400" />
                                <input 
                                  autoFocus
                                  type="text"
                                  placeholder="Search target courses..."
                                  value={targetSearchTerms[mapping.id] || ''}
                                  onChange={(e) => setTargetSearchTerms({ ...targetSearchTerms, [mapping.id]: e.target.value })}
                                  className="w-full bg-white border border-crx-gray-200 rounded-crx-sm pl-9 pr-3 py-2 text-crx-text-xs focus:ring-2 focus:ring-crx-primary outline-none"
                                  onClick={(e) => e.stopPropagation()}
                                />
                              </div>
                            </div>
                            <div className="max-h-60 overflow-y-auto custom-scrollbar">
                              {Object.values(TARGET_COURSES)
                                .filter(tc => {
                                  const search = (targetSearchTerms[mapping.id] || '').toLowerCase();
                                  return tc.code.toLowerCase().includes(search) || tc.title.toLowerCase().includes(search);
                                })
                                .map(tc => {
                                  const isSelected = (mapping.targetCourseIds || []).includes(tc.id);
                                  return (
                                    <div 
                                      key={tc.id}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        const ids = mapping.targetCourseIds || [];
                                        const newIds = isSelected 
                                          ? ids.filter(id => id !== tc.id)
                                          : (['one-to-one', 'many-to-one'].includes(mapping.mappingMode!) ? [tc.id] : [...ids, tc.id]);
                                        handleUpdateMapping(mapping.id, { targetCourseIds: newIds });
                                        if (['one-to-one', 'many-to-one'].includes(mapping.mappingMode!)) {
                                          setOpenDropdownId(null);
                                        }
                                      }}
                                      className={`px-4 py-3 flex items-center justify-between cursor-pointer transition-colors ${
                                        isSelected ? 'bg-crx-blue-tint-1' : 'hover:bg-crx-gray-50'
                                      }`}
                                    >
                                      <div className="flex flex-col">
                                        <span className="text-crx-text-xs font-bold text-crx-gray-900">{tc.code}</span>
                                        <span className="text-[10px] text-crx-gray-500">{tc.title}</span>
                                      </div>
                                      {isSelected && <CheckCircle2 className="h-4 w-4 text-crx-primary" />}
                                    </div>
                                  );
                                })}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {(mapping.targetCourseIds || []).map(tid => {
                          const tc = TARGET_COURSES[tid];
                          if (!tc) return null;
                          return (
                            <div key={tid} className="px-3 py-1.5 bg-crx-gray-100 border border-crx-gray-200 rounded-crx-sm">
                              <p className="text-[10px] font-bold text-crx-gray-900">{tc.code} - {tc.title}</p>
                              <p className="text-[8px] text-crx-gray-500">{tc.credits} Credits</p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="bg-white px-4 py-2 rounded-crx-md border border-crx-gray-200 shadow-crx-sm hover:border-crx-primary/30 transition-colors group/mode">
                    <span className="text-[10px] font-black text-crx-gray-400 uppercase block mb-1">Mapping Mode</span>
                    {(profile?.role === 'assessor' || profile?.role === 'registry') ? (
                      <div className="flex items-center gap-2">
                        <select 
                          value={mapping.mappingMode ?? 'many-to-many'}
                          onChange={(e) => handleUpdateMapping(mapping.id, { mappingMode: e.target.value as any })}
                          className="text-crx-text-sm font-bold text-crx-primary bg-transparent border-none focus:ring-0 cursor-pointer p-0 appearance-none pr-6 relative z-10"
                        >
                          <option value="one-to-one">1:1 (Single)</option>
                          <option value="one-to-many">1:N (Split)</option>
                          <option value="many-to-one">N:1 (Combined)</option>
                          <option value="many-to-many">N:N (Complex)</option>
                        </select>
                        <ChevronDown className="h-3.5 w-3.5 text-crx-primary -ml-5 pointer-events-none group-hover/mode:translate-y-0.5 transition-transform" />
                      </div>
                    ) : (
                      <span className="text-crx-text-sm font-bold text-crx-gray-700 capitalize">{(mapping.mappingMode ?? 'many-to-many').replace('-', ' ')}</span>
                    )}
                  </div>
                  {(profile?.role === 'assessor' || profile?.role === 'registry') && (
                    <button 
                      onClick={() => handleDeleteMapping(mapping.id)}
                      className="p-3 bg-white text-crx-gray-400 hover:text-crx-error hover:bg-crx-error/5 border border-crx-gray-200 rounded-crx-md transition-all shadow-crx-sm"
                      title="Delete Mapping"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="p-8 flex flex-col lg:flex-row gap-12">
                {/* Source Courses */}
                <div className="flex-1 space-y-6">
                  <h4 className="text-crx-text-xs font-black text-crx-gray-400 uppercase tracking-widest mb-4">Source Courses Selection</h4>
                  <div className="grid grid-cols-1 gap-3">
                    {courses.map(source => {
                      const institution = institutions.find(i => i.id === source.institutionId);
                      const isSelected = (mapping.sourceCourseIds || []).includes(source.id);
                      
                      if (!isSelected && profile?.role === 'student') return null;

                      return (
                        <div key={source.id} className={`bg-crx-gray-50 p-6 rounded-crx-md border transition-all relative group ${
                          isSelected ? 'border-crx-primary/30 shadow-crx-sm' : 'border-crx-gray-200'
                        }`}>
                          {(profile?.role === 'assessor' || profile?.role === 'registry') && (
                            <label className="absolute top-4 right-4 cursor-pointer">
                              <input 
                                type="checkbox"
                                className="hidden"
                                checked={!!isSelected}
                                onChange={(e) => {
                                  const ids = mapping.sourceCourseIds || [];
                                  const newIds = e.target.checked 
                                    ? (['one-to-one', 'one-to-many'].includes(mapping.mappingMode!) ? [source.id] : [...ids, source.id])
                                    : ids.filter(id => id !== source.id);
                                  handleUpdateMapping(mapping.id, { sourceCourseIds: newIds });
                                }}
                              />
                              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                                isSelected ? 'bg-crx-primary border-crx-primary' : 'bg-white border-crx-gray-200'
                              }`}>
                                {isSelected && <CheckCircle2 className="h-4 w-4 text-white" />}
                              </div>
                            </label>
                          )}
                        
                        {/* Historical Match Info */}
                        {(profile?.role === 'assessor' || profile?.role === 'registry') && (() => {
                          const histMatch = getHistoricalMatch(source, institution);
                          if (!histMatch) return null;
                          const histTargets = histMatch.targetCourseIds?.map(tid => TARGET_COURSES[tid]).filter(Boolean) || [];
                          const histApp = allData?.applications.find(a => a.id === histMatch.applicationId);
                          
                          return (
                            <div className="mt-3 bg-crx-blue-tint-1 border border-crx-primary/10 rounded-crx-md p-4 animate-in fade-in zoom-in-95 shadow-crx-sm">
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                  <div className="p-1.5 bg-crx-primary rounded-crx-sm">
                                    <Clock className="h-3.5 w-3.5 text-white" />
                                  </div>
                                  <span className="text-[10px] font-black text-crx-primary uppercase tracking-widest">Historical Match Found</span>
                                </div>
                                <span className={`crx-badge ${
                                  histMatch.status === 'Approved' ? 'crx-badge-success' : 'crx-badge-error'
                                }`}>
                                  Prev: {histMatch.status}
                                </span>
                              </div>
                              
                              <div className="space-y-3 mb-4">
                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <p className="text-[8px] font-black text-crx-gray-400 uppercase tracking-widest mb-0.5">Mapped To</p>
                                    <div className="space-y-1">
                                      {histTargets.map(ht => (
                                        <p key={ht.id} className="text-crx-text-xs font-bold text-crx-gray-900">
                                          {ht.code} - {ht.title}
                                        </p>
                                      ))}
                                      {histTargets.length === 0 && <p className="text-crx-text-xs font-bold text-crx-gray-900">Unknown Course</p>}
                                    </div>
                                  </div>
                                  <div>
                                    <p className="text-[8px] font-black text-crx-gray-400 uppercase tracking-widest mb-0.5">Student</p>
                                    <p className="text-crx-text-xs font-bold text-crx-gray-900 truncate" title={histApp?.studentEmail}>
                                      {histApp?.studentEmail || 'Unknown'}
                                    </p>
                                  </div>
                                </div>

                                <div className="grid grid-cols-3 gap-2">
                                  <div>
                                    <p className="text-[8px] font-black text-crx-gray-400 uppercase tracking-widest mb-0.5">Score</p>
                                    <p className="text-crx-text-xs font-bold text-crx-gray-900">{histMatch.score || histMatch.overallScore || 0}%</p>
                                  </div>
                                  <div>
                                    <p className="text-[8px] font-black text-crx-gray-400 uppercase tracking-widest mb-0.5">App ID</p>
                                    <p className="text-crx-text-xs font-bold text-crx-gray-900">#{histMatch.applicationId.slice(-6)}</p>
                                  </div>
                                  <div>
                                    <p className="text-[8px] font-black text-crx-gray-400 uppercase tracking-widest mb-0.5">Date</p>
                                    <p className="text-crx-text-xs font-bold text-crx-gray-900">
                                      {histApp?.createdAt ? new Date(histApp.createdAt).toLocaleDateString() : 'N/A'}
                                    </p>
                                  </div>
                                </div>

                                {histMatch.remarks && (
                                  <div className="bg-white/50 p-2 rounded-crx-sm border border-crx-primary/5">
                                    <p className="text-[8px] font-black text-crx-gray-400 uppercase tracking-widest mb-1">Previous Remarks</p>
                                    <p className="text-[10px] text-crx-gray-700 italic leading-relaxed">"{histMatch.remarks}"</p>
                                  </div>
                                )}
                              </div>

                              <button 
                                onClick={() => {
                                  handleUpdateMapping(mapping.id, {
                                    status: histMatch.status,
                                    score: histMatch.score,
                                    overallScore: histMatch.overallScore,
                                    cloScores: histMatch.cloScores,
                                    remarks: `Auto-populated from historical match (Prev App ID: ${histMatch.applicationId})`
                                  });
                                }}
                                className="w-full crx-btn-primary !py-2 !text-[10px] !uppercase !tracking-widest flex items-center justify-center gap-2"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" /> Apply Previous Decision
                              </button>
                            </div>
                          );
                        })()}

                      <div className="flex gap-4 mt-3">
                        <span className="bg-crx-gray-100 text-crx-gray-700 px-2 py-0.5 rounded-crx-sm text-[10px] font-black uppercase tracking-wider">
                          {source.creditHours} Credits
                        </span>
                        <span className="bg-crx-gray-100 text-crx-gray-700 px-2 py-0.5 rounded-crx-sm text-[10px] font-black uppercase tracking-wider">
                          Grade: {source.grade}
                        </span>
                      </div>
                      
                      {/* Comparison Details */}
                      <div className="mt-4 grid grid-cols-2 gap-4 pt-4 border-t border-crx-gray-200">
                        <div className="space-y-2">
                          <p className="text-[10px] font-black text-crx-gray-400 uppercase tracking-widest">Source Topics</p>
                          <ul className="text-[10px] text-crx-gray-600 list-disc pl-3 space-y-1">
                            {source.topics?.map((t, i) => {
                              const hasMatch = targets.some(target => target?.topics?.some(tt => isMatch(t, tt)));
                              return (
                                <li key={i} className={`flex items-center gap-1.5 px-1.5 py-0.5 rounded transition-colors ${
                                  hasMatch ? "text-crx-primary bg-crx-blue-tint-1 font-bold" : ""
                                }`}>
                                  {hasMatch && <CheckCircle2 className="h-3 w-3 text-crx-primary shrink-0" />}
                                  <span>{t}</span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                        <div className="space-y-2">
                          <p className="text-[10px] font-black text-crx-gray-400 uppercase tracking-widest">Source CLOs</p>
                          <ul className="text-[10px] text-crx-gray-600 list-disc pl-3 space-y-1">
                            {source.clos?.map((c, i) => {
                              const hasMatch = targets.some(target => target?.clos?.some(tc => isMatch(c.description, tc)));
                              return (
                                <li key={i} className={`flex items-center gap-1.5 px-1.5 py-0.5 rounded transition-colors ${
                                  hasMatch ? "text-crx-primary bg-crx-blue-tint-1 font-bold" : ""
                                }`}>
                                  {hasMatch && <CheckCircle2 className="h-3 w-3 text-crx-primary shrink-0" />}
                                  <span>{c.description}</span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>

                      <button className="mt-4 flex items-center text-[10px] font-black text-crx-primary uppercase tracking-wider hover:text-crx-primary/80">
                        <FileText className="h-3 w-3 mr-1.5" /> View Syllabus
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="hidden lg:flex flex-col items-center justify-center">
                  <div className="h-full w-px bg-crx-gray-100 relative">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-2 bg-white border border-crx-gray-200 rounded-full text-crx-primary shadow-crx-sm">
                      <ArrowRightLeft className="h-4 w-4" />
                    </div>
                  </div>
                </div>

                  {/* Target Course Details for Comparison */}
                  <div className="flex-1 space-y-6">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-crx-text-xs font-black text-crx-gray-400 uppercase tracking-widest">Target Course Requirements</h4>
                      {targets.length > 0 && (
                        <span className="text-crx-text-xs font-bold text-crx-primary bg-crx-blue-tint-1 px-3 py-1 rounded-crx-sm border border-crx-primary/10">
                          {targets.reduce((sum, t) => sum + t.credits, 0)} Total Credits
                        </span>
                      )}
                    </div>
                    {targets.length > 0 ? (
                      <div className="bg-crx-blue-tint-2 p-6 rounded-crx-md border border-crx-primary/10 space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-3">
                            <p className="text-[10px] font-black text-crx-primary uppercase tracking-widest">Internal Topics</p>
                            <ul className="text-[10px] text-crx-gray-700 list-none space-y-2">
                              {targets.map(target => (
                                <React.Fragment key={target.id}>
                                  <p className="text-[8px] font-bold text-crx-gray-400 uppercase mt-2">{target.code}</p>
                                  {target.topics?.map((t, i) => {
                                    const hasMatch = sources.some(s => s.topics?.some(st => isMatch(t, st)));
                                    return (
                                      <li key={i} className={`font-medium px-2 py-1 rounded-crx-sm border transition-all ${
                                        hasMatch 
                                          ? "text-crx-primary bg-crx-blue-tint-1 border-crx-primary/20 shadow-crx-sm" 
                                          : "text-crx-gray-600 border-transparent"
                                      }`}>
                                        <div className="flex items-center gap-2">
                                          {hasMatch && <CheckCircle2 className="h-3 w-3 text-crx-primary shrink-0" />}
                                          <span>{t}</span>
                                        </div>
                                      </li>
                                    );
                                  })}
                                </React.Fragment>
                              ))}
                            </ul>
                          </div>
                          <div className="space-y-3">
                            <p className="text-[10px] font-black text-crx-primary uppercase tracking-widest">Internal CLOs & Scoring</p>
                            <ul className="text-[10px] text-crx-gray-700 list-none space-y-2">
                              {targets.map(target => (
                                <React.Fragment key={target.id}>
                                  <p className="text-[8px] font-bold text-crx-gray-400 uppercase mt-2">{target.code}</p>
                                  {target.clos?.map((c, i) => {
                                    const hasMatch = sources.some(s => s.clos?.some(sc => isMatch(c, sc.description)));
                                    const currentScores = mapping.cloScores || [];
                                    const scoreIdx = targets.slice(0, targets.indexOf(target)).reduce((sum, t) => sum + t.clos.length, 0) + i;
                                    
                                    return (
                                      <li key={i} className={`font-medium px-2 py-2 rounded-crx-sm border transition-all ${
                                        hasMatch 
                                          ? "text-crx-primary bg-crx-blue-tint-1 border-crx-primary/20 shadow-crx-sm" 
                                          : "text-crx-gray-600 border-crx-gray-100 bg-white"
                                      }`}>
                                        <div className="flex items-center justify-between gap-4">
                                          <div className="flex items-center gap-2 flex-1">
                                            {hasMatch && <CheckCircle2 className="h-3 w-3 text-crx-primary shrink-0" />}
                                            <span className="line-clamp-2">{c}</span>
                                          </div>
                                          
                                          <div className="flex items-center gap-1 shrink-0">
                                            {(profile?.role === 'assessor' || profile?.role === 'registry') ? (
                                              <input 
                                                type="number"
                                                min="0"
                                                max="100"
                                                value={currentScores[scoreIdx] ?? 0}
                                                onChange={(e) => {
                                                  const newScores = [...currentScores];
                                                  newScores[scoreIdx] = Number(e.target.value);
                                                  const totalScore = newScores.reduce((sum, s) => sum + s, 0);
                                                  handleUpdateMapping(mapping.id, { 
                                                    cloScores: newScores,
                                                    score: totalScore
                                                  });
                                                }}
                                                className="w-12 bg-white border border-crx-gray-200 rounded-crx-sm p-1 text-[10px] font-bold text-center focus:ring-1 focus:ring-crx-primary outline-none"
                                              />
                                            ) : (
                                              <span className="text-[10px] font-black text-crx-primary">
                                                {currentScores[scoreIdx] || 0}
                                              </span>
                                            )}
                                            <span className="text-[8px] font-black text-crx-gray-400">PTS</span>
                                          </div>
                                        </div>
                                      </li>
                                    );
                                  })}
                                </React.Fragment>
                              ))}
                            </ul>
                          </div>
                        </div>
  
                        {/* Compliance Checks */}
                        <div className="grid grid-cols-1 gap-2">
                          <div className={`p-2 rounded-crx-md border text-center ${
                            sources.reduce((sum, s) => sum + s.creditHours, 0) >= targets.reduce((sum, t) => sum + t.credits, 0)
                              ? 'bg-crx-success/10 border-crx-success/20 text-crx-success' 
                              : 'bg-crx-warning/10 border-crx-warning/20 text-crx-warning'
                          }`}>
                            <p className="text-[8px] font-black uppercase tracking-widest">Credit Compliance</p>
                            <p className="text-crx-text-xs font-bold">{sources.reduce((sum, s) => sum + s.creditHours, 0)} / {targets.reduce((sum, t) => sum + t.credits, 0)} Credits</p>
                          </div>
                        </div>

                      {/* Assessment Panel */}
                      <div className="pt-6 border-t border-crx-blue-tint-1">
                        <div className="flex justify-between items-center mb-4">
                          <h4 className="text-crx-text-xs font-black text-crx-primary uppercase tracking-widest">Assessor Evaluation</h4>
                          {mapping.score !== undefined && (
                            <div className="flex items-center gap-2 bg-crx-primary text-white px-3 py-1 rounded-full shadow-crx-sm">
                              <Percent className="h-3 w-3" />
                              <span className="text-[10px] font-black uppercase tracking-widest">Total Score: {mapping.score} Pts</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="space-y-4">
                          {/* Overall Equivalency Score */}
                          {(profile?.role === 'assessor' || profile?.role === 'registry') && (
                            <div className="bg-white p-4 rounded-crx-md border border-crx-gray-200 mb-4 shadow-crx-sm">
                              <label className="block text-[10px] font-black text-crx-gray-500 uppercase mb-2 flex items-center">
                                <Percent className="h-3 w-3 mr-1.5 text-crx-primary" />
                                Manual Overall Equivalency Score (%)
                              </label>
                              <div className="flex items-center gap-3">
                                <input 
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={mapping.overallScore ?? 0}
                                  onChange={(e) => handleUpdateMapping(mapping.id, { overallScore: Number(e.target.value) })}
                                  className="w-24 bg-crx-gray-50 border border-crx-gray-200 rounded-crx-sm p-2 text-crx-text-sm font-bold focus:ring-2 focus:ring-crx-primary outline-none"
                                  placeholder="0"
                                />
                                <span className="text-crx-text-sm font-bold text-crx-gray-400">%</span>
                              </div>
                            </div>
                          )}

                          {/* Student View of Overall Score */}
                          {profile?.role === 'student' && mapping.overallScore !== undefined && (
                            <div className="bg-white p-4 rounded-crx-md border border-crx-gray-200 shadow-crx-sm mb-4">
                              <p className="text-[10px] font-black text-crx-gray-400 uppercase mb-1">Overall Equivalency Score</p>
                              <p className="text-crx-text-xl font-bold text-crx-primary">{mapping.overallScore}%</p>
                            </div>
                          )}

                          {/* Decision Section */}
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <label className="block text-[10px] font-black text-crx-gray-400 uppercase">Mapping Status</label>
                              <div className={`crx-badge ${
                                mapping.status === 'Approved' 
                                  ? 'crx-badge-success' 
                                  : mapping.status === 'Rejected'
                                  ? 'crx-badge-error'
                                  : 'crx-badge-warning'
                              }`}>
                                {mapping.status === 'Approved' ? <CheckCircle2 className="h-3 w-3" /> : mapping.status === 'Rejected' ? <XCircle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                                {mapping.status || 'Pending'}
                              </div>
                            </div>

                            {mapping.status === 'Approved' && mapping.score !== undefined && (
                              <div className="bg-crx-success text-white p-4 rounded-crx-md shadow-crx-md flex justify-between items-center animate-in zoom-in-95">
                                <div>
                                  <p className="text-[10px] font-black uppercase opacity-80">Calculated Equivalency Score</p>
                                  <p className="text-crx-text-2xl font-bold">{mapping.score} <span className="text-crx-text-sm opacity-80">Points</span></p>
                                </div>
                                <div className="p-2 bg-white/20 rounded-crx-sm">
                                  <CheckCircle2 className="h-6 w-6" />
                                </div>
                              </div>
                            )}

                            {(profile?.role === 'assessor' || profile?.role === 'registry') && (
                              <div className="space-y-3 pt-2 border-t border-crx-gray-100">
                                <p className="text-[10px] font-black text-crx-gray-400 uppercase tracking-widest">Update Decision</p>
                                <div className="flex gap-2">
                                  <button 
                                    onClick={() => handleUpdateMapping(mapping.id, { status: 'Approved' })}
                                    className={`flex-1 py-3 rounded-crx font-bold transition-all flex items-center justify-center ${
                                      mapping.status === 'Approved' ? 'bg-crx-success text-white shadow-crx-md' : 'bg-white border border-crx-gray-200 text-crx-gray-600 hover:border-crx-success'
                                    }`}
                                  >
                                    <CheckCircle2 className="h-4 w-4 mr-2" /> Approve
                                  </button>
                                  <button 
                                    onClick={() => handleUpdateMapping(mapping.id, { status: 'Rejected' })}
                                    className={`flex-1 py-3 rounded-crx font-bold transition-all flex items-center justify-center ${
                                      mapping.status === 'Rejected' ? 'bg-crx-error text-white shadow-crx-md' : 'bg-white border border-crx-gray-200 text-crx-gray-600 hover:border-crx-error'
                                    }`}
                                  >
                                    <XCircle className="h-4 w-4 mr-2" /> Reject
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Remarks Section */}
                          <div>
                            <label className="crx-label">Remarks</label>
                            {profile?.role === 'student' ? (
                              <div className="bg-crx-gray-50 p-4 rounded-crx-md border border-crx-gray-200 min-h-[60px]">
                                <p className="text-crx-text-sm text-crx-gray-600 italic">
                                  {mapping.remarks || 'No remarks provided.'}
                                </p>
                              </div>
                            ) : (
                              <textarea 
                                value={mapping.remarks ?? ''}
                                onChange={(e) => handleUpdateMapping(mapping.id, { remarks: e.target.value })}
                                className="crx-input h-24 resize-none"
                                placeholder="Add evaluation notes..."
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-crx-gray-50 p-12 rounded-crx-md border border-dashed border-crx-gray-200 flex flex-col items-center justify-center text-center">
                      <Target className="h-8 w-8 text-crx-gray-300 mb-4" />
                      <p className="text-crx-text-sm font-bold text-crx-gray-400">Please select a target course above to view internal requirements and perform evaluation.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

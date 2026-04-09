import React, { useState } from 'react';
import { 
  GitBranch, 
  ShieldCheck, 
  ArrowRightLeft, 
  User as UserIcon, 
  Info, 
  Plus, 
  Library,
  GitPullRequest,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { useAuth } from '../AuthContext';
import { ApplicationType, ApplicationStatus, Institution, Course, Mapping, InternalCourse } from '../types';
import { TARGET_COURSES } from '../constants';

export const StudentApplication: React.FC<{ onComplete?: () => void }> = ({ onComplete }) => {
  const { profile } = useAuth();
  const [step, setStep] = useState(1);
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [mappings, setMappings] = useState<Partial<Mapping>[]>([]);
  const [showInstForm, setShowInstForm] = useState(false);
  const [newInst, setNewInst] = useState<Partial<Institution>>({ name: '', programme: '', mqaCode: '', mqfLevel: 'Level 6' });
  const [type, setType] = useState<ApplicationType>('transfer');
  const [term, setTerm] = useState('Spring 2024');
  const [submitting, setSubmitting] = useState(false);
  const targetCourses = Object.values(TARGET_COURSES);

  const addMapping = () => {
    setMappings([...mappings, { 
      id: Math.random().toString(36).substr(2, 9),
      targetCourseIds: [], 
      mappingMode: 'many-to-many', 
      sourceCourseIds: [] 
    }]);
  };

  const updateMapping = (id: string, updates: Partial<Mapping>) => {
    setMappings(mappings.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const addInstitution = () => {
    if (!newInst.name || !newInst.programme) return;
    const inst: Institution = {
      id: Math.random().toString(36).substr(2, 9),
      applicationId: '', 
      name: newInst.name,
      programme: newInst.programme,
      startDate: newInst.startDate || '',
      endDate: newInst.endDate || '',
      mqaCode: newInst.mqaCode || '',
      mqfLevel: newInst.mqfLevel || '',
    };
    setInstitutions([...institutions, inst]);
    setNewInst({ name: '', programme: '', mqaCode: '', mqfLevel: 'Level 6' });
    setShowInstForm(false);
  };

  const addCourse = (instId: string) => {
    const course: Course = {
      id: Math.random().toString(36).substr(2, 9),
      institutionId: instId,
      startTerm: '',
      courseCode: '',
      courseName: '',
      creditHours: 0,
      grade: '',
      topics: [],
      clos: []
    };
    setCourses([...courses, course]);
  };

  const updateCourse = (id: string, updates: Partial<Course>) => {
    setCourses(courses.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const handleSubmit = async () => {
    if (!profile) return;
    setSubmitting(true);
    try {
      const payload = {
        application: {
          studentId: profile.uid,
          studentEmail: profile.email,
          type,
          term,
          status: 'Submitted' as ApplicationStatus,
        },
        institutions,
        courses,
        mappings
      };

      const res = await fetch('/api/applications/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setStep(4); // Success step
      } else {
        throw new Error('Submission failed');
      }
    } catch (error) {
      console.error("Error submitting application:", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Progress Tracker */}
      <div className="mb-12">
        <div className="flex items-center justify-between relative">
          <div className="absolute left-0 top-1/2 -mt-px w-full h-0.5 bg-slate-200 -z-10"></div>
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                step >= i ? 'bg-blue-600 text-white shadow-lg ring-4 ring-blue-50' : 'bg-white text-slate-400 border-2 border-slate-200'
              }`}>
                {step > i ? <CheckCircle2 className="h-6 w-6" /> : i}
              </div>
              <span className={`text-xs font-medium mt-2 ${step >= i ? 'text-blue-700' : 'text-slate-500'}`}>
                {['Type', 'Institutions', 'Review'][i-1]}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        {step === 1 && (
          <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 flex items-center">
                <GitBranch className="h-6 w-6 mr-3 text-blue-600" />
                Application Type
              </h2>
              <p className="text-slate-500 mt-2">Select the type of credit recognition you are applying for.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <button 
                onClick={() => setType('transfer')}
                className={`relative p-6 rounded-xl border-2 text-left transition-all ${
                  type === 'transfer' ? 'border-blue-600 bg-blue-50' : 'border-slate-200 hover:border-blue-300'
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-lg ${type === 'transfer' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    <ArrowRightLeft className="h-6 w-6" />
                  </div>
                  {type === 'transfer' && <CheckCircle2 className="text-blue-600 h-6 w-6" />}
                </div>
                <h3 className="text-lg font-bold text-slate-900">Credit Transfer</h3>
                <p className="text-sm text-slate-500 mt-2">Transfer credits from another institution. Requires grade and syllabus matching.</p>
              </button>

              <button 
                onClick={() => setType('exemption')}
                className={`relative p-6 rounded-xl border-2 text-left transition-all ${
                  type === 'exemption' ? 'border-blue-600 bg-blue-50' : 'border-slate-200 hover:border-blue-300'
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-lg ${type === 'exemption' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  {type === 'exemption' && <CheckCircle2 className="text-blue-600 h-6 w-6" />}
                </div>
                <h3 className="text-lg font-bold text-slate-900">Credit Exemption</h3>
                <p className="text-sm text-slate-500 mt-2">Exemption based on prior learning. Requires CLO self-assessment and evidence.</p>
              </button>
            </div>

            <div className="pt-8 border-t border-slate-100">
              <div className="flex items-center gap-4 mb-6">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Application Term</label>
                  <select 
                    value={term}
                    onChange={(e) => setTerm(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option>Spring 2024</option>
                    <option>Fall 2024</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end">
                <button 
                  onClick={nextStep}
                  className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center shadow-lg shadow-blue-200"
                >
                  Continue
                  <ChevronRight className="ml-2 h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 flex items-center">
                  <Library className="h-6 w-6 mr-3 text-blue-600" />
                  Institutions & Courses
                </h2>
                <p className="text-slate-500 mt-2">Add details of your previous education.</p>
              </div>
              <button 
                onClick={() => setShowInstForm(true)}
                className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center hover:bg-slate-800 transition-all"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Institution
              </button>
            </div>

            {showInstForm && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4 animate-in zoom-in-95">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Institution Name</label>
                    <input 
                      value={newInst.name ?? ''}
                      onChange={e => setNewInst({...newInst, name: e.target.value})}
                      className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" 
                      placeholder="e.g. Taylor's University" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Programme</label>
                    <input 
                      value={newInst.programme ?? ''}
                      onChange={e => setNewInst({...newInst, programme: e.target.value})}
                      className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" 
                      placeholder="e.g. Diploma in IT" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">MQF Level</label>
                    <select 
                      value={newInst.mqfLevel ?? 'Level 6'}
                      onChange={e => setNewInst({...newInst, mqfLevel: e.target.value})}
                      className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
                    >
                      <option>Level 4 (Diploma)</option>
                      <option>Level 6 (Bachelors)</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button onClick={() => setShowInstForm(false)} className="px-4 py-2 text-slate-600 font-bold text-sm">Cancel</button>
                  <button onClick={addInstitution} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold text-sm">Save Institution</button>
                </div>
              </div>
            )}

            <div className="space-y-6">
              {institutions.map(inst => (
                <div key={inst.id} className="border border-slate-200 rounded-2xl overflow-hidden">
                  <div className="bg-slate-50 p-4 border-b border-slate-200 flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-slate-900">{inst.name}</h3>
                      <p className="text-xs text-slate-500">{inst.programme} • {inst.mqfLevel}</p>
                    </div>
                    <button 
                      onClick={() => addCourse(inst.id)}
                      className="text-blue-600 text-xs font-bold flex items-center hover:text-blue-800"
                    >
                      <Plus className="h-3 w-3 mr-1" /> Add Course
                    </button>
                  </div>
                    <div className="p-4 space-y-4">
                      {courses.filter(c => c.institutionId === inst.id).map(course => (
                        <div key={course.id} className="bg-white border border-slate-100 p-4 rounded-xl space-y-4">
                          <div className="grid grid-cols-12 gap-3 items-center">
                            <input 
                              placeholder="Code" 
                              value={course.courseCode ?? ''}
                              onChange={e => updateCourse(course.id, { courseCode: e.target.value })}
                              className="col-span-2 border border-slate-200 rounded p-1.5 text-xs" 
                            />
                            <input 
                              placeholder="Course Name" 
                              value={course.courseName ?? ''}
                              onChange={e => updateCourse(course.id, { courseName: e.target.value })}
                              className="col-span-5 border border-slate-200 rounded p-1.5 text-xs" 
                            />
                            <input 
                              type="number" 
                              placeholder="Credits" 
                              value={course.creditHours || ''}
                              onChange={e => updateCourse(course.id, { creditHours: Number(e.target.value) })}
                              className="col-span-2 border border-slate-200 rounded p-1.5 text-xs" 
                            />
                            <input 
                              placeholder="Grade" 
                              value={course.grade ?? ''}
                              onChange={e => updateCourse(course.id, { grade: e.target.value })}
                              className="col-span-2 border border-slate-200 rounded p-1.5 text-xs" 
                            />
                            <button 
                              onClick={() => setCourses(courses.filter(c => c.id !== course.id))}
                              className="col-span-1 text-slate-300 hover:text-red-500 transition-colors"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </div>

                          {/* Syllabus Topics & CLOs Entry */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-50">
                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Syllabus Topics</label>
                              <div className="flex gap-2">
                                <input 
                                  placeholder="Add topic (e.g. Data Structures)"
                                  className="flex-1 border border-slate-200 rounded p-1.5 text-xs"
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      const val = (e.target as HTMLInputElement).value;
                                      if (val) {
                                        updateCourse(course.id, { topics: [...(course.topics || []), val] });
                                        (e.target as HTMLInputElement).value = '';
                                      }
                                    }
                                  }}
                                />
                              </div>
                              <div className="flex flex-wrap gap-1 mt-2">
                                {course.topics?.map((topic, idx) => (
                                  <span key={idx} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-bold flex items-center">
                                    {topic}
                                    <button onClick={() => updateCourse(course.id, { topics: course.topics.filter((_, i) => i !== idx) })} className="ml-1 text-slate-400 hover:text-red-500">×</button>
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Learning Outcomes (CLOs)</label>
                              <div className="flex gap-2">
                                <input 
                                  placeholder="Add CLO description"
                                  className="flex-1 border border-slate-200 rounded p-1.5 text-xs"
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      const val = (e.target as HTMLInputElement).value;
                                      if (val) {
                                        updateCourse(course.id, { clos: [...(course.clos || []), { description: val, selfAssessment: 'Met' }] });
                                        (e.target as HTMLInputElement).value = '';
                                      }
                                    }
                                  }}
                                />
                              </div>
                              <div className="space-y-1 mt-2">
                                {course.clos?.map((clo, idx) => (
                                  <div key={idx} className="bg-blue-50 text-blue-700 p-2 rounded text-[10px] font-medium flex justify-between items-start">
                                    <span>{clo.description}</span>
                                    <button onClick={() => updateCourse(course.id, { clos: course.clos.filter((_, i) => i !== idx) })} className="ml-2 text-blue-400 hover:text-red-500">×</button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    {courses.filter(c => c.institutionId === inst.id).length === 0 && (
                      <p className="text-center py-4 text-xs text-slate-400 italic">No courses added for this institution.</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {institutions.length === 0 && !showInstForm && (
              <div className="p-12 border-2 border-dashed border-slate-200 rounded-2xl text-center">
                <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Library className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">No institutions added yet</h3>
                <p className="text-slate-500 mt-1">Start by adding your previous university or college.</p>
              </div>
            )}

            <div className="pt-8 border-t border-slate-100 flex justify-between">
              <button onClick={prevStep} className="px-6 py-3 text-slate-600 font-bold hover:bg-slate-50 rounded-xl transition-all flex items-center">
                <ChevronLeft className="mr-2 h-5 w-5" />
                Back
              </button>
              <button onClick={nextStep} className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center shadow-lg shadow-blue-200">
                Review Application
                <ChevronRight className="ml-2 h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 flex items-center">
                <CheckCircle2 className="h-6 w-6 mr-3 text-blue-600" />
                Review & Submit
              </h2>
              <p className="text-slate-500 mt-2">Please verify all information before submitting.</p>
            </div>

            <div className="space-y-6">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                <h4 className="font-bold text-slate-900 mb-4 uppercase text-xs tracking-widest">Application Summary</h4>
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <label className="text-xs text-slate-500 block">Type</label>
                    <span className="font-bold capitalize">{type}</span>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 block">Term</label>
                    <span className="font-bold">{term}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-bold text-slate-900 uppercase text-xs tracking-widest">Institutions & Courses</h4>
                {institutions.map((inst) => (
                  <div key={inst.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                    <p className="text-[10px] font-black text-blue-600 uppercase mb-1">{inst.name}</p>
                    <p className="text-sm font-bold text-slate-900 mb-2">{inst.programme}</p>
                    <div className="flex flex-wrap gap-2">
                      {courses.filter(c => c.institutionId === inst.id).map(c => (
                        <span key={c.id} className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-[10px] font-bold">
                          {c.courseCode} - {c.courseName} ({c.creditHours} Cr)
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-8 border-t border-slate-100 flex justify-between">
              <button onClick={prevStep} className="px-6 py-3 text-slate-600 font-bold hover:bg-slate-50 rounded-xl transition-all flex items-center">
                <ChevronLeft className="mr-2 h-5 w-5" />
                Back
              </button>
              <button 
                onClick={handleSubmit}
                disabled={submitting || institutions.length === 0 || courses.length === 0}
                className="bg-green-600 text-white px-10 py-3 rounded-xl font-bold hover:bg-green-700 transition-all flex items-center shadow-lg shadow-green-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Submitting...' : 'Submit Final Application'}
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="p-16 text-center animate-in zoom-in-95 duration-500">
            <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
              <CheckCircle2 className="h-12 w-12" />
            </div>
            <h2 className="text-3xl font-bold text-slate-900">Application Submitted!</h2>
            <p className="text-slate-500 mt-4 max-w-md mx-auto">Your application has been sent to the registry. You can track the status in the "My Applications" section.</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-10 bg-slate-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-xl"
            >
              Back to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

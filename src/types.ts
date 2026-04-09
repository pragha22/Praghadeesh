export type Role = 'student' | 'assessor' | 'registry' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  role: Role;
  displayName?: string;
}

export type ApplicationStatus = 'Draft' | 'Submitted' | 'Pending Assessor' | 'Pending Registry' | 'Finalised' | 'Rejected';
export type ApplicationType = 'transfer' | 'exemption';

export interface Application {
  id: string;
  studentId: string;
  studentEmail: string;
  type: ApplicationType;
  term: string;
  status: ApplicationStatus;
  createdAt: any;
  updatedAt: any;
}

export interface Institution {
  id: string;
  applicationId: string;
  name: string;
  programme: string;
  startDate: string;
  endDate: string;
  mqaCode: string;
  mqfLevel: string;
}

export interface Course {
  id: string;
  institutionId: string;
  startTerm: string;
  courseCode: string;
  courseName: string;
  creditHours: number;
  grade: string;
  syllabusUrl?: string;
  topics: string[];
  clos: {
    description: string;
    selfAssessment: string;
    evidenceUrl?: string;
  }[];
}

export interface Mapping {
  id: string;
  applicationId: string;
  targetCourseIds: string[];
  mappingMode: 'one-to-one' | 'many-to-one' | 'one-to-many' | 'many-to-many';
  sourceCourseIds: string[];
  status: 'Pending' | 'Approved' | 'Rejected';
  remarks?: string;
  score?: number;
  cloScores?: number[];
  overallScore?: number;
}

export interface InternalCourse {
  id: string;
  code: string;
  title: string;
  credits: number;
  clos: string[];
  topics: string[];
}

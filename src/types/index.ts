export type UserRole = 'PRINCIPAL' | 'HOD' | 'STAFF' | 'STUDENT';

export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'ON_DUTY' | 'APPROVED_LEAVE';

export type SessionType = 
  | 'REGULAR_THEORY' 
  | 'PRACTICAL_LAB' 
  | 'INTERNAL_EXAM' 
  | 'SEMESTER_EXAM' 
  | 'SPECIAL_CLASS';

export type SubmissionStatus = 
  | 'DRAFT' 
  | 'SUBMITTED' 
  | 'UNDER_REVIEW' 
  | 'HOD_APPROVED'
  | 'APPROVED' 
  | 'RETURNED';

export type LeaveType = 
  | 'CASUAL' 
  | 'MEDICAL' 
  | 'ON_DUTY' 
  | 'OFFICIAL' 
  | 'OTHER';

export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type TimetableChangeType = 
  | 'TEMPORARY_SUBSTITUTION' 
  | 'PERMANENT_MODIFICATION' 
  | 'CANCELLED_CLASS' 
  | 'SPECIAL_CLASS';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  identifier: string; // Staff ID or Reg No
  departmentId?: string;
  departmentCode?: string;
  phone?: string;
  avatarUrl?: string;
  isCC?: boolean;
  ccClassIds?: string[];
  activeCcClassId?: string;
}

export interface Department {
  id: string;
  code: string; // e.g. 'CSE'
  name: string; // e.g. 'Computer Science & Engineering'
  hodId?: string;
  hodName?: string;
  createdAt?: string;
}

export interface AcademicYear {
  id: string;
  name: string; // '2026-2027'
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

export interface ClassModel {
  id: string;
  name: string; // 'III CSE A'
  departmentId: string;
  departmentCode: string;
  year: number; // 1, 2, 3, 4
  section: string; // 'A', 'B', etc.
  semester: number; // 1 to 8
  academicYearId: string;
  academicYearName: string;
  permanentCcStaffId: string;
  permanentCcStaffName: string;
  studentCount?: number;
  isActive: boolean;
}

export interface Subject {
  id: string;
  code: string; // 'CCS375'
  name: string; // 'Compiler Design'
  departmentId: string;
  semester: number;
  type: 'THEORY' | 'PRACTICAL';
  credits: number;
}

export interface Staff {
  id: string;
  staffId: string; // 'STAFF001'
  name: string;
  email: string;
  departmentId: string;
  departmentCode: string;
  designation: string;
  phone?: string;
  isHOD?: boolean;
}

export interface Student {
  id: string;
  regNo: string;
  name: string;
  email: string;
  departmentId: string;
  departmentCode: string;
  classId: string;
  className: string;
  year: number;
  section: string;
  phone?: string;
  parentPhone?: string;
  address?: string;
}

export interface StaffSubjectAssignment {
  id: string;
  staffId: string;
  subjectId: string;
  classId: string;
  academicYearId: string;
}

export interface TimetableEntry {
  id: string;
  classId: string;
  dayOfWeek: number; // 1 = Monday ... 6 = Saturday
  periodNumber: number; // 1 to 7
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  staffId: string;
  staffName: string;
  roomNumber: string;
  startTime: string; // '08:30'
  endTime: string; // '09:20'
  batch?: string;
}

export interface TimetableException {
  id: string;
  date: string; // 'YYYY-MM-DD'
  classId: string;
  periodNumber: number;
  originalSubjectId: string;
  originalStaffId: string;
  originalStaffName: string;
  replacementSubjectId?: string;
  replacementSubjectCode?: string;
  replacementSubjectName?: string;
  replacementStaffId?: string;
  replacementStaffName?: string;
  roomNumber?: string;
  changeType: TimetableChangeType;
  reason: string;
  effectiveDate: string;
  createdAt: string;
  createdBy: string;
}

export interface StaffLeave {
  id: string;
  staffId: string;
  staffName: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  duration: 'FULL_DAY' | 'HALF_DAY_FN' | 'HALF_DAY_AN' | 'SELECTED_PERIODS';
  selectedPeriods?: number[];
  reason: string;
  remarks?: string;
  status: LeaveStatus;
  approvedBy?: string;
  createdAt: string;
}

export interface StudentLeaveRequest {
  id: string;
  studentId: string;
  studentName: string;
  regNo: string;
  classId: string;
  className: string;
  leaveType: 'LEAVE' | 'ON_DUTY';
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  remarks?: string;
  createdAt: string;
}

export interface TemporaryCCAssignment {
  id: string;
  classId: string;
  className: string;
  permanentCcStaffId: string;
  permanentCcStaffName: string;
  temporaryCcStaffId: string;
  temporaryCcStaffName: string;
  startDate: string;
  endDate: string;
  reason: string;
  assignedBy: string;
  isActive: boolean;
  createdAt: string;
}

export interface AttendanceSession {
  id: string;
  classId: string;
  className: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  staffId: string;
  staffName: string;
  date: string; // 'YYYY-MM-DD'
  periodNumber: number;
  sessionType: SessionType;
  submissionStatus: 'SUBMITTED' | 'DRAFT';
  submittedAt?: string;
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  odCount: number;
  leaveCount: number;
}

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  studentId: string;
  regNo: string;
  studentName: string;
  status: AttendanceStatus;
  remarks?: string;
}

export interface ClassDailyReport {
  id: string;
  classId: string;
  className: string;
  date: string;
  ccStaffId: string;
  ccStaffName: string;
  isTemporaryCC: boolean;
  status: SubmissionStatus;
  totalStudents: number;
  scheduledPeriods: number;
  submittedPeriods: number;
  studentAttendanceSummary: {
    studentId: string;
    regNo: string;
    name: string;
    periodStatuses: Record<number, AttendanceStatus>;
    attendedCount: number;
    absentCount: number;
    odCount: number;
  }[];
  hodRemarks?: string;
  hodApprovedBy?: string;
  hodApprovedAt?: string;
  principalRemarks?: string;
  submittedAt?: string;
  approvedAt?: string;
  reviewedBy?: string;
  version: number;
}

export interface AttendanceCorrection {
  id: string;
  sessionId: string;
  studentId: string;
  periodNumber: number;
  date: string;
  oldStatus: AttendanceStatus;
  newStatus: AttendanceStatus;
  requestedBy: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

export interface ExaminationSchedule {
  id: string;
  title: string;
  examType: 'INTERNAL_ASSESSMENT' | 'MODEL_EXAM' | 'SEMESTER_EXAM' | 'PRACTICAL_EXAM';
  departmentId: string;
  classId: string;
  className: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  invigilatorStaffId: string;
  invigilatorStaffName: string;
}

export interface PracticalSession {
  id: string;
  labName: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  classId: string;
  className: string;
  batch: string; // 'Batch 1'
  date: string;
  startTime: string;
  endTime: string;
  facultyStaffId: string;
  facultyStaffName: string;
  labAssistantStaffName?: string;
  totalStudents: number;
}

export interface AcademicCalendarEvent {
  id: string;
  title: string;
  category: 
    | 'COLLEGE_HOLIDAY' 
    | 'DEPARTMENT_EVENT' 
    | 'INTERNAL_EXAM' 
    | 'SEMESTER_EXAM' 
    | 'PRACTICAL_EXAM' 
    | 'SPECIAL_CLASS' 
    | 'STAFF_LEAVE';
  startDate: string;
  endDate: string;
  departmentId?: string;
  description?: string;
  affectsTimetable: boolean;
}

export interface NotificationItem {
  id: string;
  recipientId: string; // user ID or identifier
  recipientRole?: UserRole;
  title: string;
  message: string;
  type: 'TIMETABLE' | 'LEAVE' | 'SUBMISSION' | 'APPROVAL' | 'EXAM' | 'SYSTEM';
  relatedRecordId?: string;
  isRead: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  departmentCode?: string;
  action: string;
  entityType: string;
  entityId: string;
  previousValue?: any;
  newValue?: any;
  reason?: string;
  timestamp: string;
}

export interface SystemSettings {
  minAttendance: number;
  timezone: string;
  periodsPerDay: number;
  autoLockHours: number;
  enableODInPercentage: boolean;
}


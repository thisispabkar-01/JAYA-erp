import { 
  Department, AcademicYear, ClassModel, Subject, Staff, Student, 
  TimetableEntry, StaffLeave, ExaminationSchedule, PracticalSession, 
  AcademicCalendarEvent, NotificationItem, StudentLeaveRequest
} from '../types';
import { EXCEL_DEPARTMENTS, EXCEL_CLASSES, EXCEL_STUDENTS } from './excelSeedData';

export const INITIAL_DEPARTMENTS: Department[] = EXCEL_DEPARTMENTS;

export const INITIAL_ACADEMIC_YEARS: AcademicYear[] = [
  {
    id: 'ay-2026-2027',
    name: '2026-2027',
    startDate: '2026-06-15',
    endDate: '2027-05-30',
    isCurrent: true
  }
];

export const INITIAL_CLASSES: ClassModel[] = EXCEL_CLASSES;

export const INITIAL_STAFF: Staff[] = [
  {
    id: 'staff-hod-01',
    staffId: 'HOD001',
    name: 'Dr. K. Ramesh',
    email: 'hod_cse@college.edu',
    departmentId: 'dept-cse',
    departmentCode: 'CSE',
    designation: 'Professor & Head of Department',
    phone: '9840123456',
    isHOD: true
  },
  {
    id: 'staff-01',
    staffId: 'STAFF001',
    name: 'Prof. S. Karthikeyan',
    email: 'cse_fac1@college.edu',
    departmentId: 'dept-cse',
    departmentCode: 'CSE',
    designation: 'Associate Professor & Class Coordinator',
    phone: '9840112233',
    isHOD: false
  },
  {
    id: 'staff-02',
    staffId: 'STAFF002',
    name: 'Dr. P. Priya',
    email: 'staff_dbms@college.edu',
    departmentId: 'dept-cse',
    departmentCode: 'CSE',
    designation: 'Assistant Professor',
    phone: '9840223344',
    isHOD: false
  },
  {
    id: 'staff-03',
    staffId: 'STAFF003',
    name: 'Prof. M. Suresh',
    email: 'staff_os@college.edu',
    departmentId: 'dept-cse',
    departmentCode: 'CSE',
    designation: 'Associate Professor',
    phone: '9840334455',
    isHOD: false
  },
  {
    id: 'staff-04',
    staffId: 'STAFF004',
    name: 'Prof. A. Divya',
    email: 'staff_cn@college.edu',
    departmentId: 'dept-cse',
    departmentCode: 'CSE',
    designation: 'Assistant Professor',
    phone: '9840445566',
    isHOD: false
  },
  {
    id: 'staff-05',
    staffId: 'STAFF005',
    name: 'Prof. V. Anitha',
    email: 'staff_lab@college.edu',
    departmentId: 'dept-cse',
    departmentCode: 'CSE',
    designation: 'Assistant Professor & Lab In-charge',
    phone: '9840556677',
    isHOD: false
  }
];

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: 'sub-ccs375',
    code: 'CCS375',
    name: 'Compiler Design',
    departmentId: 'dept-cse',
    semester: 5,
    type: 'THEORY',
    credits: 4
  },
  {
    id: 'sub-cb3491',
    code: 'CB3491',
    name: 'Cryptography and Cyber Security',
    departmentId: 'dept-cse',
    semester: 5,
    type: 'THEORY',
    credits: 3
  },
  {
    id: 'sub-cs3591',
    code: 'CS3591',
    name: 'Computer Networks',
    departmentId: 'dept-cse',
    semester: 5,
    type: 'THEORY',
    credits: 4
  },
  {
    id: 'sub-cs3551',
    code: 'CS3551',
    name: 'Distributed Computing',
    departmentId: 'dept-cse',
    semester: 5,
    type: 'THEORY',
    credits: 3
  },
  {
    id: 'sub-cs3492',
    code: 'CS3492',
    name: 'Database Management Systems',
    departmentId: 'dept-cse',
    semester: 5,
    type: 'THEORY',
    credits: 3
  },
  {
    id: 'sub-ccs345',
    code: 'CCS345',
    name: 'Ethics and AI Laboratory',
    departmentId: 'dept-cse',
    semester: 5,
    type: 'PRACTICAL',
    credits: 2
  }
];

export const INITIAL_STUDENTS: Student[] = EXCEL_STUDENTS;

export const INITIAL_TIMETABLE: TimetableEntry[] = [
  // Monday (Day 1)
  { id: 'tt-mon-1', classId: 'cls-3-cse-a', dayOfWeek: 1, periodNumber: 1, subjectId: 'sub-ccs375', subjectCode: 'CCS375', subjectName: 'Compiler Design', staffId: 'staff-01', staffName: 'Prof. S. Karthikeyan', roomNumber: 'LH-301', startTime: '08:30', endTime: '09:20' },
  { id: 'tt-mon-2', classId: 'cls-3-cse-a', dayOfWeek: 1, periodNumber: 2, subjectId: 'sub-cb3491', subjectCode: 'CB3491', subjectName: 'Cryptography & Cyber Security', staffId: 'staff-02', staffName: 'Dr. P. Priya', roomNumber: 'LH-301', startTime: '09:20', endTime: '10:10' },
  { id: 'tt-mon-3', classId: 'cls-3-cse-a', dayOfWeek: 1, periodNumber: 3, subjectId: 'sub-cs3591', subjectCode: 'CS3591', subjectName: 'Computer Networks', staffId: 'staff-04', staffName: 'Prof. A. Divya', roomNumber: 'LH-301', startTime: '10:30', endTime: '11:20' },
  { id: 'tt-mon-4', classId: 'cls-3-cse-a', dayOfWeek: 1, periodNumber: 4, subjectId: 'sub-cs3551', subjectCode: 'CS3551', subjectName: 'Distributed Computing', staffId: 'staff-03', staffName: 'Prof. M. Suresh', roomNumber: 'LH-301', startTime: '11:20', endTime: '12:10' },
  { id: 'tt-mon-5', classId: 'cls-3-cse-a', dayOfWeek: 1, periodNumber: 5, subjectId: 'sub-ccs345', subjectCode: 'CCS345', subjectName: 'AI & Ethics Lab (Batch 1)', staffId: 'staff-05', staffName: 'Prof. V. Anitha', roomNumber: 'Lab-3', startTime: '01:00', endTime: '01:50' },
  { id: 'tt-mon-6', classId: 'cls-3-cse-a', dayOfWeek: 1, periodNumber: 6, subjectId: 'sub-ccs345', subjectCode: 'CCS345', subjectName: 'AI & Ethics Lab (Batch 1)', staffId: 'staff-05', staffName: 'Prof. V. Anitha', roomNumber: 'Lab-3', startTime: '01:50', endTime: '02:40' },

  // Tuesday (Day 2)
  { id: 'tt-tue-1', classId: 'cls-3-cse-a', dayOfWeek: 2, periodNumber: 1, subjectId: 'sub-cs3492', subjectCode: 'CS3492', subjectName: 'Database Management Systems', staffId: 'staff-02', staffName: 'Dr. P. Priya', roomNumber: 'LH-301', startTime: '08:30', endTime: '09:20' },
  { id: 'tt-tue-2', classId: 'cls-3-cse-a', dayOfWeek: 2, periodNumber: 2, subjectId: 'sub-ccs375', subjectCode: 'CCS375', subjectName: 'Compiler Design', staffId: 'staff-01', staffName: 'Prof. S. Karthikeyan', roomNumber: 'LH-301', startTime: '09:20', endTime: '10:10' },
  { id: 'tt-tue-3', classId: 'cls-3-cse-a', dayOfWeek: 2, periodNumber: 3, subjectId: 'sub-cs3551', subjectCode: 'CS3551', subjectName: 'Distributed Computing', staffId: 'staff-03', staffName: 'Prof. M. Suresh', roomNumber: 'LH-301', startTime: '10:30', endTime: '11:20' },
  { id: 'tt-tue-4', classId: 'cls-3-cse-a', dayOfWeek: 2, periodNumber: 4, subjectId: 'sub-cs3591', subjectCode: 'CS3591', subjectName: 'Computer Networks', staffId: 'staff-04', staffName: 'Prof. A. Divya', roomNumber: 'LH-301', startTime: '11:20', endTime: '12:10' },
  { id: 'tt-tue-5', classId: 'cls-3-cse-a', dayOfWeek: 2, periodNumber: 5, subjectId: 'sub-cb3491', subjectCode: 'CB3491', subjectName: 'Cryptography & Cyber Security', staffId: 'staff-02', staffName: 'Dr. P. Priya', roomNumber: 'LH-301', startTime: '01:00', endTime: '01:50' },
  { id: 'tt-tue-6', classId: 'cls-3-cse-a', dayOfWeek: 2, periodNumber: 6, subjectId: 'sub-ccs375', subjectCode: 'CCS375', subjectName: 'Compiler Design (Tutorial)', staffId: 'staff-01', staffName: 'Prof. S. Karthikeyan', roomNumber: 'LH-301', startTime: '01:50', endTime: '02:40' },

  // Wednesday (Day 3)
  { id: 'tt-wed-1', classId: 'cls-3-cse-a', dayOfWeek: 3, periodNumber: 1, subjectId: 'sub-cs3591', subjectCode: 'CS3591', subjectName: 'Computer Networks', staffId: 'staff-04', staffName: 'Prof. A. Divya', roomNumber: 'LH-301', startTime: '08:30', endTime: '09:20' },
  { id: 'tt-wed-2', classId: 'cls-3-cse-a', dayOfWeek: 3, periodNumber: 2, subjectId: 'sub-cs3551', subjectCode: 'CS3551', subjectName: 'Distributed Computing', staffId: 'staff-03', staffName: 'Prof. M. Suresh', roomNumber: 'LH-301', startTime: '09:20', endTime: '10:10' },
  { id: 'tt-wed-3', classId: 'cls-3-cse-a', dayOfWeek: 3, periodNumber: 3, subjectId: 'sub-cb3491', subjectCode: 'CB3491', subjectName: 'Cryptography & Cyber Security', staffId: 'staff-02', staffName: 'Dr. P. Priya', roomNumber: 'LH-301', startTime: '10:30', endTime: '11:20' },
  { id: 'tt-wed-4', classId: 'cls-3-cse-a', dayOfWeek: 3, periodNumber: 4, subjectId: 'sub-ccs375', subjectCode: 'CCS375', subjectName: 'Compiler Design', staffId: 'staff-01', staffName: 'Prof. S. Karthikeyan', roomNumber: 'LH-301', startTime: '11:20', endTime: '12:10' },
  { id: 'tt-wed-5', classId: 'cls-3-cse-a', dayOfWeek: 3, periodNumber: 5, subjectId: 'sub-cs3492', subjectCode: 'CS3492', subjectName: 'Database Management Systems', staffId: 'staff-02', staffName: 'Dr. P. Priya', roomNumber: 'LH-301', startTime: '01:00', endTime: '01:50' },
  { id: 'tt-wed-6', classId: 'cls-3-cse-a', dayOfWeek: 3, periodNumber: 6, subjectId: 'sub-cs3591', subjectCode: 'CS3591', subjectName: 'Computer Networks (Lab Prep)', staffId: 'staff-04', staffName: 'Prof. A. Divya', roomNumber: 'LH-301', startTime: '01:50', endTime: '02:40' },

  // Thursday (Day 4)
  { id: 'tt-thu-1', classId: 'cls-3-cse-a', dayOfWeek: 4, periodNumber: 1, subjectId: 'sub-cb3491', subjectCode: 'CB3491', subjectName: 'Cryptography & Cyber Security', staffId: 'staff-02', staffName: 'Dr. P. Priya', roomNumber: 'LH-301', startTime: '08:30', endTime: '09:20' },
  { id: 'tt-thu-2', classId: 'cls-3-cse-a', dayOfWeek: 4, periodNumber: 2, subjectId: 'sub-cs3492', subjectCode: 'CS3492', subjectName: 'Database Management Systems', staffId: 'staff-02', staffName: 'Dr. P. Priya', roomNumber: 'LH-301', startTime: '09:20', endTime: '10:10' },
  { id: 'tt-thu-3', classId: 'cls-3-cse-a', dayOfWeek: 4, periodNumber: 3, subjectId: 'sub-ccs375', subjectCode: 'CCS375', subjectName: 'Compiler Design', staffId: 'staff-01', staffName: 'Prof. S. Karthikeyan', roomNumber: 'LH-301', startTime: '10:30', endTime: '11:20' },
  { id: 'tt-thu-4', classId: 'cls-3-cse-a', dayOfWeek: 4, periodNumber: 4, subjectId: 'sub-cs3551', subjectCode: 'CS3551', subjectName: 'Distributed Computing', staffId: 'staff-03', staffName: 'Prof. M. Suresh', roomNumber: 'LH-301', startTime: '11:20', endTime: '12:10' },
  { id: 'tt-thu-5', classId: 'cls-3-cse-a', dayOfWeek: 4, periodNumber: 5, subjectId: 'sub-ccs345', subjectCode: 'CCS345', subjectName: 'AI & Ethics Lab (Batch 2)', staffId: 'staff-05', staffName: 'Prof. V. Anitha', roomNumber: 'Lab-3', startTime: '01:00', endTime: '01:50' },
  { id: 'tt-thu-6', classId: 'cls-3-cse-a', dayOfWeek: 4, periodNumber: 6, subjectId: 'sub-ccs345', subjectCode: 'CCS345', subjectName: 'AI & Ethics Lab (Batch 2)', staffId: 'staff-05', staffName: 'Prof. V. Anitha', roomNumber: 'Lab-3', startTime: '01:50', endTime: '02:40' },

  // Friday (Day 5)
  { id: 'tt-fri-1', classId: 'cls-3-cse-a', dayOfWeek: 5, periodNumber: 1, subjectId: 'sub-cs3551', subjectCode: 'CS3551', subjectName: 'Distributed Computing', staffId: 'staff-03', staffName: 'Prof. M. Suresh', roomNumber: 'LH-301', startTime: '08:30', endTime: '09:20' },
  { id: 'tt-fri-2', classId: 'cls-3-cse-a', dayOfWeek: 5, periodNumber: 2, subjectId: 'sub-cs3591', subjectCode: 'CS3591', subjectName: 'Computer Networks', staffId: 'staff-04', staffName: 'Prof. A. Divya', roomNumber: 'LH-301', startTime: '09:20', endTime: '10:10' },
  { id: 'tt-fri-3', classId: 'cls-3-cse-a', dayOfWeek: 5, periodNumber: 3, subjectId: 'sub-ccs375', subjectCode: 'CCS375', subjectName: 'Compiler Design', staffId: 'staff-01', staffName: 'Prof. S. Karthikeyan', roomNumber: 'LH-301', startTime: '10:30', endTime: '11:20' },
  { id: 'tt-fri-4', classId: 'cls-3-cse-a', dayOfWeek: 5, periodNumber: 4, subjectId: 'sub-cb3491', subjectCode: 'CB3491', subjectName: 'Cryptography & Cyber Security', staffId: 'staff-02', staffName: 'Dr. P. Priya', roomNumber: 'LH-301', startTime: '11:20', endTime: '12:10' },
  { id: 'tt-fri-5', classId: 'cls-3-cse-a', dayOfWeek: 5, periodNumber: 5, subjectId: 'sub-cs3492', subjectCode: 'CS3492', subjectName: 'Database Management Systems', staffId: 'staff-02', staffName: 'Dr. P. Priya', roomNumber: 'LH-301', startTime: '01:00', endTime: '01:50' },
  { id: 'tt-fri-6', classId: 'cls-3-cse-a', dayOfWeek: 5, periodNumber: 6, subjectId: 'sub-cs3492', subjectCode: 'CS3492', subjectName: 'Library & Seminar', staffId: 'staff-01', staffName: 'Prof. S. Karthikeyan', roomNumber: 'LH-301', startTime: '01:50', endTime: '02:40' }
];

export const INITIAL_LEAVES: StaffLeave[] = [
  {
    id: 'leave-01',
    staffId: 'staff-03',
    staffName: 'Prof. M. Suresh',
    leaveType: 'CASUAL',
    startDate: '2026-11-09',
    endDate: '2026-11-09',
    duration: 'FULL_DAY',
    reason: 'Family function in hometown',
    remarks: 'Pre-arranged substitution requested',
    status: 'PENDING',
    createdAt: '2026-11-07T10:00:00Z'
  }
];

export const INITIAL_CALENDAR_EVENTS: AcademicCalendarEvent[] = [
  {
    id: 'cal-01',
    title: 'Continuous Assessment Test - 2 (CAT-II)',
    category: 'INTERNAL_EXAM',
    startDate: '2026-11-16',
    endDate: '2026-11-21',
    departmentId: 'dept-cse',
    description: 'Centralized CAT-II examination for all 3rd and 4th year engineering students.',
    affectsTimetable: true
  },
  {
    id: 'cal-02',
    title: 'Ethics and AI Practical Model Examination',
    category: 'PRACTICAL_EXAM',
    startDate: '2026-11-25',
    endDate: '2026-11-26',
    departmentId: 'dept-cse',
    description: 'Hands-on laboratory viva and coding evaluation.',
    affectsTimetable: true
  },
  {
    id: 'cal-03',
    title: 'National Technology Symposium - TECHFEST',
    category: 'DEPARTMENT_EVENT',
    startDate: '2026-12-05',
    endDate: '2026-12-05',
    departmentId: 'dept-cse',
    description: 'Inter-college symposium, paper presentation, and hackathon.',
    affectsTimetable: false
  }
];

export const INITIAL_EXAMS: ExaminationSchedule[] = [
  {
    id: 'exam-01',
    title: 'CAT-2: Compiler Design',
    examType: 'INTERNAL_ASSESSMENT',
    departmentId: 'dept-cse',
    classId: 'cls-3-cse-a',
    className: 'III CSE A',
    subjectId: 'sub-ccs375',
    subjectCode: 'CCS375',
    subjectName: 'Compiler Design',
    date: '2026-11-16',
    startTime: '09:30',
    endTime: '11:00',
    venue: 'Exam Hall 2',
    invigilatorStaffId: 'staff-02',
    invigilatorStaffName: 'Dr. P. Priya'
  },
  {
    id: 'exam-02',
    title: 'CAT-2: Cryptography & Cyber Security',
    examType: 'INTERNAL_ASSESSMENT',
    departmentId: 'dept-cse',
    classId: 'cls-3-cse-a',
    className: 'III CSE A',
    subjectId: 'sub-cb3491',
    subjectCode: 'CB3491',
    subjectName: 'Cryptography & Cyber Security',
    date: '2026-11-18',
    startTime: '09:30',
    endTime: '11:00',
    venue: 'Exam Hall 2',
    invigilatorStaffId: 'staff-04',
    invigilatorStaffName: 'Prof. A. Divya'
  }
];

export const INITIAL_PRACTICALS: PracticalSession[] = [
  {
    id: 'prac-01',
    labName: 'Artificial Intelligence & Ethics Lab',
    subjectId: 'sub-ccs345',
    subjectCode: 'CCS345',
    subjectName: 'Ethics and AI Laboratory',
    classId: 'cls-3-cse-a',
    className: 'III CSE A',
    batch: 'Batch 1 (Roll 1-30)',
    date: '2026-11-10',
    startTime: '13:00',
    endTime: '14:40',
    facultyStaffId: 'staff-05',
    facultyStaffName: 'Prof. V. Anitha',
    labAssistantStaffName: 'Mr. R. Rajesh',
    totalStudents: 30
  },
  {
    id: 'prac-02',
    labName: 'Artificial Intelligence & Ethics Lab',
    subjectId: 'sub-ccs345',
    subjectCode: 'CCS345',
    subjectName: 'Ethics and AI Laboratory',
    classId: 'cls-3-cse-a',
    className: 'III CSE A',
    batch: 'Batch 2 (Roll 31-60)',
    date: '2026-11-12',
    startTime: '13:00',
    endTime: '14:40',
    facultyStaffId: 'staff-05',
    facultyStaffName: 'Prof. V. Anitha',
    labAssistantStaffName: 'Mr. R. Rajesh',
    totalStudents: 30
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-01',
    recipientId: 'staff-01',
    title: 'Academic Timetable Active',
    message: 'Master Academic Timetable for Odd Semester 2026-2027 has been published for III CSE A.',
    type: 'TIMETABLE',
    isRead: false,
    createdAt: '2026-11-08T08:00:00Z'
  },
  {
    id: 'notif-02',
    recipientId: 'staff-hod-01',
    title: 'Pending Staff Leave Request',
    message: 'Prof. M. Suresh submitted a casual leave request for 2026-11-09. Substitution allocation pending.',
    type: 'LEAVE',
    isRead: false,
    createdAt: '2026-11-07T10:05:00Z'
  }
];

export const INITIAL_STUDENT_LEAVES: StudentLeaveRequest[] = [
  {
    id: 'req-01',
    studentId: 'stud-110824104031',
    studentName: 'KARTHICK J',
    regNo: '110824104031',
    classId: 'cls-3-cse-a',
    className: 'III CSE A',
    leaveType: 'ON_DUTY',
    startDate: '2026-11-09',
    endDate: '2026-11-09',
    reason: 'Smart India Hackathon Zonal Level Competition at IIT Madras',
    status: 'PENDING',
    createdAt: '2026-11-07T09:30:00Z'
  },
  {
    id: 'req-02',
    studentId: 'stud-110824104010',
    studentName: 'Deepak S',
    regNo: '110824104010',
    classId: 'cls-3-cse-a',
    className: 'III CSE A',
    leaveType: 'LEAVE',
    startDate: '2026-11-10',
    endDate: '2026-11-11',
    reason: 'Medical Leave - Viral fever with doctor medical certificate',
    status: 'PENDING',
    createdAt: '2026-11-08T07:15:00Z'
  },
  {
    id: 'req-03',
    studentId: 'stud-110823104045',
    studentName: 'Muthu Ganesh S',
    regNo: '110823104045',
    classId: 'cls-4-cse-a',
    className: 'IV CSE A',
    leaveType: 'ON_DUTY',
    startDate: '2026-11-04',
    endDate: '2026-11-04',
    reason: 'Inter-College Sports Tournament (Anna University Zone I Cricket)',
    status: 'APPROVED',
    remarks: 'Approved by CC & HOD. Attendance credited.',
    createdAt: '2026-11-02T11:00:00Z'
  }
];


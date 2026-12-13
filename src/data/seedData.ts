import { 
  Department, AcademicYear, ClassModel, Subject, Staff, Student, 
  TimetableEntry, StaffLeave, ExaminationSchedule, PracticalSession, 
  AcademicCalendarEvent, NotificationItem, StudentLeaveRequest, UserProfile
} from '../types';
import { EXCEL_DEPARTMENTS, EXCEL_CLASSES, EXCEL_STUDENTS } from './excelSeedData';

export const PRINCIPAL_PROFILE: UserProfile = {
  id: 'principal-01',
  email: 'principal@college.edu',
  name: 'Dr. R. Natarajan',
  role: 'PRINCIPAL',
  identifier: 'PRIN001',
  phone: '9840000001'
};

interface DeptSeedMeta {
  deptId: string;
  code: string;
  hodId: string;
  hodStaffId: string;
  hodName: string;
  hodEmail: string;
  faculty: { id: string; staffId: string; name: string; email: string; designation: string }[];
  subjects: { code: string; name: string; type: 'THEORY' | 'PRACTICAL'; credits: number; semester?: number }[];
}

const OTHER_DEPT_SEEDS: DeptSeedMeta[] = [
  {
    deptId: 'dept-it',
    code: 'IT',
    hodId: 'staff-hod-it',
    hodStaffId: 'HOD_IT',
    hodName: 'Dr. S. Meenakshi',
    hodEmail: 'hod_it@college.edu',
    faculty: [
      { id: 'staff-it-01', staffId: 'IT001', name: 'Prof. R. Sundar', email: 'it_fac1@college.edu', designation: 'Associate Professor & Class Coordinator' },
      { id: 'staff-it-02', staffId: 'IT002', name: 'Dr. M. Gayathri', email: 'it_fac2@college.edu', designation: 'Assistant Professor' },
      { id: 'staff-it-03', staffId: 'IT003', name: 'Prof. K. Vigneshwar', email: 'it_fac3@college.edu', designation: 'Assistant Professor' },
    ],
    subjects: [
      { code: 'IT3501', name: 'Full Stack Web Development', type: 'THEORY', credits: 4 },
      { code: 'CS3591', name: 'Computer Networks', type: 'THEORY', credits: 4 },
      { code: 'CCS375', name: 'Web Technologies & Cloud', type: 'THEORY', credits: 3 },
      { code: 'IT3511', name: 'Full Stack Lab', type: 'PRACTICAL', credits: 2 },
    ],
  },
  {
    deptId: 'dept-ece',
    code: 'ECE',
    hodId: 'staff-hod-ece',
    hodStaffId: 'HOD_ECE',
    hodName: 'Dr. R. Vijayakumar',
    hodEmail: 'hod_ece@college.edu',
    faculty: [
      { id: 'staff-ece-01', staffId: 'ECE001', name: 'Prof. K. Senthil', email: 'ece_fac1@college.edu', designation: 'Associate Professor & Class Coordinator' },
      { id: 'staff-ece-02', staffId: 'ECE002', name: 'Dr. L. Nithya', email: 'ece_fac2@college.edu', designation: 'Assistant Professor' },
      { id: 'staff-ece-03', staffId: 'ECE003', name: 'Prof. S.Praveen', email: 'ece_fac3@college.edu', designation: 'Assistant Professor' },
    ],
    subjects: [
      { code: 'EC3501', name: 'Wireless Communication', type: 'THEORY', credits: 4 },
      { code: 'EC3552', name: 'VLSI and Chip Design', type: 'THEORY', credits: 4 },
      { code: 'EC3551', name: 'Transmission Lines & RF Systems', type: 'THEORY', credits: 3 },
      { code: 'EC3561', name: 'VLSI Laboratory', type: 'PRACTICAL', credits: 2 },
    ],
  },
  {
    deptId: 'dept-eee',
    code: 'EEE',
    hodId: 'staff-hod-eee',
    hodStaffId: 'HOD_EEE',
    hodName: 'Dr. P. Balasubramanian',
    hodEmail: 'hod_eee@college.edu',
    faculty: [
      { id: 'staff-eee-01', staffId: 'EEE001', name: 'Prof. T. Manikandan', email: 'eee_fac1@college.edu', designation: 'Associate Professor & Class Coordinator' },
      { id: 'staff-eee-02', staffId: 'EEE002', name: 'Dr. V. Revathi', email: 'eee_fac2@college.edu', designation: 'Assistant Professor' },
      { id: 'staff-eee-03', staffId: 'EEE003', name: 'Prof. B. Ashok', email: 'eee_fac3@college.edu', designation: 'Assistant Professor' },
    ],
    subjects: [
      { code: 'EE3501', name: 'Power System Analysis', type: 'THEORY', credits: 4 },
      { code: 'EE3591', name: 'Power Electronics', type: 'THEORY', credits: 3 },
      { code: 'EE3503', name: 'Control Systems', type: 'THEORY', credits: 4 },
      { code: 'EE3511', name: 'Power Electronics Lab', type: 'PRACTICAL', credits: 2 },
    ],
  },
  {
    deptId: 'dept-eie',
    code: 'EIE',
    hodId: 'staff-hod-eie',
    hodStaffId: 'HOD_EIE',
    hodName: 'Dr. N. Kavitha',
    hodEmail: 'hod_eie@college.edu',
    faculty: [
      { id: 'staff-eie-01', staffId: 'EIE001', name: 'Prof. D. Saravanan', email: 'eie_fac1@college.edu', designation: 'Associate Professor & Class Coordinator' },
      { id: 'staff-eie-02', staffId: 'EIE002', name: 'Prof. M. Janani', email: 'eie_fac2@college.edu', designation: 'Assistant Professor' },
      { id: 'staff-eie-03', staffId: 'EIE003', name: 'Prof. R. Gokul', email: 'eie_fac3@college.edu', designation: 'Assistant Professor' },
    ],
    subjects: [
      { code: 'EI3501', name: 'Industrial Instrumentation', type: 'THEORY', credits: 4 },
      { code: 'EI3551', name: 'Analytical Instruments', type: 'THEORY', credits: 3 },
      { code: 'EI3552', name: 'Process Control', type: 'THEORY', credits: 4 },
      { code: 'EI3511', name: 'Process Control Lab', type: 'PRACTICAL', credits: 2 },
    ],
  },
  {
    deptId: 'dept-aiml',
    code: 'AIML',
    hodId: 'staff-hod-aiml',
    hodStaffId: 'HOD_AIML',
    hodName: 'Dr. G. Aravind',
    hodEmail: 'hod_aiml@college.edu',
    faculty: [
      { id: 'staff-aiml-01', staffId: 'AIML001', name: 'Prof. S. Deepa', email: 'aiml_fac1@college.edu', designation: 'Associate Professor & Class Coordinator' },
      { id: 'staff-aiml-02', staffId: 'AIML002', name: 'Dr. K. Harini', email: 'aiml_fac2@college.edu', designation: 'Assistant Professor' },
      { id: 'staff-aiml-03', staffId: 'AIML003', name: 'Prof. N. Rajkumar', email: 'aiml_fac3@college.edu', designation: 'Assistant Professor' },
    ],
    subjects: [
      { code: 'AL3501', name: 'Deep Learning & Neural Networks', type: 'THEORY', credits: 4 },
      { code: 'AL3502', name: 'Natural Language Processing', type: 'THEORY', credits: 3 },
      { code: 'CS3591', name: 'Computer Networks', type: 'THEORY', credits: 4 },
      { code: 'AL3511', name: 'Deep Learning Lab', type: 'PRACTICAL', credits: 2 },
    ],
  },
  {
    deptId: 'dept-csbs',
    code: 'CSBS',
    hodId: 'staff-hod-csbs',
    hodStaffId: 'HOD_CSBS',
    hodName: 'Dr. T. Revathi',
    hodEmail: 'hod_csbs@college.edu',
    faculty: [
      { id: 'staff-csbs-01', staffId: 'CSBS001', name: 'Prof. A. Mohan', email: 'csbs_fac1@college.edu', designation: 'Associate Professor & Class Coordinator' },
      { id: 'staff-csbs-02', staffId: 'CSBS002', name: 'Prof. R. Swathi', email: 'csbs_fac2@college.edu', designation: 'Assistant Professor' },
      { id: 'staff-csbs-03', staffId: 'CSBS003', name: 'Prof. P. Dinesh', email: 'csbs_fac3@college.edu', designation: 'Assistant Professor' },
    ],
    subjects: [
      { code: 'CW3501', name: 'Fundamentals of Management', type: 'THEORY', credits: 3 },
      { code: 'CW3551', name: 'Business Strategy & Analytics', type: 'THEORY', credits: 4 },
      { code: 'CS3492', name: 'Database Management Systems', type: 'THEORY', credits: 3 },
      { code: 'CW3511', name: 'Business Analytics Lab', type: 'PRACTICAL', credits: 2 },
    ],
  },
  {
    deptId: 'dept-cce',
    code: 'CCE',
    hodId: 'staff-hod-cce',
    hodStaffId: 'HOD_CCE',
    hodName: 'Dr. M. Vignesh',
    hodEmail: 'hod_cce@college.edu',
    faculty: [
      { id: 'staff-cce-01', staffId: 'CCE001', name: 'Prof. V. Nandhini', email: 'cce_fac1@college.edu', designation: 'Associate Professor & Class Coordinator' },
      { id: 'staff-cce-02', staffId: 'CCE002', name: 'Prof. K.Yuvaraj', email: 'cce_fac2@college.edu', designation: 'Assistant Professor' },
      { id: 'staff-cce-03', staffId: 'CCE003', name: 'Prof. S. Keerthana', email: 'cce_fac3@college.edu', designation: 'Assistant Professor' },
    ],
    subjects: [
      { code: 'CC3501', name: 'Embedded & IoT Systems', type: 'THEORY', credits: 4 },
      { code: 'CS3591', name: 'Computer Networks', type: 'THEORY', credits: 4 },
      { code: 'CC3551', name: 'Digital Signal Processing', type: 'THEORY', credits: 3 },
      { code: 'CC3511', name: 'IoT & Networking Lab', type: 'PRACTICAL', credits: 2 },
    ],
  },
  {
    deptId: 'dept-mech',
    code: 'MECH',
    hodId: 'staff-hod-mech',
    hodStaffId: 'HOD_MECH',
    hodName: 'Dr. S. Venkatesh',
    hodEmail: 'hod_mech@college.edu',
    faculty: [
      { id: 'staff-mech-01', staffId: 'MECH001', name: 'Prof. G. Baskaran', email: 'mech_fac1@college.edu', designation: 'Associate Professor & Class Coordinator' },
      { id: 'staff-mech-02', staffId: 'MECH002', name: 'Dr. R. Parthiban', email: 'mech_fac2@college.edu', designation: 'Assistant Professor' },
      { id: 'staff-mech-03', staffId: 'MECH003', name: 'Prof. K. Siva', email: 'mech_fac3@college.edu', designation: 'Assistant Professor' },
    ],
    subjects: [
      { code: 'ME3591', name: 'Design of Machine Elements', type: 'THEORY', credits: 4 },
      { code: 'ME3592', name: 'Metrology and Measurements', type: 'THEORY', credits: 3 },
      { code: 'ME3501', name: 'Thermal Engineering II', type: 'THEORY', credits: 4 },
      { code: 'ME3511', name: 'CAD/CAM Laboratory', type: 'PRACTICAL', credits: 2 },
    ],
  },
  {
    deptId: 'dept-civil',
    code: 'CIVIL',
    hodId: 'staff-hod-civil',
    hodStaffId: 'HOD_CIVIL',
    hodName: 'Dr. A. Selvaraj',
    hodEmail: 'hod_civil@college.edu',
    faculty: [
      { id: 'staff-civil-01', staffId: 'CIV001', name: 'Prof. S. Mahesh', email: 'civil_fac1@college.edu', designation: 'Associate Professor & Class Coordinator' },
      { id: 'staff-civil-02', staffId: 'CIV002', name: 'Dr. P. Radha', email: 'civil_fac2@college.edu', designation: 'Assistant Professor' },
      { id: 'staff-civil-03', staffId: 'CIV003', name: 'Prof. M. Arjun', email: 'civil_fac3@college.edu', designation: 'Assistant Professor' },
    ],
    subjects: [
      { code: 'CE3501', name: 'Design of Reinforced Concrete', type: 'THEORY', credits: 4 },
      { code: 'CE3502', name: 'Structural Analysis I', type: 'THEORY', credits: 4 },
      { code: 'CE3503', name: 'Foundation Engineering', type: 'THEORY', credits: 3 },
      { code: 'CE3511', name: 'Highway Engineering Lab', type: 'PRACTICAL', credits: 2 },
    ],
  },
  {
    deptId: 'dept-aero',
    code: 'AERO',
    hodId: 'staff-hod-aero',
    hodStaffId: 'HOD_AERO',
    hodName: 'Dr. V. Prakash',
    hodEmail: 'hod_aero@college.edu',
    faculty: [
      { id: 'staff-aero-01', staffId: 'AERO001', name: 'Prof. R. Naveen', email: 'aero_fac1@college.edu', designation: 'Associate Professor & Class Coordinator' },
      { id: 'staff-aero-02', staffId: 'AERO002', name: 'Prof. S. Divakar', email: 'aero_fac2@college.edu', designation: 'Assistant Professor' },
      { id: 'staff-aero-03', staffId: 'AERO003', name: 'Prof. K. Lavanya', email: 'aero_fac3@college.edu', designation: 'Assistant Professor' },
    ],
    subjects: [
      { code: 'AE3501', name: 'Aerodynamics II', type: 'THEORY', credits: 4 },
      { code: 'AE3502', name: 'Aircraft Structures II', type: 'THEORY', credits: 4 },
      { code: 'AE3503', name: 'Propulsion II', type: 'THEORY', credits: 3 },
      { code: 'AE3511', name: 'Aerodynamics Lab', type: 'PRACTICAL', credits: 2 },
    ],
  },
  {
    deptId: 'dept-ra',
    code: 'RA',
    hodId: 'staff-hod-ra',
    hodStaffId: 'HOD_RA',
    hodName: 'Dr. R. Harish',
    hodEmail: 'hod_ra@college.edu',
    faculty: [
      { id: 'staff-ra-01', staffId: 'RA001', name: 'Prof. B. Vishnu', email: 'ra_fac1@college.edu', designation: 'Associate Professor & Class Coordinator' },
      { id: 'staff-ra-02', staffId: 'RA002', name: 'Prof. S. Pavithra', email: 'ra_fac2@college.edu', designation: 'Assistant Professor' },
      { id: 'staff-ra-03', staffId: 'RA003', name: 'Prof. A. Karthik', email: 'ra_fac3@college.edu', designation: 'Assistant Professor' },
    ],
    subjects: [
      { code: 'RA3501', name: 'Kinematics of Robots', type: 'THEORY', credits: 4 },
      { code: 'RA3502', name: 'Industrial Automation & PLC', type: 'THEORY', credits: 3 },
      { code: 'RA3503', name: 'Sensors & Actuators', type: 'THEORY', credits: 3 },
      { code: 'RA3511', name: 'Robotics Simulation Lab', type: 'PRACTICAL', credits: 2 },
    ],
  },
  {
    deptId: 'dept-textile',
    code: 'TEXTILE',
    hodId: 'staff-hod-textile',
    hodStaffId: 'HOD_TEXTILE',
    hodName: 'Dr. K. Murugan',
    hodEmail: 'hod_textile@college.edu',
    faculty: [
      { id: 'staff-txt-01', staffId: 'TXT001', name: 'Prof. P. Selvi', email: 'txt_fac1@college.edu', designation: 'Associate Professor & Class Coordinator' },
      { id: 'staff-txt-02', staffId: 'TXT002', name: 'Prof. R. Elango', email: 'txt_fac2@college.edu', designation: 'Assistant Professor' },
      { id: 'staff-txt-03', staffId: 'TXT003', name: 'Prof. M. Bhavani', email: 'txt_fac3@college.edu', designation: 'Assistant Professor' },
    ],
    subjects: [
      { code: 'TT3501', name: 'Chemical Processing of Textiles', type: 'THEORY', credits: 4 },
      { code: 'TT3502', name: 'Fabric Structure & Design', type: 'THEORY', credits: 3 },
      { code: 'TT3503', name: 'Yarn Spinning Technology', type: 'THEORY', credits: 3 },
      { code: 'TT3511', name: 'Textile Testing Lab', type: 'PRACTICAL', credits: 2 },
    ],
  },
  {
    deptId: 'dept-me-cse',
    code: 'ME-CSE',
    hodId: 'staff-hod-me-cse',
    hodStaffId: 'HOD_ME_CSE',
    hodName: 'Dr. B. Deepika',
    hodEmail: 'hod_me_cse@college.edu',
    faculty: [
      { id: 'staff-mecse-01', staffId: 'MEC001', name: 'Dr. S. Raghavan', email: 'mecse_fac1@college.edu', designation: 'Professor & Class Coordinator' },
      { id: 'staff-mecse-02', staffId: 'MEC002', name: 'Dr. A. Yamuna', email: 'mecse_fac2@college.edu', designation: 'Associate Professor' },
    ],
    subjects: [
      { code: 'CP4151', name: 'Advanced Data Structures', type: 'THEORY', credits: 4, semester: 1 },
      { code: 'CP4152', name: 'Cloud & Distributed Systems', type: 'THEORY', credits: 4, semester: 1 },
      { code: 'CP4161', name: 'Advanced Algorithms Lab', type: 'PRACTICAL', credits: 2, semester: 1 },
    ],
  },
  {
    deptId: 'dept-me-struct',
    code: 'ME-STRUCT',
    hodId: 'staff-hod-me-struct',
    hodStaffId: 'HOD_ME_STRUCT',
    hodName: 'Dr. L. Saravanan',
    hodEmail: 'hod_me_struct@college.edu',
    faculty: [
      { id: 'staff-mest-01', staffId: 'MES001', name: 'Dr. P. Kannan', email: 'mestruct_fac1@college.edu', designation: 'Professor & Class Coordinator' },
      { id: 'staff-mest-02', staffId: 'MES002', name: 'Dr. R. Malathi', email: 'mestruct_fac2@college.edu', designation: 'Associate Professor' },
    ],
    subjects: [
      { code: 'ST4151', name: 'Theory of Elasticity & Plasticity', type: 'THEORY', credits: 4, semester: 1 },
      { code: 'ST4152', name: 'Finite Element Analysis', type: 'THEORY', credits: 4, semester: 1 },
      { code: 'ST4161', name: 'Structural Testing Lab', type: 'PRACTICAL', credits: 2, semester: 1 },
    ],
  },
  {
    deptId: 'dept-mtech-txt',
    code: 'MTECH-TXT',
    hodId: 'staff-hod-mtech-txt',
    hodStaffId: 'HOD_MTECH_TXT',
    hodName: 'Dr. D. Padma',
    hodEmail: 'hod_mtech_txt@college.edu',
    faculty: [
      { id: 'staff-mtxt-01', staffId: 'MTX001', name: 'Dr. K. Sivakumar', email: 'mtxt_fac1@college.edu', designation: 'Professor & Class Coordinator' },
      { id: 'staff-mtxt-02', staffId: 'MTX002', name: 'Dr. G. Anusuya', email: 'mtxt_fac2@college.edu', designation: 'Associate Professor' },
    ],
    subjects: [
      { code: 'TX4151', name: 'Technical Textiles & Composites', type: 'THEORY', credits: 4, semester: 1 },
      { code: 'TX4152', name: 'Nano-Fibers & Smart Fabrics', type: 'THEORY', credits: 4, semester: 1 },
      { code: 'TX4161', name: 'Advanced Textile Characterization Lab', type: 'PRACTICAL', credits: 2, semester: 1 },
    ],
  },
  {
    deptId: 'dept-mca',
    code: 'MCA',
    hodId: 'staff-hod-mca',
    hodStaffId: 'HOD_MCA',
    hodName: 'Dr. J. Nirmala',
    hodEmail: 'hod_mca@college.edu',
    faculty: [
      { id: 'staff-mca-01', staffId: 'MCA001', name: 'Prof. S. Pradeep', email: 'mca_fac1@college.edu', designation: 'Associate Professor & Class Coordinator' },
      { id: 'staff-mca-02', staffId: 'MCA002', name: 'Prof. R. Kalpana', email: 'mca_fac2@college.edu', designation: 'Assistant Professor' },
    ],
    subjects: [
      { code: 'MC4101', name: 'Advanced Java Programming', type: 'THEORY', credits: 4, semester: 1 },
      { code: 'MC4102', name: 'Data Science & Python', type: 'THEORY', credits: 4, semester: 1 },
      { code: 'MC4111', name: 'Enterprise Web Lab', type: 'PRACTICAL', credits: 2, semester: 1 },
    ],
  },
];

const DEPT_HOD_MAP = new Map(OTHER_DEPT_SEEDS.map(d => [d.deptId, d]));

export const INITIAL_DEPARTMENTS: Department[] = EXCEL_DEPARTMENTS.map(dept => {
  const meta = DEPT_HOD_MAP.get(dept.id);
  if (meta) {
    return {
      ...dept,
      hodId: meta.hodId,
      hodName: meta.hodName,
    };
  }
  return dept;
});

export const INITIAL_ACADEMIC_YEARS: AcademicYear[] = [
  {
    id: 'ay-2026-2027',
    name: '2026-2027',
    startDate: '2026-06-15',
    endDate: '2027-05-30',
    isCurrent: true
  }
];

export const INITIAL_CLASSES: ClassModel[] = EXCEL_CLASSES.map(cls => {
  if (cls.departmentCode === 'CSE') return cls;
  const meta = DEPT_HOD_MAP.get(cls.departmentId);
  if (meta && meta.faculty.length > 0 && cls.permanentCcStaffId === 'staff-01') {
    const cc = meta.faculty[0];
    return {
      ...cls,
      permanentCcStaffId: cc.id,
      permanentCcStaffName: cc.name,
    };
  }
  return cls;
});

const CSE_STAFF: Staff[] = [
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
  },
  {
    id: 'staff-06',
    staffId: 'STAFF006',
    name: 'Prof. R. Karthik',
    email: 'cse_fac6@college.edu',
    departmentId: 'dept-cse',
    departmentCode: 'CSE',
    designation: 'Assistant Professor (CSE)',
    phone: '9840667788',
    isHOD: false
  }
];

const GENERATED_OTHER_STAFF: Staff[] = OTHER_DEPT_SEEDS.flatMap((meta, dIdx) => [
  {
    id: meta.hodId,
    staffId: meta.hodStaffId,
    name: meta.hodName,
    email: meta.hodEmail,
    departmentId: meta.deptId,
    departmentCode: meta.code,
    designation: 'Professor & Head of Department',
    phone: `98410${String(dIdx + 10).padStart(2, '0')}001`,
    isHOD: true,
  },
  ...meta.faculty.map((f, fIdx) => ({
    id: f.id,
    staffId: f.staffId,
    name: f.name,
    email: f.email,
    departmentId: meta.deptId,
    departmentCode: meta.code,
    designation: f.designation,
    phone: `98410${String(dIdx + 10).padStart(2, '0')}${String(fIdx + 101)}`,
    isHOD: false,
  })),
]);

export const INITIAL_STAFF: Staff[] = [...CSE_STAFF, ...GENERATED_OTHER_STAFF];

const CSE_SUBJECTS: Subject[] = [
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

const GENERATED_OTHER_SUBJECTS: Subject[] = OTHER_DEPT_SEEDS.flatMap(meta =>
  meta.subjects.map((sub, idx) => ({
    id: `sub-${meta.code.toLowerCase()}-${idx + 1}`,
    code: sub.code,
    name: sub.name,
    departmentId: meta.deptId,
    semester: sub.semester || 5,
    type: sub.type,
    credits: sub.credits,
  }))
);

export const INITIAL_SUBJECTS: Subject[] = [...CSE_SUBJECTS, ...GENERATED_OTHER_SUBJECTS];

export const INITIAL_STUDENTS: Student[] = EXCEL_STUDENTS;

const PERIOD_TIMES: { num: number; start: string; end: string }[] = [
  { num: 1, start: '08:30', end: '09:20' },
  { num: 2, start: '09:20', end: '10:10' },
  { num: 3, start: '10:30', end: '11:20' },
  { num: 4, start: '11:20', end: '12:10' },
  { num: 5, start: '01:00', end: '01:50' },
  { num: 6, start: '01:50', end: '02:40' },
];

const CSE_III_A_TIMETABLE: TimetableEntry[] = [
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
  { id: 'tt-fri-5', classId: 'cls-3-cse-a', dayOfWeek: 5, periodNumber: 5, subjectId: 'sub-cs3492', subjectCode: 'CS3492', subjectName: 'Database Management Systems', staffId: 'staff-06', staffName: 'Prof. R. Karthik', roomNumber: 'LH-301', startTime: '01:00', endTime: '01:50' },
  { id: 'tt-fri-6', classId: 'cls-3-cse-a', dayOfWeek: 5, periodNumber: 6, subjectId: 'sub-ccs345', subjectCode: 'CCS345', subjectName: 'AI & Ethics Lab', staffId: 'staff-05', staffName: 'Prof. V. Anitha', roomNumber: 'Lab-1', startTime: '01:50', endTime: '02:40' },

  // Saturday (Day 6) - Full 6-staff predefined roster
  { id: 'tt-sat-1', classId: 'cls-3-cse-a', dayOfWeek: 6, periodNumber: 1, subjectId: 'sub-ccs375', subjectCode: 'CCS375', subjectName: 'Compiler Design', staffId: 'staff-01', staffName: 'Prof. S. Karthikeyan', roomNumber: 'LH-301', startTime: '08:30', endTime: '09:20' },
  { id: 'tt-sat-2', classId: 'cls-3-cse-a', dayOfWeek: 6, periodNumber: 2, subjectId: 'sub-cb3491', subjectCode: 'CB3491', subjectName: 'Cryptography & Cyber Security', staffId: 'staff-02', staffName: 'Dr. P. Priya', roomNumber: 'LH-301', startTime: '09:20', endTime: '10:10' },
  { id: 'tt-sat-3', classId: 'cls-3-cse-a', dayOfWeek: 6, periodNumber: 3, subjectId: 'sub-cs3591', subjectCode: 'CS3591', subjectName: 'Computer Networks', staffId: 'staff-04', staffName: 'Prof. A. Divya', roomNumber: 'LH-301', startTime: '10:30', endTime: '11:20' },
  { id: 'tt-sat-4', classId: 'cls-3-cse-a', dayOfWeek: 6, periodNumber: 4, subjectId: 'sub-cs3551', subjectCode: 'CS3551', subjectName: 'Distributed Computing', staffId: 'staff-03', staffName: 'Prof. M. Suresh', roomNumber: 'LH-301', startTime: '11:20', endTime: '12:10' },
  { id: 'tt-sat-5', classId: 'cls-3-cse-a', dayOfWeek: 6, periodNumber: 5, subjectId: 'sub-cs3492', subjectCode: 'CS3492', subjectName: 'Database Management Systems', staffId: 'staff-06', staffName: 'Prof. R. Karthik', roomNumber: 'LH-301', startTime: '01:00', endTime: '01:50' },
  { id: 'tt-sat-6', classId: 'cls-3-cse-a', dayOfWeek: 6, periodNumber: 6, subjectId: 'sub-ccs345', subjectCode: 'CCS345', subjectName: 'AI & Ethics Lab', staffId: 'staff-05', staffName: 'Prof. V. Anitha', roomNumber: 'Lab-1', startTime: '01:50', endTime: '02:40' },

  // Sunday (Day 7) - Demo day full 6-staff predefined roster
  { id: 'tt-sun-1', classId: 'cls-3-cse-a', dayOfWeek: 7, periodNumber: 1, subjectId: 'sub-ccs375', subjectCode: 'CCS375', subjectName: 'Compiler Design', staffId: 'staff-01', staffName: 'Prof. S. Karthikeyan', roomNumber: 'LH-301', startTime: '08:30', endTime: '09:20' },
  { id: 'tt-sun-2', classId: 'cls-3-cse-a', dayOfWeek: 7, periodNumber: 2, subjectId: 'sub-cb3491', subjectCode: 'CB3491', subjectName: 'Cryptography & Cyber Security', staffId: 'staff-02', staffName: 'Dr. P. Priya', roomNumber: 'LH-301', startTime: '09:20', endTime: '10:10' },
  { id: 'tt-sun-3', classId: 'cls-3-cse-a', dayOfWeek: 7, periodNumber: 3, subjectId: 'sub-cs3591', subjectCode: 'CS3591', subjectName: 'Computer Networks', staffId: 'staff-04', staffName: 'Prof. A. Divya', roomNumber: 'LH-301', startTime: '10:30', endTime: '11:20' },
  { id: 'tt-sun-4', classId: 'cls-3-cse-a', dayOfWeek: 7, periodNumber: 4, subjectId: 'sub-cs3551', subjectCode: 'CS3551', subjectName: 'Distributed Computing', staffId: 'staff-03', staffName: 'Prof. M. Suresh', roomNumber: 'LH-301', startTime: '11:20', endTime: '12:10' },
  { id: 'tt-sun-5', classId: 'cls-3-cse-a', dayOfWeek: 7, periodNumber: 5, subjectId: 'sub-cs3492', subjectCode: 'CS3492', subjectName: 'Database Management Systems', staffId: 'staff-06', staffName: 'Prof. R. Karthik', roomNumber: 'LH-301', startTime: '01:00', endTime: '01:50' },
  { id: 'tt-sun-6', classId: 'cls-3-cse-a', dayOfWeek: 7, periodNumber: 6, subjectId: 'sub-ccs345', subjectCode: 'CCS345', subjectName: 'AI & Ethics Lab', staffId: 'staff-05', staffName: 'Prof. V. Anitha', roomNumber: 'Lab-1', startTime: '01:50', endTime: '02:40' }
];

// Generate conflict-free starter timetables for each department's primary class(es)
function buildStarterTimetables(): TimetableEntry[] {
  const entries: TimetableEntry[] = [...CSE_III_A_TIMETABLE];
  const deptSeen = new Map<string, number>();

  INITIAL_CLASSES.forEach(cls => {
    if (cls.id === 'cls-3-cse-a') return;
    const deptIdx = deptSeen.get(cls.departmentId) || 0;
    deptSeen.set(cls.departmentId, deptIdx + 1);
    // Seed full weekly schedule for first 2 classes of each department (or all CSE classes) so faculty don't collide across too many sections while giving every dept immediate timetable functionality
    if (deptIdx > 1) return;

    const deptStaff = INITIAL_STAFF.filter(s => s.departmentId === cls.departmentId && !s.isHOD);
    const deptSubjects = INITIAL_SUBJECTS.filter(s => s.departmentId === cls.departmentId);
    if (deptStaff.length === 0 || deptSubjects.length === 0) return;

    for (let day = 1; day <= 5; day++) {
      // Leave period 5 or 6 open on some days so there are free slots/staff for substitution testing
      const periodsToFill = day === 5 ? 4 : 5;
      for (let pIdx = 0; pIdx < periodsToFill; pIdx++) {
        const pt = PERIOD_TIMES[pIdx];
        // Offset staff by deptIdx so 2 classes in the same dept don't collide!
        const staffMember = deptStaff[(day + pIdx + deptIdx) % deptStaff.length];
        const subj = deptSubjects[(day + pIdx) % deptSubjects.length];
        entries.push({
          id: `tt-${cls.id}-d${day}-p${pt.num}`,
          classId: cls.id,
          dayOfWeek: day,
          periodNumber: pt.num,
          subjectId: subj.id,
          subjectCode: subj.code,
          subjectName: subj.name,
          staffId: staffMember.id,
          staffName: staffMember.name,
          roomNumber: `LH-${cls.year}0${deptIdx + 1}`,
          startTime: pt.start,
          endTime: pt.end,
        });
      }
    }
  });

  return entries;
}

export const INITIAL_TIMETABLE: TimetableEntry[] = buildStarterTimetables();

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


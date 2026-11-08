import { 
  Department, AcademicYear, ClassModel, Subject, Staff, Student, 
  TimetableEntry, StaffLeave, ExaminationSchedule, PracticalSession, 
  AcademicCalendarEvent, NotificationItem, StudentLeaveRequest
} from '../types';

export const INITIAL_DEPARTMENTS: Department[] = [
  {
    id: 'dept-cse',
    code: 'CSE',
    name: 'Computer Science and Engineering',
    hodId: 'staff-hod-01',
    hodName: 'Dr. K. Ramesh'
  },
  {
    id: 'dept-it',
    code: 'IT',
    name: 'Information Technology',
    hodId: 'staff-hod-it',
    hodName: 'Dr. S. Meenakshi'
  },
  {
    id: 'dept-ece',
    code: 'ECE',
    name: 'Electronics and Communication Engineering',
    hodId: 'staff-hod-ece',
    hodName: 'Dr. R. Vijayakumar'
  }
];

export const INITIAL_ACADEMIC_YEARS: AcademicYear[] = [
  {
    id: 'ay-2026-2027',
    name: '2026-2027',
    startDate: '2026-06-15',
    endDate: '2027-05-30',
    isCurrent: true
  }
];

export const INITIAL_CLASSES: ClassModel[] = [
  {
    id: 'cls-3-cse-a',
    name: 'III CSE A',
    departmentId: 'dept-cse',
    departmentCode: 'CSE',
    year: 3,
    section: 'A',
    semester: 5,
    academicYearId: 'ay-2026-2027',
    academicYearName: '2026-2027',
    permanentCcStaffId: 'staff-01',
    permanentCcStaffName: 'Prof. S. Karthikeyan',
    studentCount: 60,
    isActive: true
  },
  {
    id: 'cls-3-cse-b',
    name: 'III CSE B',
    departmentId: 'dept-cse',
    departmentCode: 'CSE',
    year: 3,
    section: 'B',
    semester: 5,
    academicYearId: 'ay-2026-2027',
    academicYearName: '2026-2027',
    permanentCcStaffId: 'staff-02',
    permanentCcStaffName: 'Dr. P. Priya',
    studentCount: 45,
    isActive: true
  },
  {
    id: 'cls-4-cse-a',
    name: 'IV CSE A',
    departmentId: 'dept-cse',
    departmentCode: 'CSE',
    year: 4,
    section: 'A',
    semester: 7,
    academicYearId: 'ay-2026-2027',
    academicYearName: '2026-2027',
    permanentCcStaffId: 'staff-03',
    permanentCcStaffName: 'Prof. M. Suresh',
    studentCount: 52,
    isActive: true
  },
  {
    id: 'cls-2-cse-a',
    name: 'II CSE A',
    departmentId: 'dept-cse',
    departmentCode: 'CSE',
    year: 2,
    section: 'A',
    semester: 3,
    academicYearId: 'ay-2026-2027',
    academicYearName: '2026-2027',
    permanentCcStaffId: 'staff-04',
    permanentCcStaffName: 'Prof. A. Divya',
    studentCount: 56,
    isActive: true
  }
];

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

export const INITIAL_STUDENTS: Student[] = [
  {
    "id": "stud-110824104031",
    "regNo": "110824104031",
    "name": "KARTHICK J",
    "email": "karthfire@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9876543210"
  },
  {
    "id": "stud-110824104010",
    "regNo": "110824104010",
    "name": "Deepak S",
    "email": "deepak.me005@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.342238936E9"
  },
  {
    "id": "stud-110823104045",
    "regNo": "110823104045",
    "name": "Muthu Ganesh S",
    "email": "muthuganesh.s.1912@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "6.369889579E9"
  },
  {
    "id": "stud-110825104005",
    "regNo": "110825104005",
    "name": "Charu Latha S",
    "email": "lathacharu012@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.176237151E9"
  },
  {
    "id": "stud-110825104007",
    "regNo": "110825104007",
    "name": "Dharika G",
    "email": "dharikagovindaraj@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "6.381798735E9"
  },
  {
    "id": "stud-110824104001",
    "regNo": "110824104001",
    "name": "Ahamad Reza",
    "email": "ahamadreza09@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "8.521315993E9"
  },
  {
    "id": "stud-110825405002",
    "regNo": "110825405002",
    "name": "Agnus",
    "email": "agnusagnus15@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.342970374E9"
  },
  {
    "id": "stud-110824104013",
    "regNo": "110824104013",
    "name": "DHANUJA .S",
    "email": "chinnidhanuja@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "6.379589454E9"
  },
  {
    "id": "stud-110824104018",
    "regNo": "110824104018",
    "name": "Ganesh A",
    "email": "ganeshjournial@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.791171849E9"
  },
  {
    "id": "stud-110824104028",
    "regNo": "110824104028",
    "name": "Jayashrii B",
    "email": "jayashriibalaji1503@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "7.810028781E9"
  },
  {
    "id": "stud-110826405002",
    "regNo": "110826405002",
    "name": "S. ARUNKAMALA",
    "email": "arunkamalas46@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "7.010181656E9"
  },
  {
    "id": "stud-110823104004",
    "regNo": "110823104004",
    "name": "V. Allwyn",
    "email": "allwynvmv@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "88102 67292"
  },
  {
    "id": "stud-110823104303",
    "regNo": "110823104303",
    "name": "Sudharsan E",
    "email": "sans84635@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.344421069E9"
  },
  {
    "id": "stud-110824104044",
    "regNo": "110824104044",
    "name": "Manju Netam",
    "email": "netammanju12@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "8.925514554E9"
  },
  {
    "id": "stud-110823104013",
    "regNo": "110823104013",
    "name": "Deepsika S A",
    "email": "amudee02@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.345176358E9"
  },
  {
    "id": "stud-110824104045",
    "regNo": "110824104045",
    "name": "Manoj B",
    "email": "babumanoj1848@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.88476296E9"
  },
  {
    "id": "stud-110824104024",
    "regNo": "110824104024",
    "name": "Havana A",
    "email": "havanamagdalene@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.342434539E9"
  },
  {
    "id": "stud-110824104034",
    "regNo": "110824104034",
    "name": "Kiran.S",
    "email": "kirank04680@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.440743251E9"
  },
  {
    "id": "stud-110823104001",
    "regNo": "110823104001",
    "name": "Abhishak Timothy K B",
    "email": "abhishaktimothy@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "8.83807834E9"
  },
  {
    "id": "stud-110823104018",
    "regNo": "110823104018",
    "name": "G.S.Harini",
    "email": "gsh826682@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.08713588E9"
  },
  {
    "id": "stud-110824104038",
    "regNo": "110824104038",
    "name": "Lakshmipriya. B",
    "email": "lakshmipriyabala1408@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "8.637473584E9"
  },
  {
    "id": "stud-110824104002",
    "regNo": "110824104002",
    "name": "Aishwarya. B",
    "email": "jansiaishwarya02@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "6.385799717E9"
  },
  {
    "id": "stud-110824104050",
    "regNo": "110824104050",
    "name": "Mukeshwar S",
    "email": "mukeshwar.045@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "7.30591015E9"
  },
  {
    "id": "stud-110823104027",
    "regNo": "110823104027",
    "name": "KALAIYARASI K",
    "email": "kalaiyarasik1024@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "8.939574279E9"
  },
  {
    "id": "stud-110823104010",
    "regNo": "110823104010",
    "name": "DAVID RAJU K S",
    "email": "davidraju2628@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "7.338712947E9"
  },
  {
    "id": "stud-110823104029",
    "regNo": "110823104029",
    "name": "Keerthana Ch",
    "email": "keerthanaangel204@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "7.338942874E9"
  },
  {
    "id": "stud-110824104037",
    "regNo": "110824104037",
    "name": "M.LAKSHMI NARAYANAN",
    "email": "narayananlakshmi1204@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.345900559E9"
  },
  {
    "id": "stud-110824104017",
    "regNo": "110824104017",
    "name": "Doughlas christopher I",
    "email": "doughlasdoughlas489@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.344917385E9"
  },
  {
    "id": "stud-110824104036",
    "regNo": "110824104036",
    "name": "Kumari.R",
    "email": "kumarirosinaidu2403@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.482068315E9"
  },
  {
    "id": "stud-110824104008",
    "regNo": "110824104008",
    "name": "Bhavadharshini. G",
    "email": "gopibhavadharshini@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "6.381282879E9"
  },
  {
    "id": "stud-110823104005",
    "regNo": "110823104005",
    "name": "Amala.P",
    "email": "amalaamala7630@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "8.608392783E9"
  },
  {
    "id": "stud-110823104030",
    "regNo": "110823104030",
    "name": "K.Lakshmi",
    "email": "lakshmi.20.09.2006@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "7.299424481E9"
  },
  {
    "id": "stud-110823104028",
    "regNo": "110823104028",
    "name": "M.KAVIYA",
    "email": "kaviyamahes123@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "8.148801434E9"
  },
  {
    "id": "stud-110824148004",
    "regNo": "110824148004",
    "name": "DILLI BABU S",
    "email": "dillibabudillibabu194@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "6.369111806E9"
  },
  {
    "id": "stud-110824104040",
    "regNo": "110824104040",
    "name": "Logesh. K",
    "email": "logesh27066@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "88703 71406"
  },
  {
    "id": "stud-110824148013",
    "regNo": "110824148013",
    "name": "PAVIN RAJ R",
    "email": "pavin3943@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "7.200173118E9"
  },
  {
    "id": "stud-110823104009",
    "regNo": "110823104009",
    "name": "Christina S",
    "email": "mangalashaju@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "7.358023857E9"
  },
  {
    "id": "stud-110824148003",
    "regNo": "110824148003",
    "name": "DHARSHINI R",
    "email": "dharshini.ravichandran67@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.940617366E9"
  },
  {
    "id": "stud-110824148007",
    "regNo": "110824148007",
    "name": "John Francies Kavoo T",
    "email": "johnfran8907@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "7.305568806E9"
  },
  {
    "id": "stud-110824148017",
    "regNo": "110824148017",
    "name": "Rohith singh D",
    "email": "rohith18292006@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "8.610161954E9"
  },
  {
    "id": "stud-110824148019",
    "regNo": "110824148019",
    "name": "VISHALRAJAN V",
    "email": "vishalrajan275@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "7.305619548E9"
  },
  {
    "id": "stud-110824148015",
    "regNo": "110824148015",
    "name": "PRAVEEN KUMAR R",
    "email": "praveensteve161106@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.790861302E9"
  },
  {
    "id": "stud-110824148011",
    "regNo": "110824148011",
    "name": "Muralidharan R",
    "email": "murali112006@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.360802128E9"
  },
  {
    "id": "stud-110824148006",
    "regNo": "110824148006",
    "name": "Jeevan v",
    "email": "jeevanmarvel11@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "7.200885119E9"
  },
  {
    "id": "stud-110824148012",
    "regNo": "110824148012",
    "name": "Muthumukesh.M",
    "email": "muthumukesh381@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.840290187E9"
  },
  {
    "id": "stud-110824148021",
    "regNo": "110824148021",
    "name": "Yuvasri R",
    "email": "sriyuva366@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.551892777E9"
  },
  {
    "id": "stud-110824148010",
    "regNo": "110824148010",
    "name": "M.mahalakshmi",
    "email": "lakshmim74611@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.790725885E9"
  },
  {
    "id": "stud-110824148020",
    "regNo": "110824148020",
    "name": "VISHNU DHARSHINI A",
    "email": "dharshinivishnu7@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "7.845264726E9"
  },
  {
    "id": "stud-110824148014",
    "regNo": "110824148014",
    "name": "POOJA J",
    "email": "poojajanarthanan07@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.094978809E9"
  },
  {
    "id": "stud-110824148002",
    "regNo": "110824148002",
    "name": "AKSHAYA K",
    "email": "akshayakumaresan190407@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.444869686E9"
  },
  {
    "id": "stud-110824148016",
    "regNo": "110824148016",
    "name": "Rakesh s",
    "email": "srakeshr83@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.080412395E9"
  },
  {
    "id": "stud-110823104021",
    "regNo": "110823104021",
    "name": "JANANI P",
    "email": "januraji2107@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.94025853E9"
  },
  {
    "id": "stud-110824104029",
    "regNo": "110824104029",
    "name": "M.JOHN DANIEL PAUL",
    "email": "johnd542721@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "8.610612757E9"
  },
  {
    "id": "stud-110823104006",
    "regNo": "110823104006",
    "name": "ANDREA JOSHI.J",
    "email": "andreajriya@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "8.438461803E9"
  },
  {
    "id": "stud-110823104035",
    "regNo": "110823104035",
    "name": "Malini. M",
    "email": "malinimuthu2005@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "9.500684479E9"
  },
  {
    "id": "stud-110823104026",
    "regNo": "110823104026",
    "name": "Joyous VP",
    "email": "vpjoyousvpjoyous@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "8.122484939E9"
  },
  {
    "id": "stud-110824104026",
    "regNo": "110824104026",
    "name": "N.Janarthanan",
    "email": "jana4122005dec@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "7.810014534E9"
  },
  {
    "id": "stud-110823104043",
    "regNo": "110823104043",
    "name": "MOHAN KUMAR V",
    "email": "mohankumar48901@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "8.681803702E9"
  },
  {
    "id": "stud-110823104003",
    "regNo": "110823104003",
    "name": "Akshaya Raj K",
    "email": "akshayaraj232005@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "8.148262395E9"
  },
  {
    "id": "stud-110823104017",
    "regNo": "110823104017",
    "name": "Guhan B",
    "email": "bguhan49@gmail.com",
    "departmentId": "dept-cse",
    "departmentCode": "CSE",
    "classId": "cls-3-cse-a",
    "className": "III CSE A",
    "year": 3,
    "section": "A",
    "phone": "8.939384814E9"
  }
];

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
    classId: 'cls-3-cse-a',
    className: 'III CSE A',
    leaveType: 'ON_DUTY',
    startDate: '2026-11-04',
    endDate: '2026-11-04',
    reason: 'Inter-College Sports Tournament (Anna University Zone I Cricket)',
    status: 'APPROVED',
    remarks: 'Approved by CC & HOD. Attendance credited.',
    createdAt: '2026-11-02T11:00:00Z'
  }
];


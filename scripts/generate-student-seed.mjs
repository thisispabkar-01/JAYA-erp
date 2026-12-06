import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import XLSX from 'xlsx';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const DEPARTMENT_CATALOG = [
  { id: 'dept-cse', code: 'CSE', name: 'Computer Science and Engineering', hodId: 'staff-hod-01', hodName: 'Dr. K. Ramesh', regCodes: ['104'], aliases: ['cse', 'b.e – computer science and engineering', 'b.e - computer science and engineering'], maxYears: 4 },
  { id: 'dept-it', code: 'IT', name: 'Information Technology', hodId: 'staff-hod-it', hodName: 'Dr. S. Meenakshi', regCodes: ['205'], aliases: ['it', 'b.tech – information technology', 'b.tech - information technology'], maxYears: 4 },
  { id: 'dept-ece', code: 'ECE', name: 'Electronics and Communication Engineering', hodId: 'staff-hod-ece', hodName: 'Dr. R. Vijayakumar', regCodes: ['106'], aliases: ['ece', 'b.e – electronics and communication engineering', 'b.e - electronics and communication engineering'], maxYears: 4 },
  { id: 'dept-eee', code: 'EEE', name: 'Electrical and Electronics Engineering', regCodes: ['105'], aliases: ['eee', 'b.e – electrical and electronics engineering'], maxYears: 4 },
  { id: 'dept-eie', code: 'EIE', name: 'Electronics and Instrumentation Engineering', regCodes: ['107'], aliases: ['eie', 'b.e – electronics and instrumentation engineering'], maxYears: 4 },
  { id: 'dept-aiml', code: 'AIML', name: 'CSE (Artificial Intelligence and Machine Learning)', regCodes: ['148'], aliases: ['aiml', 'b.e – cse(artificial intelligence and machine learning)'], maxYears: 4 },
  { id: 'dept-csbs', code: 'CSBS', name: 'Computer Science and Business Systems', regCodes: ['244'], aliases: ['csbs', 'b.tech – computer science & business systems'], maxYears: 4 },
  { id: 'dept-cce', code: 'CCE', name: 'Computer and Communication Engineering', regCodes: ['118'], aliases: ['cce', 'b.e – computer and communication engineering'], maxYears: 4 },
  { id: 'dept-mech', code: 'MECH', name: 'Mechanical Engineering', regCodes: ['114'], aliases: ['mech', 'b.e – mechanical engineering'], maxYears: 4 },
  { id: 'dept-civil', code: 'CIVIL', name: 'Civil Engineering', regCodes: ['103'], aliases: ['civil', 'b.e – civil engineering'], maxYears: 4 },
  { id: 'dept-aero', code: 'AERO', name: 'Aeronautical Engineering', regCodes: ['101'], aliases: ['aero', 'b.e – aeronautical engineering'], maxYears: 4 },
  { id: 'dept-ra', code: 'RA', name: 'Robotics and Automation', regCodes: ['125'], aliases: ['ra', 'b.e – robotics and automation'], maxYears: 4 },
  { id: 'dept-textile', code: 'TEXTILE', name: 'Textile Technology', regCodes: ['212'], aliases: ['textile', 'b.tech textile department'], maxYears: 4 },
  { id: 'dept-me-cse', code: 'ME-CSE', name: 'M.E - Computer Science and Engineering', regCodes: ['405'], aliases: ['me-cse', 'm.e – computer science and engineering'], maxYears: 2 },
  { id: 'dept-me-struct', code: 'ME-STRUCT', name: 'M.E - Structural Engineering', regCodes: ['413'], aliases: ['me-struct', 'm.e – structural engineering'], maxYears: 2 },
  { id: 'dept-mtech-txt', code: 'MTECH-TXT', name: 'M.Tech - Textile Technology', regCodes: ['502'], aliases: ['mtech-txt', 'm.tech – textile technology'], maxYears: 2 },
  { id: 'dept-mca', code: 'MCA', name: 'Master of Computer Applications', regCodes: ['622'], aliases: ['mca', 'mca – master of computer applications'], maxYears: 2 },
];

const REG_CODE_TO_DEPT = {};
for (const d of DEPARTMENT_CATALOG) {
  for (const rc of d.regCodes) REG_CODE_TO_DEPT[rc] = d;
}

const YEAR_ROMAN = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };
const BATCH_TO_YEAR = { '26': 1, '25': 2, '24': 3, '23': 4 };

const CC_STAFF_PRESETS = {
  'cls-3-cse-a': { id: 'staff-01', name: 'Prof. S. Karthikeyan' },
  'cls-3-cse-b': { id: 'staff-02', name: 'Dr. P. Priya' },
  'cls-4-cse-a': { id: 'staff-03', name: 'Prof. M. Suresh' },
  'cls-2-cse-a': { id: 'staff-04', name: 'Prof. A. Divya' },
};

const STAFF_POOL = [
  { id: 'staff-01', name: 'Prof. S. Karthikeyan' },
  { id: 'staff-02', name: 'Dr. P. Priya' },
  { id: 'staff-03', name: 'Prof. M. Suresh' },
  { id: 'staff-04', name: 'Prof. A. Divya' },
  { id: 'staff-05', name: 'Prof. V. Anitha' },
];

function cleanPhone(val) {
  if (val === null || val === undefined) return '';
  const str = String(val).trim();
  if (!str) return '';
  if (/^\d+(\.\d+)?[eE][+-]?\d+$/.test(str)) {
    const num = Number(str);
    if (!Number.isNaN(num)) return String(Math.round(num));
  }
  return str.replace(/\s+/g, '');
}

function findDeptByForm(val) {
  const norm = String(val || '').trim().toLowerCase();
  return DEPARTMENT_CATALOG.find(
    d => d.code.toLowerCase() === norm || d.name.toLowerCase() === norm || d.aliases.includes(norm)
  ) || DEPARTMENT_CATALOG[0];
}

const wb = XLSX.readFile(path.join(ROOT, 'student_details.xlsx'));
const rows = XLSX.utils.sheet_to_json(wb.Sheets['Form responses 1'], { defval: '' });

// Track emails that have a valid 12-digit regNo so malformed duplicates for the same email are dropped
const emailsWithValidReg = new Set();
for (const r of rows) {
  const reg = String(r['3. Registration Number'] || '').trim().toUpperCase();
  const em = String(r['Email address'] || '').trim().toLowerCase();
  if (em && /^1108(2[3-6])(\d{3})\d{3}$/.test(reg)) {
    emailsWithValidReg.add(em);
  }
}

const dedupedByKey = new Map();
for (const r of rows) {
  const reg = String(r['3. Registration Number'] || '').trim().toUpperCase();
  const name = String(r['4. Name'] || '').trim();
  const em = String(r['Email address'] || '').trim().toLowerCase();
  if (!name && !reg) continue;

  const isStandard = /^1108(2[3-6])(\d{3})\d{3}$/.test(reg);
  // Skip malformed duplicate if this student already submitted a valid 12-digit regNo
  if (!isStandard && em && emailsWithValidReg.has(em)) {
    continue;
  }

  const key = isStandard ? `REG:${reg}` : (em ? `EMAIL:${em}` : `RAW:${reg}:${name.toLowerCase()}`);
  dedupedByKey.set(key, r);
}

const students = [];
const classMap = new Map();

// Pre-seed the 4 core CSE classes so order & CC assignments remain canonical
const coreClasses = [
  { year: 3, dept: DEPARTMENT_CATALOG[0], section: 'A' },
  { year: 3, dept: DEPARTMENT_CATALOG[0], section: 'B' },
  { year: 4, dept: DEPARTMENT_CATALOG[0], section: 'A' },
  { year: 2, dept: DEPARTMENT_CATALOG[0], section: 'A' },
];
for (const cc of coreClasses) {
  const id = `cls-${cc.year}-${cc.dept.code.toLowerCase()}-${cc.section.toLowerCase()}`;
  const preset = CC_STAFF_PRESETS[id];
  classMap.set(id, {
    id,
    name: `${YEAR_ROMAN[cc.year]} ${cc.dept.code} ${cc.section}`,
    departmentId: cc.dept.id,
    departmentCode: cc.dept.code,
    year: cc.year,
    section: cc.section,
    semester: cc.year * 2 - 1,
    academicYearId: 'ay-2026-2027',
    academicYearName: '2026-2027',
    permanentCcStaffId: preset.id,
    permanentCcStaffName: preset.name,
    studentCount: 0,
    isActive: true,
  });
}

let staffIdx = 0;
for (const r of dedupedByKey.values()) {
  const rawReg = String(r['3. Registration Number'] || '').trim().toUpperCase();
  const name = String(r['4. Name'] || '').trim();
  const em = String(r['Email address'] || '').trim();
  const formDept = findDeptByForm(r['1. Department']);
  const secRaw = String(r['2. Section'] || 'A').trim().toUpperCase().replace(/[^A-Z0-9]/g, '') || 'A';
  const ayMatch = String(r['Academic Year'] || '').match(/([1-4])/);

  const m = rawReg.match(/^1108(2[3-6])(\d{3})(\d{3})$/);
  const dept = (m && REG_CODE_TO_DEPT[m[2]]) || formDept;
  const rawYear = m ? BATCH_TO_YEAR[m[1]] : (ayMatch ? Number(ayMatch[1]) : 1);
  const year = Math.min(rawYear, dept.maxYears);

  const classId = `cls-${year}-${dept.code.toLowerCase()}-${secRaw.toLowerCase()}`;
  const className = `${YEAR_ROMAN[year]} ${dept.code} ${secRaw}`;

  if (!classMap.has(classId)) {
    const ccStaff = CC_STAFF_PRESETS[classId] || STAFF_POOL[staffIdx++ % STAFF_POOL.length];
    classMap.set(classId, {
      id: classId,
      name: className,
      departmentId: dept.id,
      departmentCode: dept.code,
      year,
      section: secRaw,
      semester: year * 2 - 1,
      academicYearId: 'ay-2026-2027',
      academicYearName: '2026-2027',
      permanentCcStaffId: ccStaff.id,
      permanentCcStaffName: ccStaff.name,
      studentCount: 0,
      isActive: true,
    });
  }

  const cls = classMap.get(classId);
  cls.studentCount += 1;

  const regNo = rawReg || `JEC-${dept.code}-${year}${secRaw}-${students.length + 1}`;
  const phone = cleanPhone(r['6. Student Phone number ']);
  const parentPhone = cleanPhone(r['5. Parent Phone Number']);
  const address = String(r['7. Address'] || '').trim();

  students.push({
    id: `stud-${regNo}`,
    regNo,
    name,
    email: em || `${regNo.toLowerCase()}@college.edu`,
    departmentId: dept.id,
    departmentCode: dept.code,
    classId: cls.id,
    className: cls.name,
    year,
    section: secRaw,
    ...(phone ? { phone } : {}),
    ...(parentPhone ? { parentPhone } : {}),
    ...(address ? { address } : {}),
  });
}

// Sort classes by department (CSE first, then IT, then others), year, section
const classes = Array.from(classMap.values()).sort((a, b) => {
  if (a.departmentCode === 'CSE' && b.departmentCode !== 'CSE') return -1;
  if (b.departmentCode === 'CSE' && a.departmentCode !== 'CSE') return 1;
  if (a.departmentCode !== b.departmentCode) return a.departmentCode.localeCompare(b.departmentCode);
  if (a.year !== b.year) return a.year - b.year;
  return a.section.localeCompare(b.section);
});

// Sort students by year, departmentCode, section, regNo
students.sort((a, b) => {
  if (a.departmentCode === 'CSE' && b.departmentCode !== 'CSE') return -1;
  if (b.departmentCode === 'CSE' && a.departmentCode !== 'CSE') return 1;
  if (a.year !== b.year) return a.year - b.year;
  if (a.departmentCode !== b.departmentCode) return a.departmentCode.localeCompare(b.departmentCode);
  if (a.section !== b.section) return a.section.localeCompare(b.section);
  return a.regNo.localeCompare(b.regNo);
});

const departments = DEPARTMENT_CATALOG.map(({ id, code, name, hodId, hodName }) => ({
  id,
  code,
  name,
  ...(hodId ? { hodId, hodName } : {}),
}));

const outContent = `// Auto-generated from student_details.xlsx via scripts/generate-student-seed.mjs
import { ClassModel, Department, Student } from '../types';

export const EXCEL_DEPARTMENTS: Department[] = ${JSON.stringify(departments, null, 2)};

export const EXCEL_CLASSES: ClassModel[] = ${JSON.stringify(classes, null, 2)};

export const EXCEL_STUDENTS: Student[] = ${JSON.stringify(students, null, 2)};
`;

fs.writeFileSync(path.join(ROOT, 'src/data/excelSeedData.ts'), outContent, 'utf8');

const yearTotals = { 1: 0, 2: 0, 3: 0, 4: 0 };
for (const s of students) yearTotals[s.year] = (yearTotals[s.year] || 0) + 1;
console.log(`Generated src/data/excelSeedData.ts:`);
console.log(`- Departments: ${departments.length}`);
console.log(`- Classes: ${classes.length}`);
console.log(`- Students: ${students.length}`, yearTotals);

import type { AcademicYear, ClassModel, Department, Student } from '../types';

export interface DepartmentDefinition {
  id: string;
  code: string;
  name: string;
  regCodes: string[];
  aliases: string[];
  maxYears: number;
}

export const DEPARTMENT_CATALOG: DepartmentDefinition[] = [
  {
    id: 'dept-cse',
    code: 'CSE',
    name: 'Computer Science and Engineering',
    regCodes: ['104'],
    aliases: ['cse', 'b.e – computer science and engineering', 'b.e - computer science and engineering', 'computer science and engineering', 'computer science & engineering'],
    maxYears: 4,
  },
  {
    id: 'dept-it',
    code: 'IT',
    name: 'Information Technology',
    regCodes: ['205'],
    aliases: ['it', 'b.tech – information technology', 'b.tech - information technology', 'information technology'],
    maxYears: 4,
  },
  {
    id: 'dept-ece',
    code: 'ECE',
    name: 'Electronics and Communication Engineering',
    regCodes: ['106'],
    aliases: ['ece', 'b.e – electronics and communication engineering', 'b.e - electronics and communication engineering', 'electronics and communication engineering'],
    maxYears: 4,
  },
  {
    id: 'dept-eee',
    code: 'EEE',
    name: 'Electrical and Electronics Engineering',
    regCodes: ['105'],
    aliases: ['eee', 'b.e – electrical and electronics engineering', 'b.e - electrical and electronics engineering', 'electrical and electronics engineering'],
    maxYears: 4,
  },
  {
    id: 'dept-eie',
    code: 'EIE',
    name: 'Electronics and Instrumentation Engineering',
    regCodes: ['107'],
    aliases: ['eie', 'b.e – electronics and instrumentation engineering', 'b.e - electronics and instrumentation engineering', 'electronics and instrumentation engineering'],
    maxYears: 4,
  },
  {
    id: 'dept-aiml',
    code: 'AIML',
    name: 'CSE (Artificial Intelligence and Machine Learning)',
    regCodes: ['148'],
    aliases: ['aiml', 'ai&ml', 'b.e – cse(artificial intelligence and machine learning)', 'b.e - cse(artificial intelligence and machine learning)', 'artificial intelligence and machine learning'],
    maxYears: 4,
  },
  {
    id: 'dept-csbs',
    code: 'CSBS',
    name: 'Computer Science and Business Systems',
    regCodes: ['244'],
    aliases: ['csbs', 'b.tech – computer science & business systems', 'b.tech - computer science & business systems', 'computer science & business systems', 'computer science and business systems'],
    maxYears: 4,
  },
  {
    id: 'dept-cce',
    code: 'CCE',
    name: 'Computer and Communication Engineering',
    regCodes: ['118'],
    aliases: ['cce', 'b.e – computer and communication engineering', 'b.e - computer and communication engineering', 'computer and communication engineering'],
    maxYears: 4,
  },
  {
    id: 'dept-mech',
    code: 'MECH',
    name: 'Mechanical Engineering',
    regCodes: ['114'],
    aliases: ['mech', 'b.e – mechanical engineering', 'b.e - mechanical engineering', 'mechanical engineering'],
    maxYears: 4,
  },
  {
    id: 'dept-civil',
    code: 'CIVIL',
    name: 'Civil Engineering',
    regCodes: ['103'],
    aliases: ['civil', 'b.e – civil engineering', 'b.e - civil engineering', 'civil engineering'],
    maxYears: 4,
  },
  {
    id: 'dept-aero',
    code: 'AERO',
    name: 'Aeronautical Engineering',
    regCodes: ['101'],
    aliases: ['aero', 'b.e – aeronautical engineering', 'b.e - aeronautical engineering', 'aeronautical engineering'],
    maxYears: 4,
  },
  {
    id: 'dept-ra',
    code: 'RA',
    name: 'Robotics and Automation',
    regCodes: ['125'],
    aliases: ['ra', 'b.e – robotics and automation', 'b.e - robotics and automation', 'robotics and automation'],
    maxYears: 4,
  },
  {
    id: 'dept-textile',
    code: 'TEXTILE',
    name: 'Textile Technology',
    regCodes: ['212'],
    aliases: ['textile', 'b.tech textile department', 'textile technology', 'b.tech – textile technology'],
    maxYears: 4,
  },
  {
    id: 'dept-me-cse',
    code: 'ME-CSE',
    name: 'M.E - Computer Science and Engineering',
    regCodes: ['405'],
    aliases: ['me-cse', 'm.e – computer science and engineering', 'm.e - computer science and engineering'],
    maxYears: 2,
  },
  {
    id: 'dept-me-struct',
    code: 'ME-STRUCT',
    name: 'M.E - Structural Engineering',
    regCodes: ['413'],
    aliases: ['me-struct', 'm.e – structural engineering', 'm.e - structural engineering', 'structural engineering'],
    maxYears: 2,
  },
  {
    id: 'dept-mtech-txt',
    code: 'MTECH-TXT',
    name: 'M.Tech - Textile Technology',
    regCodes: ['502'],
    aliases: ['mtech-txt', 'm.tech – textile technology', 'm.tech - textile technology'],
    maxYears: 2,
  },
  {
    id: 'dept-mca',
    code: 'MCA',
    name: 'Master of Computer Applications',
    regCodes: ['622'],
    aliases: ['mca', 'mca – master of computer applications', 'mca - master of computer applications', 'master of computer applications'],
    maxYears: 2,
  },
];

export const YEAR_ROMAN: Record<number, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
};

const REG_CODE_TO_DEPT: Record<string, DepartmentDefinition> = {};
DEPARTMENT_CATALOG.forEach(def => {
  def.regCodes.forEach(rc => {
    REG_CODE_TO_DEPT[rc] = def;
  });
});

export function cleanPhoneNumber(val: unknown): string {
  if (val === null || val === undefined) return '';
  const str = String(val).trim();
  if (!str) return '';
  // Handle Excel scientific notation like "9.342238936E9"
  if (/^\d+(\.\d+)?[eE][+-]?\d+$/.test(str)) {
    const num = Number(str);
    if (!Number.isNaN(num)) return String(Math.round(num));
  }
  return str.replace(/\s+/g, '');
}

export function normalizeSection(sectionInput?: string): string {
  const raw = String(sectionInput || 'A').trim().toUpperCase();
  if (!raw) return 'A';
  const parts = raw.split(/\s+/);
  const last = parts[parts.length - 1].replace(/[^A-Z0-9]/g, '');
  return last || 'A';
}

export function parseAcademicYearNumber(input?: string | number): number | null {
  if (typeof input === 'number' && input >= 1 && input <= 4) return input;
  const raw = String(input || '').trim().toUpperCase();
  if (!raw) return null;
  const digitMatch = raw.match(/\b([1-4])\b/) || raw.match(/^([1-4])\s*YEAR/);
  if (digitMatch) return Number(digitMatch[1]);
  if (raw.startsWith('IV')) return 4;
  if (raw.startsWith('III')) return 3;
  if (raw.startsWith('II')) return 2;
  if (raw.startsWith('I')) return 1;
  return null;
}

export function getActiveBatchStartYY(activeAcademicYear?: AcademicYear | string): number {
  const name = typeof activeAcademicYear === 'string'
    ? activeAcademicYear
    : (activeAcademicYear?.name || '2026-2027');
  const m = name.match(/(\d{4})/);
  if (m) {
    return Number(m[1]) % 100;
  }
  return 26;
}

export interface ParsedRegisterInfo {
  regNo: string;
  isStandardFormat: boolean;
  batchYY?: number;
  batchYear?: number;
  derivedYear?: number;
  deptRegCode?: string;
  derivedDepartment?: DepartmentDefinition;
  rollSuffix?: string;
}

/**
 * Parses a JEC / Anna University registration number (`1108[YY][DDD][RRR]`).
 * Example: `110824104031` -> batch 2024 (3rd Year in 2026-2027), dept code `104` (CSE), roll `031`.
 */
export function parseRegisterNumber(
  regNo: string,
  activeAcademicYear?: AcademicYear | string
): ParsedRegisterInfo {
  const clean = String(regNo || '').trim().toUpperCase();
  const match = clean.match(/^1108(\d{2})(\d{3})(\d{3})$/);
  if (!match) {
    return { regNo: clean, isStandardFormat: false };
  }

  const batchYY = Number(match[1]);
  const deptRegCode = match[2];
  const rollSuffix = match[3];
  const baseYY = getActiveBatchStartYY(activeAcademicYear);
  const rawYear = baseYY - batchYY + 1;
  const derivedDepartment = REG_CODE_TO_DEPT[deptRegCode];
  const maxYears = derivedDepartment?.maxYears || 4;
  const derivedYear = rawYear >= 1 && rawYear <= maxYears ? rawYear : undefined;

  return {
    regNo: clean,
    isStandardFormat: true,
    batchYY,
    batchYear: 2000 + batchYY,
    derivedYear,
    deptRegCode,
    derivedDepartment,
    rollSuffix,
  };
}

export function findDepartmentByInput(
  departmentInput?: string,
  existingDepartments: Department[] = []
): DepartmentDefinition | null {
  const raw = String(departmentInput || '').trim().toLowerCase();
  if (!raw) return null;

  // Exact match against catalog code or alias
  const normalized = raw.replace(/[–—]/g, '–').replace(/\s+/g, ' ');
  for (const def of DEPARTMENT_CATALOG) {
    if (
      def.code.toLowerCase() === normalized ||
      def.name.toLowerCase() === normalized ||
      def.aliases.some(a => a === normalized)
    ) {
      return def;
    }
  }

  // Match against existing custom departments
  const existing = existingDepartments.find(
    d => d.code.toLowerCase() === normalized || d.name.toLowerCase() === normalized
  );
  if (existing) {
    return {
      id: existing.id,
      code: existing.code,
      name: existing.name,
      regCodes: [],
      aliases: [],
      maxYears: 4,
    };
  }

  return null;
}

export function getCanonicalClassId(year: number, departmentCode: string, section: string): string {
  return `cls-${year}-${departmentCode.toLowerCase()}-${section.toLowerCase()}`;
}

export function getCanonicalClassName(year: number, departmentCode: string, section: string): string {
  const roman = YEAR_ROMAN[year] || String(year);
  return `${roman} ${departmentCode.toUpperCase()} ${section.toUpperCase()}`;
}

export function getDefaultSemesterForYear(year: number): number {
  const clamped = Math.max(1, Math.min(4, year));
  return clamped * 2 - 1;
}

export interface StudentMappingInput {
  regNo: string;
  name: string;
  email?: string;
  departmentInput?: string;
  academicYearInput?: string | number;
  sectionInput?: string;
  phone?: string;
  parentPhone?: string;
  address?: string;
}

export interface ResolvedStudentMapping {
  student: Student;
  department: Department;
  classModel: ClassModel;
  parsed: ParsedRegisterInfo;
  yearSource: 'REGISTER_NO' | 'ACADEMIC_YEAR_INPUT' | 'DEFAULT';
  departmentSource: 'REGISTER_NO' | 'DEPARTMENT_INPUT' | 'DEFAULT';
}

/**
 * Resolves a student record to its exact Department, Year (1..4), Section, and ClassModel.
 * Register number (`1108[YY][DDD][RRR]`) takes priority for Year and Department when valid,
 * falling back cleanly to explicit inputs so neither existing nor newly registered students
 * are ever mixed across years.
 */
export function resolveStudentMapping(
  input: StudentMappingInput,
  existingDepartments: Department[],
  existingClasses: ClassModel[],
  activeAcademicYear?: AcademicYear
): ResolvedStudentMapping {
  const parsed = parseRegisterNumber(input.regNo, activeAcademicYear);
  const inputDept = findDepartmentByInput(input.departmentInput, existingDepartments);

  let deptDef: DepartmentDefinition;
  let departmentSource: ResolvedStudentMapping['departmentSource'];
  if (parsed.derivedDepartment) {
    deptDef = parsed.derivedDepartment;
    departmentSource = 'REGISTER_NO';
  } else if (inputDept) {
    deptDef = inputDept;
    departmentSource = 'DEPARTMENT_INPUT';
  } else {
    deptDef = DEPARTMENT_CATALOG[0]; // CSE fallback
    departmentSource = 'DEFAULT';
  }

  const inputYear = parseAcademicYearNumber(input.academicYearInput);
  let year: number;
  let yearSource: ResolvedStudentMapping['yearSource'];
  if (parsed.derivedYear) {
    year = parsed.derivedYear;
    yearSource = 'REGISTER_NO';
  } else if (inputYear) {
    year = Math.min(inputYear, deptDef.maxYears);
    yearSource = 'ACADEMIC_YEAR_INPUT';
  } else {
    year = 1;
    yearSource = 'DEFAULT';
  }

  const section = normalizeSection(input.sectionInput);

  // Match or build Department
  const existingDept = existingDepartments.find(
    d => d.code.toUpperCase() === deptDef.code.toUpperCase() || d.id === deptDef.id
  );
  const department: Department = existingDept || {
    id: deptDef.id,
    code: deptDef.code,
    name: deptDef.name,
  };

  // Match existing class by (departmentCode, year, section) or canonical ID
  const canonicalClassId = getCanonicalClassId(year, department.code, section);
  const canonicalClassName = getCanonicalClassName(year, department.code, section);
  const existingClass = existingClasses.find(
    c =>
      c.id === canonicalClassId ||
      (c.departmentCode.toUpperCase() === department.code.toUpperCase() &&
        c.year === year &&
        c.section.toUpperCase() === section)
  );

  const ayId = activeAcademicYear?.id || 'ay-2026-2027';
  const ayName = activeAcademicYear?.name || '2026-2027';

  const classModel: ClassModel = existingClass || {
    id: canonicalClassId,
    name: canonicalClassName,
    departmentId: department.id,
    departmentCode: department.code,
    year,
    section,
    semester: getDefaultSemesterForYear(year),
    academicYearId: ayId,
    academicYearName: ayName,
    permanentCcStaffId: 'staff-01',
    permanentCcStaffName: 'Prof. S. Karthikeyan',
    studentCount: 0,
    isActive: true,
  };

  const cleanReg = parsed.regNo || String(input.regNo).trim();
  const cleanName = String(input.name || '').trim();
  const cleanEmail = String(input.email || '').trim() || `${cleanReg.toLowerCase()}@college.edu`;
  const cleanPhone = cleanPhoneNumber(input.phone);
  const cleanParentPhone = cleanPhoneNumber(input.parentPhone);

  const student: Student = {
    id: `stud-${cleanReg}`,
    regNo: cleanReg,
    name: cleanName,
    email: cleanEmail,
    departmentId: department.id,
    departmentCode: department.code,
    classId: classModel.id,
    className: classModel.name,
    year,
    section,
    ...(cleanPhone ? { phone: cleanPhone } : {}),
    ...(cleanParentPhone ? { parentPhone: cleanParentPhone } : {}),
    ...(input.address ? { address: String(input.address).trim() } : {}),
  };

  return {
    student,
    department,
    classModel,
    parsed,
    yearSource,
    departmentSource,
  };
}

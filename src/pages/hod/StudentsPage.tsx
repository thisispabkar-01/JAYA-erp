import React, { useMemo, useState } from 'react';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import {
  Search,
  Download,
  Upload,
  Plus,
  CheckCircle2,
  AlertCircle,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Student } from '../../types';
import { StudentMappingInput } from '../../utils/studentMapper';
import * as XLSX from 'xlsx';

const PAGE_SIZE = 50;

const YEAR_LABELS: Record<number, string> = {
  1: '1st Year',
  2: '2nd Year',
  3: '3rd Year',
  4: '4th Year',
};

export const StudentsPage: React.FC = () => {
  const { user } = useAuth();
  const isPrincipal = user?.role === 'PRINCIPAL';
  const [refreshTick, setRefreshTick] = useState(0);

  const [selectedYear, setSelectedYear] = useState<string>('ALL');
  const [selectedDept, setSelectedDept] = useState<string>(
    isPrincipal ? 'ALL' : user?.departmentCode || 'CSE'
  );
  const [selectedClassId, setSelectedClassId] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const deptScope = isPrincipal ? 'ALL' : user?.departmentCode || 'CSE';
  const students = useMemo(
    () => (deptScope === 'ALL' ? dbService.getStudents() : dbService.getStudents(undefined, deptScope)),
    [deptScope, refreshTick]
  );
  const classes = useMemo(
    () => (deptScope === 'ALL' ? dbService.getClasses() : dbService.getClasses(deptScope)),
    [deptScope, refreshTick]
  );
  const departments = useMemo(() => dbService.getDepartments(), [refreshTick]);

  // Register Student Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [regNoInput, setRegNoInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [sectionInput, setSectionInput] = useState('A');
  const [phoneInput, setPhoneInput] = useState('');
  const [deptOverride, setDeptOverride] = useState(isPrincipal ? '' : user?.departmentCode || '');
  const [yearOverride, setYearOverride] = useState('');

  const yearCounts = useMemo(() => {
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
    students.forEach(s => {
      if (counts[s.year] !== undefined) counts[s.year] += 1;
    });
    return counts;
  }, [students]);

  const availableClasses = useMemo(() => {
    return classes.filter(c => {
      if (selectedYear !== 'ALL' && c.year !== Number(selectedYear)) return false;
      if (selectedDept !== 'ALL' && c.departmentCode !== selectedDept) return false;
      return true;
    });
  }, [classes, selectedYear, selectedDept]);

  const filteredStudents = useMemo(() => {
    return students.filter(st => {
      if (selectedYear !== 'ALL' && st.year !== Number(selectedYear)) return false;
      if (selectedDept !== 'ALL' && st.departmentCode !== selectedDept) return false;
      if (selectedClassId !== 'ALL' && st.classId !== selectedClassId) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          st.name.toLowerCase().includes(q) ||
          st.regNo.toLowerCase().includes(q) ||
          st.email.toLowerCase().includes(q) ||
          st.className.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [students, selectedYear, selectedDept, selectedClassId, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedStudents = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredStudents.slice(start, start + PAGE_SIZE);
  }, [filteredStudents, safePage]);

  const liveMappingPreview = useMemo(() => {
    if (!regNoInput.trim() && !deptOverride && !yearOverride) return null;
    return dbService.previewStudentMapping({
      regNo: regNoInput,
      name: nameInput || 'New Student',
      email: emailInput,
      departmentInput: deptOverride || undefined,
      academicYearInput: yearOverride || undefined,
      sectionInput,
      phone: phoneInput,
    });
  }, [regNoInput, nameInput, emailInput, deptOverride, yearOverride, sectionInput, phoneInput]);

  const handleYearChange = (val: string) => {
    setSelectedYear(val);
    setSelectedClassId('ALL');
    setCurrentPage(1);
  };

  const handleDeptChange = (val: string) => {
    setSelectedDept(val);
    setSelectedClassId('ALL');
    setCurrentPage(1);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isPrincipal && user.departmentCode) {
      const preview = dbService.previewStudentMapping({
        regNo: regNoInput.trim(),
        name: nameInput.trim(),
        departmentInput: deptOverride || user.departmentCode,
      });
      if (preview.student.departmentCode !== user.departmentCode) {
        setErrorMsg(`Access restricted: As ${user.departmentCode} HOD, you can only register ${user.departmentCode} students.`);
        return;
      }
    }

    const res = dbService.registerStudent(
      {
        regNo: regNoInput.trim(),
        name: nameInput.trim(),
        email: emailInput.trim() || undefined,
        departmentInput: deptOverride || undefined,
        academicYearInput: yearOverride || undefined,
        sectionInput: sectionInput.trim() || 'A',
        phone: phoneInput.trim() || undefined,
      },
      { id: user.id, name: user.name, role: user.role }
    );

    if (!res.success) {
      setErrorMsg(res.message);
      return;
    }

    setSuccessMsg(
      `${res.message}${res.createdClass ? ` (New class "${res.classModel?.name}" automatically created)` : ''}`
    );
    setShowAddModal(false);
    setRegNoInput('');
    setNameInput('');
    setEmailInput('');
    setSectionInput('A');
    setPhoneInput('');
    setDeptOverride(isPrincipal ? '' : user?.departmentCode || '');
    setYearOverride('');
    setSelectedStudent(res.student || null);
    setRefreshTick(t => t + 1);
  };

  const handleExportExcel = () => {
    const data = filteredStudents.map((s, idx) => ({
      'S.No': idx + 1,
      'Registration Number': s.regNo,
      'Student Name': s.name,
      'Year': YEAR_LABELS[s.year] || `Year ${s.year}`,
      'Department': s.departmentCode,
      'Section': s.section,
      'Class': s.className,
      'Email': s.email,
      'Phone': s.phone || 'N/A',
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    XLSX.writeFile(
      wb,
      `JEC_Students_${selectedYear === 'ALL' ? 'AllYears' : `Year${selectedYear}`}_${Date.now()}.xlsx`
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setErrorMsg(null);
    setSuccessMsg(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const rows: Record<string, unknown>[] = XLSX.utils.sheet_to_json(ws, { defval: '' });

        const mappedInputs: StudentMappingInput[] = [];
        rows.forEach(r => {
          const regNo = String(
            r['Registration Number'] ||
              r['3. Registration Number'] ||
              r['Register Number'] ||
              r['reg_no'] ||
              r['regNo'] ||
              ''
          ).trim();
          const name = String(
            r['Student Name'] || r['4. Name'] || r['Name'] || r['name'] || ''
          ).trim();
          const email = String(r['Email'] || r['Email address'] || r['email'] || '').trim();
          const departmentInput = String(
            r['1. Department'] || r['Department'] || r['department'] || ''
          ).trim();
          const academicYearInput = String(
            r['Academic Year'] || r['Year'] || r['year'] || ''
          ).trim();
          const sectionInputRow = String(
            r['2. Section'] || r['Section'] || r['section'] || ''
          ).trim();
          const phone = String(
            r['6. Student Phone number '] ||
              r['6. Student Phone number'] ||
              r['Student Phone number'] ||
              r['Phone'] ||
              r['phone'] ||
              ''
          ).trim();
          const parentPhone = String(
            r['5. Parent Phone Number'] || r['Parent Phone'] || ''
          ).trim();
          const address = String(r['7. Address'] || r['Address'] || '').trim();

          if (regNo && name) {
            mappedInputs.push({
              regNo,
              name,
              email: email || undefined,
              departmentInput: departmentInput || undefined,
              academicYearInput: academicYearInput || undefined,
              sectionInput: sectionInputRow || undefined,
              phone: phone || undefined,
              parentPhone: parentPhone || undefined,
              address: address || undefined,
            });
          }
        });

        if (mappedInputs.length === 0) {
          setErrorMsg('No valid student rows found. Expected columns: Registration Number, Student Name.');
          return;
        }

        const res = dbService.importStudents(mappedInputs, {
          id: user.id,
          name: user.name,
          role: user.role,
        });
        const newClassNote =
          res.createdClasses.length > 0
            ? ` Auto-created classes: ${res.createdClasses.join(', ')}.`
            : '';
        setSuccessMsg(
          `Import complete! ${res.imported} new student(s) mapped & imported. ${res.duplicates} duplicate(s) ignored.${newClassNote}`
        );
        setRefreshTick(t => t + 1);
      } catch (err: any) {
        setErrorMsg(`Failed to process Excel file: ${err.message}`);
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header matching 35-Super-admin-Students-and-faculty.png */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B2A23]">
            {isPrincipal ? 'Students & roster (All Departments)' : `${user?.departmentCode || 'Department'} Students & roster`}
          </h1>
          <p className="text-xs text-[#647068] mt-1">
            {students.length} enrolled · Years 1–4 mapped cleanly · automatic Register Number routing
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="px-3.5 py-2 rounded-xl bg-white border border-[#DCD4C1] hover:bg-[#EFE9DC] text-[#1B2A23] font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Import Excel</span>
            <input type="file" accept=".xlsx, .xls, .csv" onChange={handleFileUpload} className="hidden" />
          </label>
          <button
            onClick={handleExportExcel}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#DCD4C1] hover:bg-[#EFE9DC] text-[#1B2A23] font-semibold text-xs transition flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-[#E5A93C] hover:bg-[#D69A2D] text-[#1B2A23] font-bold text-xs transition flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Register student</span>
          </button>
        </div>
      </div>

      {/* Year Summary Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => handleYearChange('ALL')}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition ${
            selectedYear === 'ALL'
              ? 'bg-[#15362B] text-white border-[#15362B]'
              : 'bg-white text-[#1B2A23] border-[#DCD4C1] hover:bg-[#EFE9DC]'
          }`}
        >
          ALL ({students.length})
        </button>

        {[1, 2, 3, 4].map(yr => (
          <button
            key={yr}
            onClick={() => handleYearChange(String(yr))}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition ${
              selectedYear === String(yr)
                ? 'bg-[#15362B] text-white border-[#15362B]'
                : 'bg-white text-[#1B2A23] border-[#DCD4C1] hover:bg-[#EFE9DC]'
            }`}
          >
            {YEAR_LABELS[yr]} ({yearCounts[yr]})
          </button>
        ))}
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-[#DCF0E6] border border-[#BBDCCB] text-[#1A5E48] text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span className="font-medium">{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-[#F9E4E2] border border-[#EBC0BC] text-[#9E2A2B] text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span className="font-medium">{errorMsg}</span>
        </div>
      )}

      {/* Search & Department/Class Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-[#7A847D]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search name, register number, email, or class"
            className="w-full text-xs border border-[#DCD4C1] rounded-xl pl-10 pr-3 py-2.5 bg-white text-[#1B2A23]"
          />
        </div>

        {isPrincipal && (
          <select
            value={selectedDept}
            onChange={(e) => handleDeptChange(e.target.value)}
            className="text-xs font-semibold border border-[#DCD4C1] rounded-xl px-3.5 py-2.5 bg-white text-[#1B2A23]"
          >
            <option value="ALL">All Departments ({departments.length})</option>
            {departments.map(d => (
              <option key={d.id} value={d.code}>
                {d.code} — {d.name}
              </option>
            ))}
          </select>
        )}

        <select
          value={selectedClassId}
          onChange={(e) => {
            setSelectedClassId(e.target.value);
            setCurrentPage(1);
          }}
          className="text-xs font-semibold border border-[#DCD4C1] rounded-xl px-3.5 py-2.5 bg-white text-[#1B2A23]"
        >
          <option value="ALL">All Classes ({availableClasses.length})</option>
          {availableClasses.map(c => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.studentCount ?? 0})
            </option>
          ))}
        </select>
      </div>

      {/* Main Split: Table + Optional Selected Student Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <div className={`${selectedStudent ? 'lg:col-span-2' : 'lg:col-span-3'} erp-card overflow-hidden`}>
          <div className="px-4 py-3 border-b border-[#EFE9DC] bg-[#FCFBF8] flex items-center justify-between text-xs">
            <span className="font-bold text-[#1B2A23]">Enrolled students</span>
            <span className="text-[#647068]">
              {filteredStudents.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filteredStudents.length)} of {filteredStudents.length}
            </span>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-xs text-left min-w-[680px]">
              <thead className="text-[11px] text-[#647068] uppercase tracking-wider border-b border-[#EFE9DC] bg-[#FCFBF8]">
                <tr>
                  <th className="py-2.5 px-3">Register No</th>
                  <th className="py-2.5 px-3">Name</th>
                  <th className="py-2.5 px-3">Year</th>
                  <th className="py-2.5 px-3">Class</th>
                  <th className="py-2.5 px-3">Phone</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE9DC]">
                {paginatedStudents.map(st => (
                  <tr
                    key={st.id}
                    onClick={() => setSelectedStudent(st)}
                    className={`cursor-pointer transition ${
                      selectedStudent?.id === st.id ? 'bg-[#EFE9DC]/60' : 'hover:bg-[#FAF7F0]'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono font-bold text-[#1B2A23]">{st.regNo}</td>
                    <td className="py-2.5 px-3 font-semibold text-[#1B2A23]">{st.name}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FAF0D4] text-[#945F00]">
                        {YEAR_LABELS[st.year] || `Year ${st.year}`}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[#536159]">{st.className}</td>
                    <td className="py-2.5 px-3 font-mono text-[#647068]">{st.phone || '—'}</td>
                    <td className="py-2.5 px-3 text-right">
                      <span className="text-[#1A5E48] font-semibold">View</span>
                    </td>
                  </tr>
                ))}
                {paginatedStudents.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[#647068]">
                      No students match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="px-4 py-3 border-t border-[#EFE9DC] bg-[#FCFBF8] flex items-center justify-between text-xs">
              <span className="text-[#647068]">
                Page <strong>{safePage}</strong> of <strong>{totalPages}</strong>
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="px-3 py-1 rounded-lg border border-[#DCD4C1] bg-white text-[#1B2A23] disabled:opacity-40 hover:bg-[#EFE9DC] flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="px-3 py-1 rounded-lg border border-[#DCD4C1] bg-white text-[#1B2A23] disabled:opacity-40 hover:bg-[#EFE9DC] flex items-center gap-1"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Student Detail Card (matching 34/35 right drawer) */}
        {selectedStudent && (
          <div className="erp-card p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-serif-display text-lg font-bold text-[#1B2A23]">
                  {selectedStudent.name}
                </h3>
                <p className="text-xs font-mono text-[#647068] mt-0.5">
                  {selectedStudent.regNo} · {selectedStudent.className}
                </p>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="p-1 rounded-lg text-[#647068] hover:bg-[#EFE9DC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#DCF0E6] text-[#1A5E48]">
                Active
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FAF0D4] text-[#945F00]">
                {YEAR_LABELS[selectedStudent.year]}
              </span>
            </div>

            <div className="divide-y divide-[#EFE9DC] text-xs">
              <div className="py-2 flex justify-between gap-3">
                <span className="text-[#647068]">Department</span>
                <span className="font-semibold text-[#1B2A23]">{selectedStudent.departmentCode}</span>
              </div>
              <div className="py-2 flex justify-between gap-3">
                <span className="text-[#647068]">Class &amp; Sec</span>
                <span className="font-semibold text-[#1B2A23]">{selectedStudent.className}</span>
              </div>
              <div className="py-2 flex justify-between gap-3">
                <span className="text-[#647068]">Email</span>
                <span className="font-mono text-[#1B2A23] truncate max-w-[180px]">
                  {selectedStudent.email}
                </span>
              </div>
              <div className="py-2 flex justify-between gap-3">
                <span className="text-[#647068]">Phone</span>
                <span className="font-mono text-[#1B2A23]">{selectedStudent.phone || '—'}</span>
              </div>
              <div className="py-2 flex justify-between gap-3">
                <span className="text-[#647068]">Parent phone</span>
                <span className="font-mono text-[#1B2A23]">
                  {selectedStudent.parentPhone || '—'}
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedStudent(null)}
              className="w-full py-2 rounded-xl border border-[#DCD4C1] bg-white hover:bg-[#EFE9DC] text-xs font-semibold text-[#1B2A23]"
            >
              Close
            </button>
          </div>
        )}
      </div>

      {/* REGISTER NEW STUDENT MODAL WITH AUTO-MAPPING */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-[#FAF7F0] border border-[#E5DFD0] rounded-2xl max-w-full sm:max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5DFD0]">
              <div>
                <h3 className="font-serif-display text-lg font-bold text-[#1B2A23]">
                  Register new student
                </h3>
                <p className="text-[11px] text-[#647068]">
                  Enter Register Number (e.g. <span className="font-mono">110826104099</span>) to auto-map Year, Department &amp; Class.
                </p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#647068] hover:text-[#1B2A23]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRegisterSubmit} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1B2A23] mb-1">
                    Registration Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={regNoInput}
                    onChange={(e) => setRegNoInput(e.target.value)}
                    placeholder="e.g. 110825104099"
                    className="w-full border border-[#DCD4C1] rounded-xl p-2.5 font-mono bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1B2A23] mb-1">Student Name *</label>
                  <input
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Full Name"
                    className="w-full border border-[#DCD4C1] rounded-xl p-2.5 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#1B2A23] mb-1">Section</label>
                  <input
                    type="text"
                    value={sectionInput}
                    onChange={(e) => setSectionInput(e.target.value.toUpperCase())}
                    placeholder="A"
                    maxLength={3}
                    className="w-full border border-[#DCD4C1] rounded-xl p-2.5 bg-white uppercase"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1B2A23] mb-1">Email</label>
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Auto if blank"
                    className="w-full border border-[#DCD4C1] rounded-xl p-2.5 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1B2A23] mb-1">Phone</label>
                  <input
                    type="text"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="10-digit mobile"
                    className="w-full border border-[#DCD4C1] rounded-xl p-2.5 bg-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1B2A23] mb-1">
                    Department fallback
                  </label>
                  <select
                    value={deptOverride}
                    disabled={!isPrincipal}
                    onChange={(e) => setDeptOverride(e.target.value)}
                    className="w-full border border-[#DCD4C1] rounded-xl p-2.5 bg-white disabled:bg-[#EFE9DC]"
                  >
                    <option value="">Auto-detect from Register No</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.code}>
                        {d.code} — {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#1B2A23] mb-1">Year fallback</label>
                  <select
                    value={yearOverride}
                    onChange={(e) => setYearOverride(e.target.value)}
                    className="w-full border border-[#DCD4C1] rounded-xl p-2.5 bg-white"
                  >
                    <option value="">Auto-detect from Register No</option>
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                  </select>
                </div>
              </div>

              {liveMappingPreview && (
                <div className="p-3.5 rounded-xl bg-[#DCF0E6] border border-[#BBDCCB] text-[#1A5E48] space-y-1">
                  <div className="font-bold text-[11px]">
                    Class mapping preview
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
                    <div>
                      <span className="opacity-75 block">Year</span>
                      <strong>{YEAR_LABELS[liveMappingPreview.student.year]}</strong>
                    </div>
                    <div>
                      <span className="opacity-75 block">Department</span>
                      <strong>{liveMappingPreview.student.departmentCode}</strong>
                    </div>
                    <div>
                      <span className="opacity-75 block">Assigned Class</span>
                      <strong>{liveMappingPreview.student.className}</strong>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2 border-t border-[#E5DFD0]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#DCD4C1] bg-white text-[#1B2A23] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1A5E48] hover:bg-[#134A38] text-white font-semibold"
                >
                  Register &amp; map student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

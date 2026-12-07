import React, { useMemo, useState } from 'react';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Plus, CheckCircle2, X } from 'lucide-react';

export const ClassesPage: React.FC = () => {
  const { user } = useAuth();
  const isPrincipal = user?.role === 'PRINCIPAL';
  const [refreshTick, setRefreshTick] = useState(0);

  const departments = useMemo(() => dbService.getDepartments(), [refreshTick]);
  const [selectedYear, setSelectedYear] = useState<string>('ALL');
  const [selectedDept, setSelectedDept] = useState<string>(
    isPrincipal ? 'ALL' : user?.departmentCode || 'CSE'
  );

  const deptScope = isPrincipal ? selectedDept : user?.departmentCode || 'CSE';
  const classes = useMemo(
    () => (deptScope === 'ALL' ? dbService.getClasses() : dbService.getClasses(deptScope)),
    [deptScope, refreshTick]
  );
  const students = useMemo(
    () => (deptScope === 'ALL' ? dbService.getStudents() : dbService.getStudents(undefined, deptScope)),
    [deptScope, refreshTick]
  );

  const [showAddModal, setShowAddModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [departmentCode, setDepartmentCode] = useState(
    isPrincipal ? 'CSE' : user?.departmentCode || 'CSE'
  );
  const [year, setYear] = useState(3);
  const [section, setSection] = useState('A');
  const [semester, setSemester] = useState(5);

  const modalDeptStaff = useMemo(
    () => dbService.getStaff(isPrincipal ? departmentCode : user?.departmentCode || 'CSE'),
    [isPrincipal, departmentCode, user?.departmentCode, refreshTick]
  );
  const [permanentCcStaffId, setPermanentCcStaffId] = useState('');

  const filteredClasses = classes.filter(c => {
    if (selectedYear !== 'ALL' && c.year !== Number(selectedYear)) return false;
    return true;
  });

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const targetDeptCode = isPrincipal ? departmentCode : user.departmentCode || 'CSE';
    const chosenCcId = permanentCcStaffId || modalDeptStaff.find(s => !s.isHOD)?.id || modalDeptStaff[0]?.id || '';
    const permanentCc = dbService.getStaffById(chosenCcId);
    const dept = departments.find(d => d.code === targetDeptCode) || departments[0];

    dbService.addClass(
      {
        name,
        departmentId: dept.id,
        departmentCode: dept.code,
        year,
        section,
        semester,
        academicYearId: 'ay-2026-2027',
        academicYearName: '2026-2027',
        permanentCcStaffId: chosenCcId,
        permanentCcStaffName: permanentCc?.name || 'Class Coordinator',
        studentCount: 0,
        isActive: true,
      },
      { id: user.id, name: user.name, role: user.role }
    );

    setSuccessMsg(`Class "${name}" configured with Permanent CC ${permanentCc?.name}.`);
    setShowAddModal(false);
    setName('');
    setRefreshTick(t => t + 1);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B2A23]">
            {isPrincipal ? 'Departments & classes' : `${user?.departmentCode || 'Department'} classes & sections`}
          </h1>
          <p className="text-xs text-[#647068] mt-1">
            {isPrincipal
              ? `${departments.length} departments · ${classes.length} active sections across Years 1–4`
              : `${classes.length} active sections in ${user?.departmentCode || 'department'} · ${students.length} students`}
          </p>
        </div>

        <button
          onClick={() => {
            const initialDept = isPrincipal ? (selectedDept !== 'ALL' ? selectedDept : 'CSE') : user?.departmentCode || 'CSE';
            setDepartmentCode(initialDept);
            const firstFac = dbService.getStaff(initialDept).find(s => !s.isHOD);
            setPermanentCcStaffId(firstFac?.id || '');
            setShowAddModal(true);
          }}
          className="px-4 py-2 rounded-xl bg-[#E5A93C] hover:bg-[#D69A2D] text-[#1B2A23] font-bold text-xs transition inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add new class</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-[#DCF0E6] border border-[#BBDCCB] text-[#1A5E48] text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span className="font-medium">{successMsg}</span>
        </div>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="text-xs font-semibold border border-[#DCD4C1] rounded-xl px-3.5 py-2 bg-white text-[#1B2A23]"
          >
            <option value="ALL">All Years (1st–4th)</option>
            <option value="1">1st Year</option>
            <option value="2">2nd Year</option>
            <option value="3">3rd Year</option>
            <option value="4">4th Year</option>
          </select>

          {isPrincipal && (
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="text-xs font-semibold border border-[#DCD4C1] rounded-xl px-3.5 py-2 bg-white text-[#1B2A23]"
            >
              <option value="ALL">All Departments ({departments.length})</option>
              {departments.map(d => (
                <option key={d.id} value={d.code}>
                  {d.code} — {d.name} {d.hodName ? `(HOD: ${d.hodName})` : ''}
                </option>
              ))}
            </select>
          )}
        </div>

        <span className="text-xs font-semibold text-[#647068]">
          Showing {filteredClasses.length} of {classes.length} classes
        </span>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" key={refreshTick}>
        {filteredClasses.map(c => {
          const count = students.filter(s => s.classId === c.id).length;
          return (
            <div key={c.id} className="erp-card p-5 space-y-3 hover:border-[#C9BFA8] transition">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#DCF0E6] text-[#1A5E48]">
                  {c.departmentCode}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EFE9DC] text-[#536159]">
                  Sec {c.section}
                </span>
              </div>

              <div>
                <h3 className="font-serif-display text-lg font-bold text-[#1B2A23]">{c.name}</h3>
                <p className="text-xs text-[#647068]">
                  Year {c.year} · Semester {c.semester}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#FAF7F0] border border-[#EFE9DC] text-xs">
                <span className="text-[10px] uppercase font-bold text-[#7A847D] block">
                  Permanent CC
                </span>
                <span className="font-semibold text-[#1B2A23]">{c.permanentCcStaffName}</span>
              </div>

              <div className="pt-2 border-t border-[#EFE9DC] flex items-center justify-between text-xs">
                <span className="text-[#647068]">
                  <strong className="text-[#1B2A23]">{count}</strong> students
                </span>
                <span className="text-[#1A5E48] font-semibold">Active</span>
              </div>
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-[#FAF7F0] rounded-2xl max-w-full sm:max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl border border-[#E5DFD0]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5DFD0]">
              <h3 className="font-serif-display text-lg font-bold text-[#1B2A23]">
                Configure class &amp; section
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#647068] hover:text-[#1B2A23]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddClass} className="mt-4 space-y-3.5 text-xs">
              {isPrincipal && (
                <div>
                  <label className="block font-semibold text-[#1B2A23] mb-1">Department</label>
                  <select
                    value={departmentCode}
                    onChange={(e) => {
                      const next = e.target.value;
                      setDepartmentCode(next);
                      const firstFac = dbService.getStaff(next).find(s => !s.isHOD);
                      setPermanentCcStaffId(firstFac?.id || '');
                    }}
                    className="w-full border border-[#DCD4C1] rounded-xl p-2.5 bg-white"
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.code}>
                        {d.code} — {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-[#1B2A23] mb-1">
                  Class Display Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={`e.g. III ${isPrincipal ? departmentCode : user?.departmentCode} C`}
                  className="w-full border border-[#DCD4C1] rounded-xl p-2.5 bg-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-[#1B2A23] mb-1">Year</label>
                  <select
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full border border-[#DCD4C1] rounded-xl p-2.5 bg-white"
                  >
                    <option value={1}>1st Year</option>
                    <option value={2}>2nd Year</option>
                    <option value={3}>3rd Year</option>
                    <option value={4}>4th Year</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#1B2A23] mb-1">Section</label>
                  <input
                    type="text"
                    required
                    value={section}
                    onChange={(e) => setSection(e.target.value.toUpperCase())}
                    className="w-full border border-[#DCD4C1] rounded-xl p-2.5 bg-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#1B2A23] mb-1">Semester</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    required
                    value={semester}
                    onChange={(e) => setSemester(Number(e.target.value))}
                    className="w-full border border-[#DCD4C1] rounded-xl p-2.5 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#1B2A23] mb-1">
                  Permanent Class Coordinator
                </label>
                <select
                  value={permanentCcStaffId}
                  onChange={(e) => setPermanentCcStaffId(e.target.value)}
                  className="w-full border border-[#DCD4C1] rounded-xl p-2.5 bg-white"
                >
                  {modalDeptStaff.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.staffId})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 border-t border-[#E5DFD0] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold border border-[#DCD4C1] bg-white rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#1A5E48] text-white rounded-xl hover:bg-[#134A38]"
                >
                  Create class
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

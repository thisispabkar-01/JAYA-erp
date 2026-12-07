import React, { useEffect, useMemo, useState } from 'react';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { School, CheckCircle2 } from 'lucide-react';

export const ClassStaffAllocationPage: React.FC = () => {
  const { user } = useAuth();
  const isPrincipal = user?.role === 'PRINCIPAL';
  const [refreshTick, setRefreshTick] = useState(0);

  const departments = useMemo(() => dbService.getDepartments(), [refreshTick]);
  const [selectedDept, setSelectedDept] = useState<string>(
    isPrincipal ? 'ALL' : user?.departmentCode || 'CSE'
  );
  const deptScope = isPrincipal ? selectedDept : user?.departmentCode || 'CSE';

  const classes = useMemo(
    () => (deptScope === 'ALL' ? dbService.getClasses() : dbService.getClasses(deptScope)),
    [deptScope, refreshTick]
  );

  const [selectedClassId, setSelectedClassId] = useState<string>(() => classes[0]?.id || 'cls-3-cse-a');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [newCcStaffId, setNewCcStaffId] = useState<string>('');

  useEffect(() => {
    if (classes.length > 0 && !classes.some(c => c.id === selectedClassId)) {
      setSelectedClassId(classes[0].id);
    }
  }, [classes, selectedClassId]);

  const activeClass = dbService.getClassById(selectedClassId);
  const staffList = dbService.getStaff(activeClass?.departmentCode || deptScope);
  const subjects = dbService.getSubjects(activeClass?.departmentId);
  const timetable = dbService.getTimetable(selectedClassId);

  const classSubjectsWithStaff = subjects.map(sub => {
    const slot = timetable.find(t => t.subjectId === sub.id);
    const assignedStaff = slot ? dbService.getStaffById(slot.staffId) : undefined;
    const weeklyPeriods = timetable.filter(t => t.subjectId === sub.id).length;

    return {
      subject: sub,
      assignedStaff,
      weeklyPeriods,
    };
  });

  const handleUpdateCC = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newCcStaffId) return;

    const res = dbService.updateClassCoordinator(
      selectedClassId,
      newCcStaffId,
      { id: user.id, name: user.name, role: user.role }
    );

    if (res.success) {
      setSuccessMsg(res.message);
      setNewCcStaffId('');
      setRefreshTick(t => t + 1);
      setTimeout(() => setSuccessMsg(null), 4000);
    }
  };

  const handleReassignSubjectStaff = (subjectId: string, staffId: string) => {
    if (!user) return;
    const res = dbService.reassignClassSubjectStaff(
      selectedClassId,
      subjectId,
      staffId,
      { id: user.id, name: user.name, role: user.role }
    );

    if (res.success) {
      setSuccessMsg(res.message);
      setRefreshTick(t => t + 1);
      setTimeout(() => setSuccessMsg(null), 4000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <School className="w-5 h-5 text-indigo-600" />
            <span>Class Faculty &amp; Staff Allocation</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {isPrincipal
              ? 'Assign Course Faculty & Permanent Class Coordinators across any department.'
              : `${user?.departmentCode} Department Administration • Assign Course Faculty and Permanent Class Coordinators.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPrincipal && (
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                Department
              </label>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="text-xs font-bold border border-gray-300 rounded-xl px-3 py-2 bg-white shadow-xs"
              >
                <option value="ALL">All Departments</option>
                {departments.map(d => (
                  <option key={d.id} value={d.code}>
                    {d.code}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
              Active Class
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="text-xs font-bold border border-gray-300 rounded-xl px-3 py-2 bg-white shadow-xs"
            >
              {classes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.academicYearName})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* 2 COLUMN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Class Coordinator Authority
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700">
              Permanent
            </span>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 border border-gray-200/80 space-y-1.5">
            <p className="text-[10px] uppercase font-bold text-gray-400">Current Appointed CC</p>
            <h3 className="text-base font-bold text-gray-900">{activeClass?.permanentCcStaffName}</h3>
            <p className="text-xs text-gray-600">
              Holds daily consolidation and HOD submission authority for {activeClass?.name}.
            </p>
          </div>

          <form onSubmit={handleUpdateCC} className="space-y-3 pt-2">
            <label className="block text-xs font-semibold text-gray-700">
              Reassign Permanent CC ({activeClass?.departmentCode} Faculty):
            </label>
            <select
              value={newCcStaffId}
              onChange={(e) => setNewCcStaffId(e.target.value)}
              className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
            >
              <option value="">Select Replacement CC Faculty...</option>
              {staffList.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.staffId}) - {s.designation}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={!newCcStaffId}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-xs transition"
            >
              Save New Class Coordinator
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                {activeClass?.name} • Faculty Allocation Snapshot
              </h3>
              <p className="text-xs text-gray-500">
                Department: {activeClass?.departmentCode} · Summary of curriculum courses and assigned staff
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-gray-100 text-gray-700">
              Semester {activeClass?.semester}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center text-xs">
            <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-100">
              <span className="text-indigo-600 block text-[10px] uppercase font-bold">
                Department Courses
              </span>
              <span className="font-extrabold text-indigo-900 text-lg">
                {classSubjectsWithStaff.length} Subjects
              </span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
              <span className="text-emerald-600 block text-[10px] uppercase font-bold">
                Department Faculty
              </span>
              <span className="font-extrabold text-emerald-900 text-lg">{staffList.length} Members</span>
            </div>
            <div className="p-3 rounded-xl bg-sky-50/60 border border-sky-100">
              <span className="text-sky-600 block text-[10px] uppercase font-bold">
                Scheduled Weekly Load
              </span>
              <span className="font-extrabold text-sky-900 text-lg">
                {timetable.length} Periods / Week
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SUBJECT FACULTY ALLOCATION TABLE */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-900">
              {activeClass?.name} • Course-by-Course Subject Staff Roster
            </h3>
            <p className="text-xs text-gray-500">
              Reassign course teaching responsibilities. Updates automatically reflect across the master timetable.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-xs text-left min-w-[700px]">
            <thead className="bg-gray-50 text-gray-600 uppercase tracking-wider font-semibold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Subject Code</th>
                <th className="py-3 px-4">Subject Name</th>
                <th className="py-3 px-4">Course Type</th>
                <th className="py-3 px-4">Credits</th>
                <th className="py-3 px-4">Weekly Slots</th>
                <th className="py-3 px-4">Currently Assigned Faculty</th>
                <th className="py-3 px-4 text-right">Reassign Faculty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-mono">
              {classSubjectsWithStaff.map(({ subject, assignedStaff, weeklyPeriods }) => (
                <tr key={subject.id} className="hover:bg-gray-50/70 transition">
                  <td className="py-3 px-4 font-bold text-indigo-700">{subject.code}</td>
                  <td className="py-3 px-4 font-sans font-semibold text-gray-900">{subject.name}</td>
                  <td className="py-3 px-4 font-sans">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        subject.type === 'PRACTICAL'
                          ? 'bg-sky-50 text-sky-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {subject.type}
                    </span>
                  </td>
                  <td className="py-3 px-4">{subject.credits}</td>
                  <td className="py-3 px-4 font-bold text-gray-700">{weeklyPeriods} Periods</td>
                  <td className="py-3 px-4 font-sans">
                    <div className="font-bold text-gray-900">
                      {assignedStaff?.name || 'Not scheduled in grid'}
                    </div>
                    <div className="text-[10px] text-gray-400 font-mono">
                      {assignedStaff?.staffId || '—'}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-sans">
                    <select
                      value={assignedStaff?.id || ''}
                      onChange={(e) => {
                        if (e.target.value) handleReassignSubjectStaff(subject.id, e.target.value);
                      }}
                      className="text-xs border border-gray-300 rounded-lg px-2 py-1 bg-white font-medium focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="">Assign faculty...</option>
                      {staffList.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.staffId})
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

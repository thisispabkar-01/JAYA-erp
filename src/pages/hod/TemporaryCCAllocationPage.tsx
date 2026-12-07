import React, { useEffect, useMemo, useState } from 'react';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { UserCheck, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const TemporaryCCAllocationPage: React.FC = () => {
  const { user } = useAuth();
  const isPrincipal = user?.role === 'PRINCIPAL';
  const today = getCollegeTodayDate();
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
  const selectedClass = dbService.getClassById(selectedClassId);
  const staff = useMemo(
    () => dbService.getStaff(selectedClass?.departmentCode || deptScope),
    [selectedClass?.departmentCode, deptScope, refreshTick]
  );

  const [replacementStaffId, setReplacementStaffId] = useState<string>('');
  const [startDate, setStartDate] = useState<string>(today);
  const [endDate, setEndDate] = useState<string>(today);
  const [reason, setReason] = useState<string>('Permanent Class Coordinator on approved medical/official leave.');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (classes.length > 0 && !classes.some(c => c.id === selectedClassId)) {
      setSelectedClassId(classes[0].id);
    }
  }, [classes, selectedClassId]);

  useEffect(() => {
    if (staff.length > 0 && !staff.some(s => s.id === replacementStaffId)) {
      const candidate = staff.find(s => !s.isHOD && s.id !== selectedClass?.permanentCcStaffId) || staff[0];
      setReplacementStaffId(candidate?.id || '');
    }
  }, [staff, replacementStaffId, selectedClass?.permanentCcStaffId]);

  const classIdSet = useMemo(() => new Set(classes.map(c => c.id)), [classes]);
  const temporaryAssignments = useMemo(
    () => dbService.getTemporaryCCAssignments().filter(t => classIdSet.has(t.classId)),
    [classIdSet, refreshTick]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedClass || !replacementStaffId) return;

    const replacementStaff = dbService.getStaffById(replacementStaffId);

    dbService.assignTemporaryCC(
      {
        classId: selectedClassId,
        className: selectedClass.name,
        permanentCcStaffId: selectedClass.permanentCcStaffId,
        permanentCcStaffName: selectedClass.permanentCcStaffName,
        temporaryCcStaffId: replacementStaffId,
        temporaryCcStaffName: replacementStaff?.name || 'Staff Member',
        startDate,
        endDate,
        reason,
        assignedBy: user.name,
      },
      { id: user.id, name: user.name, role: user.role }
    );

    setRefreshTick(t => t + 1);
    setSuccessMsg(
      `Temporary CC rights for ${selectedClass.name} assigned to ${replacementStaff?.name} from ${startDate} to ${endDate}. Permanent CC assignment remains intact.`
    );
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-indigo-600" />
            <span>Temporary Class Coordinator Allocation</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Delegate Class Coordinator consolidation and HOD submission authority when the permanent CC is absent or on leave.
          </p>
        </div>

        {isPrincipal && (
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="text-xs font-semibold border border-gray-300 rounded-xl px-3 py-2 bg-white"
          >
            <option value="ALL">All Departments ({departments.length})</option>
            {departments.map(d => (
              <option key={d.id} value={d.code}>
                {d.code} — {d.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ASSIGNMENT FORM */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <h2 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <span>Create Delegation</span>
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Target Class</label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2 bg-gray-50 font-medium"
              >
                {classes.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
              <span className="text-[10px] uppercase font-bold text-gray-400">Permanent CC</span>
              <p className="font-bold text-gray-900">{selectedClass?.permanentCcStaffName}</p>
              <p className="text-[11px] text-gray-500">
                Will retain official designation; temporary rights expire automatically.
              </p>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Temporary Substitute CC ({selectedClass?.departmentCode})
              </label>
              <select
                value={replacementStaffId}
                onChange={(e) => setReplacementStaffId(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2 bg-white font-medium"
              >
                {staff.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.staffId})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Effective From</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Effective To</label>
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Reason for Temporary Allocation
              </label>
              <textarea
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2 bg-white"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-sm transition"
            >
              Confirm Temporary CC Assignment
            </button>
          </form>
        </div>

        {/* RECORDS TABLE */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                Temporary CC Records &amp; Automatic Expiry Status
              </h2>
              <p className="text-xs text-gray-500">
                Security rules automatically deactivate temporary privileges after expiry date.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-xs text-left min-w-[650px]">
              <thead className="bg-gray-50 text-gray-600 font-semibold uppercase tracking-wider border-b border-gray-200">
                <tr>
                  <th className="py-2.5 px-3">Class</th>
                  <th className="py-2.5 px-3">Permanent CC</th>
                  <th className="py-2.5 px-3">Temporary CC</th>
                  <th className="py-2.5 px-3">Date Range</th>
                  <th className="py-2.5 px-3">Reason</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {temporaryAssignments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-400">
                      No temporary CC assignments recorded. Permanent CCs are managing all classes.
                    </td>
                  </tr>
                ) : (
                  temporaryAssignments.map(t => (
                    <tr key={t.id} className="hover:bg-gray-50/70 transition">
                      <td className="py-3 px-3 font-bold text-gray-900">{t.className}</td>
                      <td className="py-3 px-3 text-gray-600">{t.permanentCcStaffName}</td>
                      <td className="py-3 px-3 font-semibold text-indigo-700">
                        {t.temporaryCcStaffName}
                      </td>
                      <td className="py-3 px-3 font-mono text-gray-600">
                        {t.startDate} - {t.endDate}
                      </td>
                      <td className="py-3 px-3 text-gray-500 max-w-xs truncate">{t.reason}</td>
                      <td className="py-3 px-3 text-right">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            t.isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {t.isActive ? 'ACTIVE' : 'EXPIRED'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

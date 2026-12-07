import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { StaffLeave, TimetableEntry } from '../../types';
import {
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';

interface AffectedSlot {
  date: string;
  dayOfWeek: number;
  entry: TimetableEntry;
}

export const StaffLeaveManagementPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isPrincipal = user?.role === 'PRINCIPAL';
  const [refreshTick, setRefreshTick] = useState(0);

  const [activeTab, setActiveTab] = useState<'FACULTY' | 'STUDENT'>(() =>
    searchParams.get('tab') === 'student' ? 'STUDENT' : 'FACULTY'
  );

  useEffect(() => {
    if (searchParams.get('tab') === 'student') {
      setActiveTab('STUDENT');
    }
  }, [searchParams]);

  const departments = useMemo(() => dbService.getDepartments(), [refreshTick]);
  const [selectedDept, setSelectedDept] = useState<string>(
    isPrincipal ? 'ALL' : user?.departmentCode || 'CSE'
  );
  const [selectedStaffId, setSelectedStaffId] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Substitute modal for approved leave
  const [activeApproval, setActiveApproval] = useState<{
    leave: StaffLeave;
    affectedSlots: AffectedSlot[];
  } | null>(null);
  const [subChoices, setSubChoices] = useState<Record<string, string>>({});
  const [assignedSlots, setAssignedSlots] = useState<Record<string, string>>({});
  const [subError, setSubError] = useState<string | null>(null);

  const deptScope = isPrincipal ? selectedDept : user?.departmentCode || 'CSE';
  const staff = useMemo(() => dbService.getStaff(deptScope), [deptScope, refreshTick]);
  const allLeaves = useMemo(
    () => dbService.getStaffLeaves(undefined, deptScope),
    [deptScope, refreshTick]
  );

  const filteredLeaves = allLeaves.filter(l => {
    if (selectedStaffId !== 'ALL' && l.staffId !== selectedStaffId) return false;
    if (statusFilter !== 'ALL' && l.status !== statusFilter) return false;
    return true;
  });

  const deptClasses = useMemo(
    () => (deptScope === 'ALL' ? dbService.getClasses() : dbService.getClasses(deptScope)),
    [deptScope, refreshTick]
  );
  const deptClassIds = useMemo(() => new Set(deptClasses.map(c => c.id)), [deptClasses]);
  const studentLeaves = useMemo(
    () =>
      dbService
        .getStudentLeaves()
        .filter(r => deptClassIds.has(r.classId))
        .filter(r => statusFilter === 'ALL' || r.status === statusFilter),
    [deptClassIds, statusFilter, refreshTick]
  );

  const handleReviewStudentLeave = (requestId: string, status: 'APPROVED' | 'REJECTED') => {
    if (!user) return;
    const res = dbService.reviewStudentLeave(
      requestId,
      status,
      status === 'APPROVED'
        ? `Approved by ${user.role === 'PRINCIPAL' ? 'Principal' : 'HOD'} (${user.name}).`
        : `Rejected by ${user.role === 'PRINCIPAL' ? 'Principal' : 'HOD'} (${user.name}).`,
      { id: user.id, name: user.name, role: user.role }
    );
    if (res.success) {
      setRefreshTick(t => t + 1);
      setActionSuccess(res.message);
      setTimeout(() => setActionSuccess(null), 4000);
    }
  };

  const handleApprove = (leave: StaffLeave) => {
    if (!user) return;
    const res = dbService.approveOrRejectStaffLeave(
      leave.id,
      'APPROVED',
      'Leave approved by HOD. Substitute faculty assignment initiated.',
      { id: user.id, name: user.name, role: user.role }
    );
    if (res.success) {
      setRefreshTick(t => t + 1);
      if (res.affectedSlots && res.affectedSlots.length > 0) {
        // Pre-select first available substitute per affected slot
        const initialChoices: Record<string, string> = {};
        res.affectedSlots.forEach(slot => {
          const key = `${slot.date}-${slot.entry.classId}-${slot.entry.periodNumber}`;
          const cls = dbService.getClassById(slot.entry.classId);
          const candidates = dbService.getAvailableSubstitutes(
            slot.date,
            slot.dayOfWeek,
            slot.entry.periodNumber,
            slot.entry.classId,
            cls?.departmentCode
          );
          const firstAvail = candidates.find(c => c.isAvailable && c.staff.id !== leave.staffId);
          if (firstAvail) initialChoices[key] = firstAvail.staff.id;
        });
        setSubChoices(initialChoices);
        setAssignedSlots({});
        setSubError(null);
        setActiveApproval({ leave, affectedSlots: res.affectedSlots });
      } else {
        setActionSuccess(`Leave approved for ${leave.staffName}. No scheduled classes were impacted.`);
        setTimeout(() => setActionSuccess(null), 4000);
      }
    }
  };

  const handleAssignSlotSub = (slot: AffectedSlot) => {
    if (!user || !activeApproval) return;
    const key = `${slot.date}-${slot.entry.classId}-${slot.entry.periodNumber}`;
    const chosenStaffId = subChoices[key];
    if (!chosenStaffId) {
      setSubError('Please select an available alternative faculty member.');
      return;
    }
    const chosenStaff = dbService.getStaffById(chosenStaffId);
    const res = dbService.createTimetableSubstitution(
      {
        date: slot.date,
        dayOfWeek: slot.dayOfWeek,
        classId: slot.entry.classId,
        periodNumber: slot.entry.periodNumber,
        originalSubjectId: slot.entry.subjectId,
        originalStaffId: slot.entry.staffId,
        originalStaffName: slot.entry.staffName,
        replacementSubjectId: slot.entry.subjectId,
        replacementSubjectCode: slot.entry.subjectCode,
        replacementSubjectName: slot.entry.subjectName,
        replacementStaffId: chosenStaffId,
        replacementStaffName: chosenStaff?.name,
        roomNumber: slot.entry.roomNumber,
        changeType: 'TEMPORARY_SUBSTITUTION',
        reason: `Covering leave for ${activeApproval.leave.staffName}`,
        effectiveDate: slot.date,
        createdBy: user.name,
      },
      { id: user.id, name: user.name, role: user.role }
    );

    if (!res.success) {
      setSubError(res.message);
      return;
    }

    setSubError(null);
    setAssignedSlots(prev => ({ ...prev, [key]: chosenStaff?.name || 'Assigned' }));
    setRefreshTick(t => t + 1);
  };

  const handleReject = (leave: StaffLeave) => {
    if (!user) return;
    const reason = prompt('Please enter reason for rejecting this leave request:');
    if (reason === null) return;

    const res = dbService.approveOrRejectStaffLeave(
      leave.id,
      'REJECTED',
      reason || 'Departmental exam/class obligations preclude leave approval.',
      { id: user.id, name: user.name, role: user.role }
    );
    if (res.success) {
      setRefreshTick(t => t + 1);
      setActionSuccess(`Leave request rejected for ${leave.staffName}.`);
      setTimeout(() => setActionSuccess(null), 4000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-600" />
            <span>Staff Leave Management &amp; Timetable Integration</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {isPrincipal
              ? 'Review leave applications across all departments and assign alternative faculty.'
              : `${user?.departmentCode || 'Department'} faculty leave applications and direct alternative staff assignment.`}
          </p>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* TABS: FACULTY LEAVES vs STUDENT LEAVES/OD */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setActiveTab('FACULTY');
            setSearchParams({});
          }}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border transition ${
            activeTab === 'FACULTY'
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
          }`}
        >
          Faculty Leaves ({filteredLeaves.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('STUDENT');
            setSearchParams({ tab: 'student' });
          }}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border transition ${
            activeTab === 'STUDENT'
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
          }`}
        >
          Student Leave &amp; OD Requests ({studentLeaves.length})
        </button>
      </div>

      {/* FILTERS */}
      <div className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm flex flex-wrap items-center gap-4">
        {isPrincipal && (
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
              Department
            </label>
            <select
              value={selectedDept}
              onChange={(e) => {
                setSelectedDept(e.target.value);
                setSelectedStaffId('ALL');
              }}
              className="text-xs font-semibold border border-gray-300 rounded-lg px-3 py-1.5 bg-gray-50"
            >
              <option value="ALL">All Departments ({departments.length})</option>
              {departments.map(d => (
                <option key={d.id} value={d.code}>
                  {d.code} — {d.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
            Filter by Faculty
          </label>
          <select
            value={selectedStaffId}
            onChange={(e) => setSelectedStaffId(e.target.value)}
            className="text-xs font-semibold border border-gray-300 rounded-lg px-3 py-1.5 bg-gray-50"
          >
            <option value="ALL">All {deptScope === 'ALL' ? '' : deptScope} Faculty</option>
            {staff.map(s => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.staffId})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
            Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="text-xs font-semibold border border-gray-300 rounded-lg px-3 py-1.5 bg-gray-50"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending Approval</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* LEAVES TABLE */}
      {activeTab === 'FACULTY' ? (
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900">Faculty Leave Applications</h3>
            <span className="text-xs font-semibold px-2.5 py-1 bg-gray-200/70 text-gray-700 rounded-lg">
              Total Records: {filteredLeaves.length}
            </span>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-xs text-left min-w-[700px]">
              <thead className="bg-gray-50 text-gray-600 font-semibold uppercase tracking-wider border-b border-gray-200">
                <tr>
                  <th className="py-2.5 px-4">Faculty Member</th>
                  <th className="py-2.5 px-4">Leave Type</th>
                  <th className="py-2.5 px-4">Dates</th>
                  <th className="py-2.5 px-4">Duration</th>
                  <th className="py-2.5 px-4">Reason</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredLeaves.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-400">
                      No leave applications matching selected criteria.
                    </td>
                  </tr>
                ) : (
                  filteredLeaves.map((l) => {
                    const applicant = dbService.getStaffById(l.staffId);
                    return (
                      <tr key={l.id} className="hover:bg-gray-50/80 transition">
                        <td className="py-3 px-4">
                          <p className="font-bold text-gray-900">{l.staffName}</p>
                          <p className="text-[10px] text-gray-400">
                            {applicant?.departmentCode || 'DEPT'} · {applicant?.staffId || l.staffId}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                            {l.leaveType}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-gray-700">
                          {l.startDate} to {l.endDate}
                        </td>
                        <td className="py-3 px-4 text-gray-600">{l.duration}</td>
                        <td className="py-3 px-4 text-gray-600 max-w-xs truncate">{l.reason}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              l.status === 'APPROVED'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : l.status === 'REJECTED'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {l.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {l.status === 'PENDING' ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleReject(l)}
                                className="px-2 py-1 rounded bg-rose-50 text-rose-700 hover:bg-rose-100 font-semibold text-[11px] transition"
                              >
                                Reject
                              </button>
                              <button
                                onClick={() => handleApprove(l)}
                                className="px-2.5 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700 font-semibold text-[11px] transition shadow-xs"
                              >
                                Approve
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-gray-400">Resolved</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900">Student Leave &amp; On-Duty (OD) Applications</h3>
            <span className="text-xs font-semibold px-2.5 py-1 bg-gray-200/70 text-gray-700 rounded-lg">
              Total Records: {studentLeaves.length}
            </span>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-xs text-left min-w-[700px]">
              <thead className="bg-gray-50 text-gray-600 font-semibold uppercase tracking-wider border-b border-gray-200">
                <tr>
                  <th className="py-2.5 px-4">Student</th>
                  <th className="py-2.5 px-4">Class</th>
                  <th className="py-2.5 px-4">Type</th>
                  <th className="py-2.5 px-4">Dates</th>
                  <th className="py-2.5 px-4">Reason</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {studentLeaves.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-400">
                      No student leave/OD applications matching selected criteria.
                    </td>
                  </tr>
                ) : (
                  studentLeaves.map(req => (
                    <tr key={req.id} className="hover:bg-gray-50/80 transition">
                      <td className="py-3 px-4">
                        <p className="font-bold text-gray-900">{req.studentName}</p>
                        <p className="text-[10px] font-mono text-gray-400">{req.regNo}</p>
                      </td>
                      <td className="py-3 px-4 font-semibold text-gray-700">{req.className}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            req.leaveType === 'ON_DUTY'
                              ? 'bg-sky-50 text-sky-700 border border-sky-200'
                              : 'bg-purple-50 text-purple-700 border border-purple-200'
                          }`}
                        >
                          {req.leaveType}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-gray-700">
                        {req.startDate} to {req.endDate}
                      </td>
                      <td className="py-3 px-4 text-gray-600 max-w-xs truncate">{req.reason}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            req.status === 'APPROVED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : req.status === 'REJECTED'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {req.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {req.status === 'PENDING' ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleReviewStudentLeave(req.id, 'REJECTED')}
                              className="px-2 py-1 rounded bg-rose-50 text-rose-700 hover:bg-rose-100 font-semibold text-[11px] transition"
                            >
                              Reject
                            </button>
                            <button
                              onClick={() => handleReviewStudentLeave(req.id, 'APPROVED')}
                              className="px-2.5 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700 font-semibold text-[11px] transition shadow-xs"
                            >
                              Approve
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-gray-400">Resolved</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AFFECTED TIMETABLE SLOTS MODAL WITH DIRECT SUBSTITUTE ASSIGNMENT */}
      {activeApproval && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 space-y-4">
            <div className="flex items-center gap-2 text-indigo-600">
              <Clock className="w-5 h-5" />
              <h3 className="text-sm font-bold text-gray-900">
                Assign Alternative Staff for Approved Leave
              </h3>
            </div>
            <p className="text-xs text-gray-500">
              <strong>{activeApproval.leave.staffName}</strong> has {activeApproval.affectedSlots.length} scheduled period(s) between{' '}
              <span className="font-mono">{activeApproval.leave.startDate}</span> and{' '}
              <span className="font-mono">{activeApproval.leave.endDate}</span>. Assign alternative faculty directly below:
            </p>

            {subError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <span>{subError}</span>
              </div>
            )}

            <div className="space-y-2.5 max-h-72 overflow-y-auto border border-gray-200 rounded-xl p-3 bg-gray-50">
              {activeApproval.affectedSlots.map((slot) => {
                const key = `${slot.date}-${slot.entry.classId}-${slot.entry.periodNumber}`;
                const cls = dbService.getClassById(slot.entry.classId);
                const candidates = dbService.getAvailableSubstitutes(
                  slot.date,
                  slot.dayOfWeek,
                  slot.entry.periodNumber,
                  slot.entry.classId,
                  cls?.departmentCode
                );
                const assignedName = assignedSlots[key];

                return (
                  <div key={key} className="p-3 bg-white rounded-xl border border-gray-200 text-xs space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-gray-900">
                          {slot.date} · {cls?.name} · Period {slot.entry.periodNumber} ({slot.entry.startTime})
                        </span>
                        <p className="text-[11px] text-gray-600">
                          {slot.entry.subjectCode} - {slot.entry.subjectName}
                        </p>
                      </div>
                      {assignedName ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded border border-emerald-200">
                          Assigned: {assignedName}
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold px-2 py-0.5 bg-amber-50 text-amber-700 rounded border border-amber-200">
                          Needs Substitute
                        </span>
                      )}
                    </div>

                    {!assignedName && (
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={subChoices[key] || ''}
                          onChange={(e) => setSubChoices(prev => ({ ...prev, [key]: e.target.value }))}
                          className="flex-1 min-w-[200px] border border-gray-300 rounded-lg p-1.5 bg-gray-50 text-xs"
                        >
                          <option value="">Select alternative staff...</option>
                          {candidates
                            .filter(c => c.staff.id !== activeApproval.leave.staffId)
                            .map(c => (
                              <option key={c.staff.id} value={c.staff.id}>
                                {c.isAvailable ? '✅' : '⚠️'} {c.staff.name} — {c.details}
                              </option>
                            ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleAssignSlotSub(slot)}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition"
                        >
                          Assign Alternative Staff
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => {
                  setActiveApproval(null);
                  navigate('/hod/timetable');
                }}
                className="px-3 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl inline-flex items-center gap-1"
              >
                <span>Open Master Timetable</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveApproval(null);
                  setActionSuccess(
                    `Leave approved for ${activeApproval.leave.staffName}. Timetable substitutions updated.`
                  );
                }}
                className="px-4 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

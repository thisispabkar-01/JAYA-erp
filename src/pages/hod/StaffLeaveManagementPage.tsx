import React, { useState } from 'react';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { StaffLeave, TimetableEntry, LeaveType } from '../../types';
import { 
  Calendar, CheckCircle2, XCircle, Clock, AlertTriangle, 
  UserCheck, ShieldCheck, Filter, ArrowRight 
} from 'lucide-react';

export const StaffLeaveManagementPage: React.FC = () => {
  const { user } = useAuth();
  const today = getCollegeTodayDate();
  const [selectedStaffId, setSelectedStaffId] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Substitute modal for approved leave
  const [activeApproval, setActiveApproval] = useState<{ leave: StaffLeave; affectedPeriods: TimetableEntry[] } | null>(null);

  const staff = dbService.getStaff();
  const allLeaves = dbService.getStaffLeaves();

  const filteredLeaves = allLeaves.filter(l => {
    if (selectedStaffId !== 'ALL' && l.staffId !== selectedStaffId) return false;
    if (statusFilter !== 'ALL' && l.status !== statusFilter) return false;
    return true;
  });

  const handleApprove = (leave: StaffLeave) => {
    if (!user) return;
    const res = dbService.approveOrRejectStaffLeave(
      leave.id,
      'APPROVED',
      'Leave approved by HOD. Substitute faculty scheduled.',
      { id: user.id, name: user.name, role: user.role }
    );
    if (res.success) {
      if (res.affectedPeriods && res.affectedPeriods.length > 0) {
        setActiveApproval({ leave, affectedPeriods: res.affectedPeriods });
      } else {
        setActionSuccess(`Leave approved for ${leave.staffName}.`);
        setTimeout(() => setActionSuccess(null), 4000);
      }
    }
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
            <span>Staff Leave Management & Timetable Integration</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Review faculty leave applications, identify affected timetable periods, and dispatch substitute allocations.
          </p>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* FILTERS */}
      <div className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm flex flex-wrap items-center gap-4">
        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
            Filter by Faculty
          </label>
          <select
            value={selectedStaffId}
            onChange={(e) => setSelectedStaffId(e.target.value)}
            className="text-xs font-semibold border border-gray-300 rounded-lg px-3 py-1.5 bg-gray-50"
          >
            <option value="ALL">All Faculty Members</option>
            {staff.map(s => (
              <option key={s.id} value={s.id}>{s.name} ({s.staffId})</option>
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
                filteredLeaves.map((l) => (
                  <tr key={l.id} className="hover:bg-gray-50/80 transition">
                    <td className="py-3 px-4">
                      <p className="font-bold text-gray-900">{l.staffName}</p>
                      <p className="text-[10px] text-gray-400">ID: {l.staffId}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {l.leaveType}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-gray-700">
                      {l.startDate} to {l.endDate}
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      {l.duration}
                    </td>
                    <td className="py-3 px-4 text-gray-600 max-w-xs truncate">
                      {l.reason}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        l.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        l.status === 'REJECTED' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                        'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* AFFECTED TIMETABLE SLOTS MODAL (AUTOMATIC INTEGRATION) */}
      {activeApproval && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-2 text-indigo-600 mb-2">
              <Clock className="w-5 h-5" />
              <h3 className="text-sm font-bold text-gray-900">
                Automatic Timetable Impact Assessment
              </h3>
            </div>
            <p className="text-xs text-gray-500 mb-4">
              {activeApproval.leave.staffName} has scheduled classes during the approved leave period ({activeApproval.leave.startDate}). Review affected teaching slots:
            </p>

            <div className="space-y-2 max-h-60 overflow-y-auto mb-4 border border-gray-200 rounded-xl p-3 bg-gray-50">
              {activeApproval.affectedPeriods.map((p) => (
                <div key={p.id} className="p-2.5 bg-white rounded-lg border border-gray-200 text-xs flex items-center justify-between">
                  <div>
                    <span className="font-bold text-gray-900">Period {p.periodNumber} ({p.startTime})</span>
                    <p className="text-[11px] text-gray-600">{p.subjectCode} - {p.subjectName}</p>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 bg-amber-50 text-amber-700 rounded border border-amber-200">
                    Needs Substitute
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                onClick={() => {
                  setActiveApproval(null);
                  setActionSuccess('Leave approved. Please reassign slots from the Master Timetable page.');
                }}
                className="px-4 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition"
              >
                Acknowledge & Proceed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


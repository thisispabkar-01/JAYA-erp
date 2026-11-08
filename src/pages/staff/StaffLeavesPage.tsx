import React, { useState } from 'react';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Calendar, Plus, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { LeaveType, StaffLeave } from '../../types';

export const StaffLeavesPage: React.FC = () => {
  const { user } = useAuth();
  const today = getCollegeTodayDate();
  const staffId = user?.id || 'staff-01';

  const myLeaves = dbService.getStaffLeaves(staffId);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form
  const [leaveType, setLeaveType] = useState<LeaveType>('CASUAL');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [duration, setDuration] = useState<StaffLeave['duration']>('FULL_DAY');
  const [reason, setReason] = useState('');

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    dbService.applyStaffLeave(
      {
        staffId,
        staffName: user.name,
        leaveType,
        startDate,
        endDate,
        duration,
        reason
      },
      { id: user.id, name: user.name, role: user.role }
    );

    setSuccessMsg('Leave application submitted to HOD for approval and timetable substitution.');
    setShowApplyModal(false);
    setReason('');
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-600" />
            <span>Staff Leave Applications</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Apply for personal, medical, or official on-duty leave with automatic conflict notifications.
          </p>
        </div>

        <button
          onClick={() => setShowApplyModal(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Apply for Leave</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* LEAVES TABLE */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900">My Leave Applications</h3>
          <span className="text-xs font-semibold px-2.5 py-1 bg-gray-200/70 text-gray-700 rounded-lg">
            {myLeaves.length} Records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-gray-50 text-gray-600 uppercase tracking-wider font-semibold border-b border-gray-200">
              <tr>
                <th className="py-2.5 px-4">Leave Type</th>
                <th className="py-2.5 px-4">Date Range</th>
                <th className="py-2.5 px-4">Duration</th>
                <th className="py-2.5 px-4">Reason</th>
                <th className="py-2.5 px-4">HOD Remarks</th>
                <th className="py-2.5 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {myLeaves.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-400">
                    No leave requests on record.
                  </td>
                </tr>
              ) : (
                myLeaves.map(l => (
                  <tr key={l.id} className="hover:bg-gray-50/70 transition">
                    <td className="py-3 px-4 font-bold text-indigo-700">{l.leaveType}</td>
                    <td className="py-3 px-4 font-mono text-gray-700">{l.startDate} to {l.endDate}</td>
                    <td className="py-3 px-4 text-gray-600">{l.duration}</td>
                    <td className="py-3 px-4 text-gray-800 max-w-xs truncate">{l.reason}</td>
                    <td className="py-3 px-4 text-gray-500 italic">{l.remarks || 'None'}</td>
                    <td className="py-3 px-4 text-right">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        l.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        l.status === 'REJECTED' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                        'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* APPLY MODAL */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900">Apply for Staff Leave</h3>
              <button onClick={() => setShowApplyModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <form onSubmit={handleApply} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Leave Type</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value as any)}
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                >
                  <option value="CASUAL">Casual Leave (CL)</option>
                  <option value="MEDICAL">Medical Leave (ML)</option>
                  <option value="ON_DUTY">On Duty (OD - Official)</option>
                  <option value="OFFICIAL">Official College Assignment</option>
                  <option value="OTHER">Other Authorized Leave</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">From Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">To Date</label>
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
                <label className="block font-semibold text-gray-700 mb-1">Duration</label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value as any)}
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                >
                  <option value="FULL_DAY">Full Day</option>
                  <option value="HALF_DAY_FN">Forenoon Half (FN)</option>
                  <option value="HALF_DAY_AN">Afternoon Half (AN)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Reason for Leave</label>
                <textarea
                  rows={3}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Specify brief reason for absence..."
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                />
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm"
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};


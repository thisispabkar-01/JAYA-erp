import React, { useState } from 'react';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Calendar, Plus, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { StudentLeaveRequest } from '../../types';

export const StudentLeavesPage: React.FC = () => {
  const { user } = useAuth();
  const today = getCollegeTodayDate();
  const studentId = user?.id || 'stud-110824104031';
  const student = dbService.getStudents().find(s => s.id === studentId || s.regNo === user?.identifier);

  const [leaveType, setLeaveType] = useState<'LEAVE' | 'ON_DUTY'>('ON_DUTY');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [reason, setReason] = useState('Participating in State Level Technical Symposium / Hackathon');
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // In-memory student leaves
  const [requests, setRequests] = useState<StudentLeaveRequest[]>([
    {
      id: 'req-01',
      studentId,
      studentName: user?.name || 'KARTHICK J',
      regNo: user?.identifier || '110824104031',
      classId: student?.classId || 'cls-3-cse-a',
      className: student?.className || 'III CSE A',
      leaveType: 'ON_DUTY',
      startDate: '2026-11-04',
      endDate: '2026-11-04',
      reason: 'SEAD Hackathon presentation representation',
      status: 'APPROVED',
      remarks: 'Verified by Class Coordinator. Counted in attendance.',
      createdAt: '2026-11-03T10:00:00Z'
    }
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newReq: StudentLeaveRequest = {
      id: `req-${Date.now()}`,
      studentId,
      studentName: user?.name || 'Student',
      regNo: user?.identifier || '110824104031',
      classId: student?.classId || 'cls-3-cse-a',
      className: student?.className || 'III CSE A',
      leaveType,
      startDate,
      endDate,
      reason,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };

    setRequests(prev => [newReq, ...prev]);
    setSuccessMsg('Leave/OD application forwarded to Class Coordinator and HOD for verification.');
    setShowApplyModal(false);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-600" />
            <span>Student Leave & On-Duty (OD) Requests</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Submit medical absence, personal leave, or college-approved On-Duty permissions for academic attendance credit.
          </p>
        </div>

        <button
          onClick={() => setShowApplyModal(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Apply Leave / OD</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* REQUESTS LIST */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900">Submitted Leave & OD Records</h3>
          <span className="text-xs font-semibold px-2.5 py-1 bg-gray-100 text-gray-700 rounded-lg">
            {requests.length} Requests
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-gray-50 text-gray-600 uppercase tracking-wider font-semibold border-b border-gray-200">
              <tr>
                <th className="py-2.5 px-4">Type</th>
                <th className="py-2.5 px-4">Date Range</th>
                <th className="py-2.5 px-4">Reason</th>
                <th className="py-2.5 px-4">Coordinator Remarks</th>
                <th className="py-2.5 px-4 text-right">Approval Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {requests.map(r => (
                <tr key={r.id} className="hover:bg-gray-50/70 transition">
                  <td className="py-3 px-4 font-bold">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      r.leaveType === 'ON_DUTY' 
                        ? 'bg-sky-50 text-sky-700 border border-sky-200' 
                        : 'bg-purple-50 text-purple-700 border border-purple-200'
                    }`}>
                      {r.leaveType === 'ON_DUTY' ? 'ON DUTY (OD)' : 'LEAVE'}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-gray-700">{r.startDate} to {r.endDate}</td>
                  <td className="py-3 px-4 text-gray-800 max-w-xs truncate">{r.reason}</td>
                  <td className="py-3 px-4 text-gray-500 italic">{r.remarks || 'Under review'}</td>
                  <td className="py-3 px-4 text-right">
                    <span className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                      r.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                      r.status === 'REJECTED' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                      'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900">Submit Leave / On-Duty Request</h3>
              <button onClick={() => setShowApplyModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Request Category</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value as any)}
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                >
                  <option value="ON_DUTY">On Duty (OD - Technical Symposium / Event / Sports)</option>
                  <option value="LEAVE">Leave of Absence (Medical / Personal)</option>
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
                <label className="block font-semibold text-gray-700 mb-1">Purpose / Details</label>
                <textarea
                  rows={3}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Specify event name, venue, or reason..."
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
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};


import React, { useState } from 'react';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const CcSubmissionsPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [refreshTick, setRefreshTick] = useState(0);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const targetClassId = user?.activeCcClassId || user?.ccClassIds?.[0] || 'cls-3-cse-a';
  const targetClass = dbService.getClassById(targetClassId);
  const reports = dbService.getAllDailyReports().filter(r => r.classId === targetClassId);
  const studentLeaves = dbService.getStudentLeaves(undefined, targetClassId);

  const handleReviewStudentLeave = (requestId: string, status: 'APPROVED' | 'REJECTED') => {
    if (!user) return;
    const res = dbService.reviewStudentLeave(
      requestId,
      status,
      status === 'APPROVED'
        ? `Verified and approved by Class Coordinator (${user.name}).`
        : `Declined by Class Coordinator (${user.name}).`,
      { id: user.id, name: user.name, role: user.role }
    );
    if (res.success) {
      setRefreshTick(t => t + 1);
      setActionMsg(res.message);
      setTimeout(() => setActionMsg(null), 4000);
    }
  };

  return (
    <div className="space-y-6" key={refreshTick}>
      <div>
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-indigo-600" />
          <span>HOD Submission &amp; Approval Tracker</span>
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Follow the lifecycle of your daily consolidated attendance submissions and review student Leave/OD requests.
        </p>
      </div>

      {actionMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{actionMsg}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900">Submission History for {targetClass?.name}</h3>
          <button
            onClick={() => navigate('/cc/consolidation')}
            className="px-3 py-1.5 bg-indigo-600 text-white font-semibold text-xs rounded-lg hover:bg-indigo-700 transition"
          >
            New Submission
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-gray-50 text-gray-600 uppercase tracking-wider font-semibold border-b border-gray-200">
              <tr>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4">Version</th>
                <th className="py-2.5 px-4">Periods Consolidated</th>
                <th className="py-2.5 px-4">HOD Remarks</th>
                <th className="py-2.5 px-4 text-right">Approval Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reports.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-400">
                    No submissions recorded yet. Open Consolidation to submit today&apos;s attendance.
                  </td>
                </tr>
              ) : (
                reports.map(r => (
                  <tr key={r.id} className="hover:bg-gray-50/70 transition">
                    <td className="py-3 px-4 font-mono font-bold text-gray-900">{r.date}</td>
                    <td className="py-3 px-4 font-mono text-gray-600">v{r.version}</td>
                    <td className="py-3 px-4 font-mono text-emerald-600 font-bold">
                      {r.submittedPeriods} / 6 Periods
                    </td>
                    <td className="py-3 px-4 text-gray-600 italic">{r.hodRemarks || 'Pending review'}</td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${
                          r.status === 'APPROVED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : r.status === 'RETURNED'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-sky-50 text-sky-700 border border-sky-200'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Student Leave & OD Requests for CC Class */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900">
            Student Leave &amp; On-Duty (OD) Requests • {targetClass?.name}
          </h3>
          <span className="text-xs font-semibold px-2.5 py-1 bg-gray-100 text-gray-700 rounded-lg">
            {studentLeaves.length} Request(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-gray-50 text-gray-600 uppercase tracking-wider font-semibold border-b border-gray-200">
              <tr>
                <th className="py-2.5 px-4">Student</th>
                <th className="py-2.5 px-4">Type</th>
                <th className="py-2.5 px-4">Dates</th>
                <th className="py-2.5 px-4">Reason</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {studentLeaves.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-400">
                    No student leave or OD requests for {targetClass?.name}.
                  </td>
                </tr>
              ) : (
                studentLeaves.map(req => (
                  <tr key={req.id} className="hover:bg-gray-50/70 transition">
                    <td className="py-3 px-4">
                      <p className="font-bold text-gray-900">{req.studentName}</p>
                      <p className="text-[10px] font-mono text-gray-500">{req.regNo}</p>
                    </td>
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
                            className="px-2 py-1 rounded bg-rose-50 text-rose-700 hover:bg-rose-100 font-semibold text-[11px]"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleReviewStudentLeave(req.id, 'APPROVED')}
                            className="px-2.5 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700 font-semibold text-[11px]"
                          >
                            Approve
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-gray-400">Reviewed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

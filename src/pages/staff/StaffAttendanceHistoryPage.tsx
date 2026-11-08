import React, { useState } from 'react';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { FileText, CheckCircle2, Calendar, ShieldCheck, AlertCircle } from 'lucide-react';

export const StaffAttendanceHistoryPage: React.FC = () => {
  const { user } = useAuth();
  const today = getCollegeTodayDate();
  const staffId = user?.id || 'staff-01';

  // Get sessions marked by this staff
  const allSessions = dbService.getAttendanceSessions(today);
  const mySessions = allSessions.filter(s => s.staffId === staffId || s.staffName === user?.name);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <FileText className="w-5 h-5 text-indigo-600" />
          <span>My Attendance Submission Records</span>
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Immutable period-wise attendance snapshots submitted to Class Coordinators.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900">Submitted Attendance Sessions</h3>
          <span className="text-xs font-semibold px-2.5 py-1 bg-gray-200/70 text-gray-700 rounded-lg">
            Date: {today}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-gray-50 text-gray-600 uppercase tracking-wider font-semibold border-b border-gray-200">
              <tr>
                <th className="py-2.5 px-4">Period</th>
                <th className="py-2.5 px-4">Class</th>
                <th className="py-2.5 px-4">Course</th>
                <th className="py-2.5 px-4">Present</th>
                <th className="py-2.5 px-4">Absent</th>
                <th className="py-2.5 px-4">OD</th>
                <th className="py-2.5 px-4">Submission Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-mono">
              {mySessions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-400 font-sans">
                    No submitted attendance sessions recorded for today.
                  </td>
                </tr>
              ) : (
                mySessions.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50/70 transition">
                    <td className="py-3 px-4 font-bold text-gray-900">Period {s.periodNumber}</td>
                    <td className="py-3 px-4 font-sans font-medium text-gray-800">{s.className}</td>
                    <td className="py-3 px-4 text-indigo-700 font-bold">{s.subjectCode} - {s.subjectName}</td>
                    <td className="py-3 px-4 text-emerald-600 font-bold">{s.presentCount}</td>
                    <td className="py-3 px-4 text-rose-600 font-bold">{s.absentCount}</td>
                    <td className="py-3 px-4 text-sky-600 font-bold">{s.odCount}</td>
                    <td className="py-3 px-4 font-sans">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {s.submissionStatus}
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
  );
};


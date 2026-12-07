import React from 'react';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { CheckSquare, ShieldCheck, AlertCircle, Award } from 'lucide-react';

export const StudentAttendancePage: React.FC = () => {
  const { user } = useAuth();
  const studentId = user?.id || 'stud-110824104031';
  const student = dbService.getStudents().find(s => s.id === studentId || s.regNo === user?.identifier);
  const stats = dbService.getStudentAttendanceStats(student?.id || studentId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <CheckSquare className="w-5 h-5 text-indigo-600" />
          <span>My Official Attendance Record</span>
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Student Register Number: <strong className="text-gray-800 font-mono">{user?.identifier || '110824104031'}</strong> • Class: {student?.className || 'III CSE A'}
        </p>
      </div>

      {/* OVERALL PERCENTAGE CARD */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Anna University Compliance</span>
          <h2 className="text-xl font-bold text-gray-900">Mandatory Attendance Status</h2>
          <p className="text-xs text-gray-500">Minimum 75% required for examination hall ticket eligibility.</p>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <span className="text-xs font-semibold text-gray-500 block">Overall Percentage</span>
            <span className={`text-3xl font-black ${stats.overallPercentage >= 75 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {stats.overallPercentage}%
            </span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
            ELIGIBLE
          </div>
        </div>
      </div>

      {/* SUBJECT BREAKDOWN TABLE */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900">Course-Wise Attendance Calculation</h3>
          <span className="text-xs font-semibold px-2.5 py-1 bg-gray-100 text-gray-700 rounded-lg">
            Odd Semester 2026-2027
          </span>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-xs text-left min-w-[600px]">
            <thead className="bg-gray-50 text-gray-600 uppercase tracking-wider font-semibold border-b border-gray-200">
              <tr>
                <th className="py-2.5 px-4">Subject Code</th>
                <th className="py-2.5 px-4">Subject Name</th>
                <th className="py-2.5 px-4 text-center">Conducted</th>
                <th className="py-2.5 px-4 text-center">Attended</th>
                <th className="py-2.5 px-4 text-center">Absent</th>
                <th className="py-2.5 px-4 text-right">Attendance %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-mono">
              {stats.subjectStats.map(s => (
                <tr key={s.subjectCode} className="hover:bg-gray-50/70 transition">
                  <td className="py-3 px-4 font-bold text-indigo-700">{s.subjectCode}</td>
                  <td className="py-3 px-4 font-sans font-medium text-gray-800">{s.subjectName}</td>
                  <td className="py-3 px-4 text-center">{s.total}</td>
                  <td className="py-3 px-4 text-center font-bold text-emerald-600">{s.attended}</td>
                  <td className="py-3 px-4 text-center font-bold text-rose-600">{s.total - s.attended}</td>
                  <td className="py-3 px-4 text-right font-bold text-indigo-700">{s.percentage}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};


import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { 
  Award, CheckSquare, Clock, AlertTriangle, ShieldCheck, 
  ArrowRight, Download, Users, CheckCircle2 
} from 'lucide-react';

export const CcDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = getCollegeTodayDate();

  // Find class where this staff is CC (or default to III CSE A)
  const classes = dbService.getClasses();
  const activeCcInfo = dbService.getActiveCCForClass('cls-3-cse-a', today);
  const targetClass = classes.find(c => c.id === 'cls-3-cse-a') || classes[0];

  const consolidation = dbService.getDailyConsolidationStatus(targetClass.id, today);
  const students = dbService.getStudents(targetClass.id);
  const report = dbService.getClassDailyReport(targetClass.id, today);

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-sky-950 to-indigo-950 rounded-2xl p-4 sm:p-6 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-sky-500/30 text-sky-300 border border-sky-400/30">
              Class Coordinator Portal
            </span>
            <span className="text-xs text-gray-400">• Class: {targetClass.name}</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold mt-1 text-white">
            Daily Attendance Consolidation Desk
          </h1>
          <p className="text-xs text-gray-300 mt-1 max-w-xl">
            Monitor period-wise attendance submissions from subject faculty, identify missing sessions, review student attendance matrices, and submit official daily reports to HOD.
          </p>
        </div>

        <button
          onClick={() => navigate('/cc/consolidation')}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs shadow-md transition flex items-center justify-center gap-2"
        >
          <Award className="w-4 h-4" />
          <span>Open Consolidation Engine</span>
        </button>
      </div>

      {/* METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs text-gray-500 font-medium">Assigned Class</p>
          <h3 className="text-xl font-bold text-gray-900 mt-0.5">{targetClass.name}</h3>
          <p className="text-[10px] text-gray-500 font-semibold mt-0.5">{students.length} Enrolled Students</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs text-gray-500 font-medium">Submitted Periods</p>
          <h3 className="text-xl font-bold text-emerald-600 mt-0.5">{consolidation.submittedCount} / 6 Periods</h3>
          <p className="text-[10px] text-emerald-600 font-semibold mt-0.5">Faculty Marked</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs text-gray-500 font-medium">Pending Submissions</p>
          <h3 className="text-xl font-bold text-amber-600 mt-0.5">{consolidation.pendingCount} Periods</h3>
          <p className="text-[10px] text-amber-600 font-semibold mt-0.5">Awaiting Faculty</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs text-gray-500 font-medium">HOD Approval Status</p>
          <h3 className="text-xl font-bold text-indigo-700 mt-0.5">{report?.status || 'DRAFT'}</h3>
          <p className="text-[10px] text-gray-500 font-semibold mt-0.5">Version {report?.version || 1}</p>
        </div>
      </div>

      {/* PERIOD-WISE SUBMISSIONS MONITOR TABLE */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Today's Period-Wise Subject Submissions</h3>
            <p className="text-xs text-gray-500">Live feed of submissions from subject teachers for {targetClass.name}</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-sky-50 text-sky-700 rounded-lg">
            Date: {today}
          </span>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-xs text-left min-w-[600px]">
            <thead className="bg-gray-50 text-gray-600 uppercase tracking-wider font-semibold border-b border-gray-200">
              <tr>
                <th className="py-2.5 px-4">Period</th>
                <th className="py-2.5 px-4">Subject Course</th>
                <th className="py-2.5 px-4">Subject Teacher</th>
                <th className="py-2.5 px-4">Submission Status</th>
                <th className="py-2.5 px-4 text-right">Attendance Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {consolidation.periodStatuses.map(p => (
                <tr key={p.periodNumber} className="hover:bg-gray-50/70 transition">
                  <td className="py-3 px-4 font-bold text-gray-900 font-mono">Period {p.periodNumber}</td>
                  <td className="py-3 px-4 font-bold text-indigo-700">{p.subjectCode} - {p.subjectName}</td>
                  <td className="py-3 px-4 text-gray-700">{p.staffName}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      p.isSubmitted 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {p.isSubmitted ? 'SUBMITTED' : 'PENDING'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {p.session ? (
                      <span className="font-mono text-gray-700">
                        <strong className="text-emerald-600">{p.session.presentCount} Present</strong> / <strong className="text-rose-600">{p.session.absentCount} Absent</strong>
                      </span>
                    ) : (
                      <span className="text-amber-600 italic">Faculty marking pending</span>
                    )}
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


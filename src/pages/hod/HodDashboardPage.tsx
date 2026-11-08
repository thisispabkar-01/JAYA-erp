import React from 'react';
import { useNavigate } from 'react-router-dom';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { 
  Users, CheckCircle2, Clock, Calendar, Award, AlertTriangle, 
  ArrowUpRight, School, UserCheck, ShieldCheck, ChevronRight,
  TrendingUp, BarChart3
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, 
  CartesianGrid, PieChart, Pie, Cell 
} from 'recharts';

export const HodDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const today = getCollegeTodayDate();

  const students = dbService.getStudents();
  const staff = dbService.getStaff();
  const classes = dbService.getClasses();
  const leaves = dbService.getStaffLeaves();
  const pendingLeaves = leaves.filter(l => l.status === 'PENDING');
  const reports = dbService.getAllDailyReports();
  const pendingReports = reports.filter(r => r.status === 'SUBMITTED');
  const exams = dbService.getExaminations();

  // Metrics
  const totalStudents = students.length;
  const totalStaff = staff.length;
  const totalClasses = classes.length;
  const pendingCCSubmissions = pendingReports.length;

  // Chart Data: Attendance by Class
  const classAttendanceData = [
    { name: 'III CSE A', attendance: 92.4, target: 85 },
    { name: 'III CSE B', attendance: 88.1, target: 85 },
    { name: 'IV CSE A', attendance: 94.6, target: 85 },
    { name: 'II CSE A', attendance: 86.8, target: 85 },
  ];

  // Daily Period Submission Stats
  const periodSubmissionData = [
    { period: 'P1 (08:30)', submitted: 4, pending: 0 },
    { period: 'P2 (09:20)', submitted: 4, pending: 0 },
    { period: 'P3 (10:30)', submitted: 3, pending: 1 },
    { period: 'P4 (11:20)', submitted: 2, pending: 2 },
    { period: 'P5 (01:00)', submitted: 1, pending: 3 },
    { period: 'P6 (01:50)', submitted: 0, pending: 4 },
  ];

  // Low attendance students filter
  const lowAttendanceStudents = students.slice(0, 5).map((st, i) => ({
    regNo: st.regNo,
    name: st.name,
    className: st.className,
    percentage: 71.5 - i * 1.8
  }));

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-gray-900 to-indigo-950 rounded-2xl p-4 sm:p-6 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-500/30 text-indigo-300 border border-indigo-400/30">
              Department Administration Portal
            </span>
            <span className="text-xs text-gray-400">• Academic Year 2026-2027 (Odd Semester)</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold mt-1 text-white">
            Welcome, Dr. K. Ramesh (Head of Department)
          </h1>
          <p className="text-xs text-gray-300 mt-1 max-w-xl">
            Department of Computer Science & Engineering. Review real-time student attendance, approve daily Class Coordinator submissions, manage timetable substitutions, and oversee academic activities.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={() => navigate('/hod/submissions')}
            className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md hover:shadow-indigo-500/20 transition flex items-center justify-center gap-1.5"
          >
            <Award className="w-4 h-4" />
            <span>Review CC Submissions</span>
            {pendingCCSubmissions > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-rose-500 text-white rounded-full text-[10px] font-bold">
                {pendingCCSubmissions}
              </span>
            )}
          </button>
          <button
            onClick={() => navigate('/hod/timetable')}
            className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 font-semibold text-xs border border-gray-700 transition flex items-center justify-center gap-1.5"
          >
            <Clock className="w-4 h-4" />
            <span>Master Timetable</span>
          </button>
        </div>
      </div>

      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Total Enrolled</p>
            <h3 className="text-xl font-bold text-gray-900">{totalStudents} Students</h3>
            <p className="text-[10px] text-emerald-600 font-semibold mt-0.5">Across 4 Active Classes</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold">
            <School className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Faculty & Staff</p>
            <h3 className="text-xl font-bold text-gray-900">{totalStaff} Faculty</h3>
            <p className="text-[10px] text-gray-500 font-semibold mt-0.5">100% Assigned to Timetable</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Pending CC Reports</p>
            <h3 className="text-xl font-bold text-gray-900">{pendingCCSubmissions} For Approval</h3>
            <p className="text-[10px] text-amber-600 font-semibold mt-0.5">Requires HOD Sign-off</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Staff Leaves Pending</p>
            <h3 className="text-xl font-bold text-gray-900">{pendingLeaves.length} Requests</h3>
            <p className="text-[10px] text-purple-600 font-semibold mt-0.5">Substitution Required</p>
          </div>
        </div>
      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Class-wise Attendance Performance */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Class-wise Attendance Performance</h3>
              <p className="text-xs text-gray-500">Current Semester Average vs 85% Benchmark</p>
            </div>
            <span className="text-xs font-semibold px-2 py-1 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> Department Avg: 90.5%
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={classAttendanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[60, 100]} tick={{ fontSize: 11 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', borderRadius: '8px', color: '#fff', fontSize: '12px' }} 
                  formatter={(val: any) => [`${val}%`, 'Attendance']}
                />
                <Bar dataKey="attendance" fill="#4F46E5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Today's Period-wise Attendance Submission Progress */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Period-wise Submission Progress (Today)</h3>
              <p className="text-xs text-gray-500">Live monitoring of Period Attendance Submissions across all classes</p>
            </div>
            <span className="text-xs font-semibold px-2 py-1 bg-indigo-50 text-indigo-700 rounded-lg">
              Date: {today}
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={periodSubmissionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 4]} tick={{ fontSize: 11 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', borderRadius: '8px', color: '#fff', fontSize: '12px' }} 
                />
                <Bar dataKey="submitted" name="Submitted Classes" fill="#16A34A" stackId="a" radius={[0, 0, 0, 0]} />
                <Bar dataKey="pending" name="Pending Submission" fill="#E2E8F0" stackId="a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* TABLES ROW: Pending Actions & Low Attendance Warnings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Submissions & Approvals */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Class Coordinator Daily Submissions</h3>
              <p className="text-xs text-gray-500">Subject Staff → Class Coordinator → HOD Approval workflow</p>
            </div>
            <button 
              onClick={() => navigate('/hod/submissions')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              View All Submissions <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-xs text-left min-w-[550px]">
              <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider font-semibold border-y border-gray-100">
                <tr>
                  <th className="py-2.5 px-3">Class</th>
                  <th className="py-2.5 px-3">Class Coordinator</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Periods</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr className="hover:bg-gray-50/80 transition">
                  <td className="py-3 px-3 font-bold text-gray-900">III CSE A</td>
                  <td className="py-3 px-3 text-gray-700">Prof. S. Karthikeyan</td>
                  <td className="py-3 px-3 text-gray-500">{today}</td>
                  <td className="py-3 px-3 text-gray-700 font-mono">6 / 6 Submitted</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      SUBMITTED
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => navigate('/hod/submissions')}
                      className="px-2.5 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-semibold text-[11px] transition"
                    >
                      Review & Approve
                    </button>
                  </td>
                </tr>

                <tr className="hover:bg-gray-50/80 transition">
                  <td className="py-3 px-3 font-bold text-gray-900">III CSE B</td>
                  <td className="py-3 px-3 text-gray-700">Dr. P. Priya</td>
                  <td className="py-3 px-3 text-gray-500">{today}</td>
                  <td className="py-3 px-3 text-gray-700 font-mono">5 / 6 (P6 Pending)</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-600">
                      IN PROGRESS
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span className="text-[11px] text-gray-400">Awaiting CC</span>
                  </td>
                </tr>

                <tr className="hover:bg-gray-50/80 transition">
                  <td className="py-3 px-3 font-bold text-gray-900">IV CSE A</td>
                  <td className="py-3 px-3 text-gray-700">Prof. M. Suresh</td>
                  <td className="py-3 px-3 text-gray-500">{today}</td>
                  <td className="py-3 px-3 text-gray-700 font-mono">6 / 6 Submitted</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      APPROVED
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span className="text-[11px] text-emerald-600 font-medium">Locked</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Attendance Alert (<75%) */}
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5 text-rose-600">
                <AlertTriangle className="w-4 h-4" />
                <span>Low Attendance Alert</span>
              </h3>
              <p className="text-xs text-gray-500">Students below 75% mandatory threshold</p>
            </div>
          </div>

          <div className="space-y-3">
            {lowAttendanceStudents.map((st) => (
              <div key={st.regNo} className="p-2.5 rounded-xl bg-rose-50/40 border border-rose-100 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-gray-900">{st.name}</p>
                  <p className="text-[10px] text-gray-500 font-mono">{st.regNo} • {st.className}</p>
                </div>
                <div className="text-right">
                  <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-100 text-rose-700">
                    {st.percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => navigate('/hod/reports')}
            className="w-full mt-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition text-center"
          >
            Generate Low Attendance Report
          </button>
        </div>
      </div>
    </div>
  );
};


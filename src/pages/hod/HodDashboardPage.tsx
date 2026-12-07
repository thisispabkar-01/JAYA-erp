import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dbService, getCollegeTodayDate } from '../../services/db';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export const HodDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = getCollegeTodayDate();
  const isPrincipal = user?.role === 'PRINCIPAL';

  const allDepartments = dbService.getDepartments();
  const [selectedDept, setSelectedDept] = useState<string>(
    isPrincipal ? 'ALL' : user?.departmentCode || 'CSE'
  );
  const deptScope = isPrincipal ? selectedDept : user?.departmentCode || 'CSE';

  const classes = useMemo(
    () => (deptScope === 'ALL' ? dbService.getClasses() : dbService.getClasses(deptScope)),
    [deptScope]
  );
  const classIds = useMemo(() => new Set(classes.map(c => c.id)), [classes]);

  const students = useMemo(
    () => (deptScope === 'ALL' ? dbService.getStudents() : dbService.getStudents(undefined, deptScope)),
    [deptScope]
  );
  const staff = useMemo(
    () => (deptScope === 'ALL' ? dbService.getStaff() : dbService.getStaff(deptScope)),
    [deptScope]
  );
  const leaves = useMemo(
    () => dbService.getStaffLeaves(undefined, deptScope),
    [deptScope]
  );
  const pendingLeaves = leaves.filter(l => l.status === 'PENDING');

  const reports = useMemo(
    () => dbService.getAllDailyReports().filter(r => classIds.has(r.classId)),
    [classIds]
  );
  const pendingReports = reports.filter(r => r.status === 'SUBMITTED');

  const todaySessions = useMemo(
    () => dbService.getAttendanceSessions(today).filter(s => classIds.has(s.classId)),
    [today, classIds]
  );

  const totalStudents = students.length;
  const totalClasses = classes.length;
  const pendingCCSubmissions = pendingReports.length;

  const totalPresent = todaySessions.reduce((acc, s) => acc + s.presentCount, 0);
  const totalAbsent = todaySessions.reduce((acc, s) => acc + s.absentCount, 0);
  const totalOD = todaySessions.reduce((acc, s) => acc + s.odCount, 0);
  const totalRecs = totalPresent + totalAbsent + totalOD;

  const presentPct = totalRecs > 0 ? Math.round((totalPresent / totalRecs) * 100) : 0;
  const absentPct = totalRecs > 0 ? Math.round((totalAbsent / totalRecs) * 100) : 0;
  const odPct = totalRecs > 0 ? Math.max(0, 100 - presentPct - absentPct) : 0;
  const overallAttendanceRate = presentPct + odPct;

  const attendanceMixData =
    totalRecs > 0
      ? [
          { name: 'Present', value: presentPct, color: '#1A5E48' },
          { name: 'Absent', value: absentPct, color: '#9E2A2B' },
          { name: 'On duty', value: odPct, color: '#E5A93C' },
        ]
      : [{ name: 'No sessions yet', value: 100, color: '#EFE9DC' }];

  const approvedCount = reports.filter(r => r.status === 'APPROVED').length;
  const returnedCount = reports.filter(r => r.status === 'RETURNED').length;
  const lifecycleTotal = approvedCount + pendingCCSubmissions + returnedCount + todaySessions.length;

  const lifecycleData =
    lifecycleTotal > 0
      ? [
          { name: 'Approved', value: approvedCount, color: '#15362B' },
          { name: 'Submitted reports', value: pendingCCSubmissions, color: '#1A5E48' },
          { name: 'Marked periods', value: todaySessions.length, color: '#8DB9A8' },
          { name: 'Returned', value: returnedCount, color: '#9E2A2B' },
        ].filter(d => d.value > 0)
      : [{ name: 'No activity yet', value: 100, color: '#EFE9DC' }];

  // For Principal (ALL): show top departments; for HOD (or filtered dept): show classes in that department
  const distributionBars = useMemo(() => {
    if (isPrincipal && deptScope === 'ALL') {
      const deptCounts = new Map<string, number>();
      students.forEach(s => {
        deptCounts.set(s.departmentCode, (deptCounts.get(s.departmentCode) || 0) + 1);
      });
      return Array.from(deptCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([label, count]) => ({ label, count }));
    }
    return classes
      .map(c => ({
        label: c.name,
        count: students.filter(s => s.classId === c.id).length,
      }))
      .sort((a, b) => b.count - a.count);
  }, [isPrincipal, deptScope, students, classes]);

  const maxBarCount = Math.max(1, ...distributionBars.map(d => d.count));

  const yearData = [1, 2, 3, 4].map(yr => ({
    year: `Year ${yr}`,
    students: students.filter(s => s.year === yr).length,
  }));

  const currentDeptObj = allDepartments.find(d => d.code === deptScope);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B2A23]">
            {isPrincipal
              ? deptScope === 'ALL'
                ? 'Principal Dashboard · All Departments'
                : `Principal Overview · ${currentDeptObj?.code || deptScope}`
              : `${user?.departmentCode || 'Department'} HOD Dashboard`}
          </h1>
          <p className="text-xs text-[#647068] mt-1">
            {today} · {deptScope === 'ALL' ? `${allDepartments.length} departments` : currentDeptObj?.name || deptScope} · {staff.length} faculty · {totalStudents} enrolled students
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPrincipal && (
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white border border-[#DCD4C1] text-xs font-semibold text-[#1B2A23]"
            >
              <option value="ALL">All Departments ({allDepartments.length})</option>
              {allDepartments.map(d => (
                <option key={d.id} value={d.code}>
                  {d.code} — {d.name}
                </option>
              ))}
            </select>
          )}
          <button
            onClick={() => navigate('/hod/submissions')}
            className="px-4 py-2 rounded-xl bg-[#1A5E48] hover:bg-[#134A38] text-white text-xs font-semibold transition"
          >
            Review CC submissions ({pendingCCSubmissions})
          </button>
          <button
            onClick={() => navigate('/hod/timetable')}
            className="px-4 py-2 rounded-xl bg-white border border-[#DCD4C1] hover:bg-[#EFE9DC] text-[#1B2A23] text-xs font-semibold transition"
          >
            Master timetable
          </button>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="erp-card p-4">
          <p className="text-[11px] font-medium text-[#647068]">Today&apos;s attendance</p>
          <p className="font-serif-display text-3xl font-bold text-[#1B2A23] mt-1">
            {totalRecs > 0 ? `${overallAttendanceRate}%` : '—'}
          </p>
          <p className="text-[11px] font-semibold text-[#1A5E48] mt-1">Present + OD</p>
        </div>

        <div className="erp-card p-4">
          <p className="text-[11px] font-medium text-[#647068]">Sessions today</p>
          <p className="font-serif-display text-3xl font-bold text-[#1B2A23] mt-1">
            {todaySessions.length}
          </p>
          <p className="text-[11px] font-semibold text-[#945F00] mt-1">Submitted live</p>
        </div>

        <div className="erp-card p-4">
          <p className="text-[11px] font-medium text-[#647068]">Academic classes</p>
          <p className="font-serif-display text-3xl font-bold text-[#1B2A23] mt-1">
            {totalClasses}
          </p>
          <p className="text-[11px] text-[#647068] mt-1">
            {staff.length} faculty · {totalStudents} students
          </p>
        </div>

        <div className="erp-card p-4">
          <p className="text-[11px] font-medium text-[#647068]">Pending reviews</p>
          <p className="font-serif-display text-3xl font-bold text-[#1B2A23] mt-1">
            {pendingCCSubmissions}
          </p>
          <p className="text-[11px] font-semibold text-[#945F00] mt-1">Waiting for approval</p>
        </div>

        <div className="erp-card p-4 col-span-2 sm:col-span-1">
          <p className="text-[11px] font-medium text-[#647068]">Pending staff leaves</p>
          <p className="font-serif-display text-3xl font-bold text-[#1B2A23] mt-1">
            {pendingLeaves.length}
          </p>
          <p className="text-[11px] font-semibold text-[#9E2A2B] mt-1">Leave requests</p>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="erp-card p-5">
          <h3 className="font-serif-display text-base font-bold text-[#1B2A23]">
            Attendance mix today
          </h3>
          <div className="mt-4 flex flex-col sm:flex-row items-center gap-6">
            <div className="w-36 h-36 relative flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={attendanceMixData}
                    dataKey="value"
                    innerRadius={42}
                    outerRadius={62}
                    strokeWidth={0}
                  >
                    {attendanceMixData.map(entry => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="font-serif-display text-xl font-bold text-[#1B2A23]">
                  {totalRecs > 0 ? `${overallAttendanceRate}%` : '—'}
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5 text-xs">
              {attendanceMixData.map(item => (
                <div key={item.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#1B2A23] font-medium">
                    <span
                      className="w-2.5 h-2.5 rounded-sm inline-block"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>
                  <span className="font-semibold text-[#1B2A23]">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="erp-card p-5">
          <h3 className="font-serif-display text-base font-bold text-[#1B2A23]">
            Submission activity
          </h3>
          <div className="mt-4 flex flex-col sm:flex-row items-center gap-6">
            <div className="w-36 h-36 relative flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={lifecycleData}
                    dataKey="value"
                    innerRadius={42}
                    outerRadius={62}
                    strokeWidth={0}
                  >
                    {lifecycleData.map(entry => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="font-serif-display text-xl font-bold text-[#1B2A23]">
                  {todaySessions.length}
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2 text-xs">
              {lifecycleData.map(item => (
                <div key={item.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#1B2A23] font-medium">
                    <span
                      className="w-2.5 h-2.5 rounded-sm inline-block"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>
                  <span className="font-semibold text-[#1B2A23]">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="erp-card p-5">
          <div>
            <h3 className="font-serif-display text-base font-bold text-[#1B2A23]">
              {isPrincipal && deptScope === 'ALL'
                ? 'Enrolled students by department'
                : `Enrolled students by class (${deptScope})`}
            </h3>
            <p className="text-[11px] text-[#647068]">
              {isPrincipal && deptScope === 'ALL'
                ? 'Top departments from college roster'
                : 'Section-wise student distribution'}
            </p>
          </div>
          <div className="mt-4 space-y-3 max-h-56 overflow-y-auto pr-1">
            {distributionBars.map(item => (
              <div key={item.label} className="grid grid-cols-[95px_1fr_42px] items-center gap-3 text-xs">
                <span className="font-bold text-[#1B2A23] truncate">{item.label}</span>
                <div className="relative h-3.5 rounded-full bg-[#EFE9DC] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1A5E48]"
                    style={{ width: `${Math.round((item.count / maxBarCount) * 100)}%` }}
                  />
                </div>
                <span className="text-right font-semibold text-[#1B2A23]">{item.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="erp-card p-5">
          <div>
            <h3 className="font-serif-display text-base font-bold text-[#1B2A23]">
              Students by year of study
            </h3>
            <p className="text-[11px] text-[#647068]">1st to 4th year cohort distribution</p>
          </div>
          <div className="h-52 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearData} margin={{ top: 12, right: 16, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAE3D2" />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#647068' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#647068' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#15362B',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#FAF7F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="students" fill="#1A5E48" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Waiting for review queue */}
      <div className="erp-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-serif-display text-base font-bold text-[#1B2A23]">
            CC daily reports
          </h3>
          <button
            onClick={() => navigate('/hod/submissions')}
            className="text-xs font-semibold text-[#1A5E48] hover:underline"
          >
            View all logs →
          </button>
        </div>

        {reports.length === 0 ? (
          <div className="py-6 text-center text-xs text-[#647068]">
            No daily reports submitted by Class Coordinators in this scope yet.
          </div>
        ) : (
          <div className="divide-y divide-[#EFE9DC]">
            {reports.slice(0, 5).map(rep => (
              <div
                key={rep.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="font-bold text-[#1B2A23] min-w-[140px]">
                  {rep.className} · {rep.submittedPeriods}/{rep.scheduledPeriods} periods
                </div>
                <div className="text-[#647068] flex-1">
                  {rep.ccStaffName} · {rep.date}
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                    rep.status === 'APPROVED'
                      ? 'bg-[#DCF0E6] text-[#1A5E48]'
                      : rep.status === 'RETURNED'
                      ? 'bg-[#F9E4E2] text-[#9E2A2B]'
                      : 'bg-[#FAF0D4] text-[#945F00]'
                  }`}
                >
                  {rep.status}
                </span>
                <button
                  onClick={() => navigate('/hod/submissions')}
                  className="px-3 py-1.5 rounded-lg bg-[#1A5E48] hover:bg-[#134A38] text-white font-semibold transition"
                >
                  Review
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Nav Pills */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          onClick={() => navigate('/hod/attendance')}
          className="px-4 py-2 rounded-xl bg-white border border-[#DCD4C1] hover:bg-[#EFE9DC] text-xs font-semibold text-[#1B2A23] transition"
        >
          Live attendance
        </button>
        <button
          onClick={() => navigate('/hod/students')}
          className="px-4 py-2 rounded-xl bg-white border border-[#DCD4C1] hover:bg-[#EFE9DC] text-xs font-semibold text-[#1B2A23] transition"
        >
          Students &amp; year roster
        </button>
        <button
          onClick={() => navigate('/hod/staff')}
          className="px-4 py-2 rounded-xl bg-white border border-[#DCD4C1] hover:bg-[#EFE9DC] text-xs font-semibold text-[#1B2A23] transition"
        >
          Faculty directory
        </button>
        <button
          onClick={() => navigate('/hod/classes')}
          className="px-4 py-2 rounded-xl bg-white border border-[#DCD4C1] hover:bg-[#EFE9DC] text-xs font-semibold text-[#1B2A23] transition"
        >
          Classes &amp; sections
        </button>
        <button
          onClick={() => navigate('/hod/audit-logs')}
          className="px-4 py-2 rounded-xl bg-white border border-[#DCD4C1] hover:bg-[#EFE9DC] text-xs font-semibold text-[#1B2A23] transition"
        >
          Audit log
        </button>
      </div>
    </div>
  );
};

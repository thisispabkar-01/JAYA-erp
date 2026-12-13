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
  const pendingReports = reports.filter(r =>
    isPrincipal ? r.status === 'HOD_APPROVED' || r.status === 'SUBMITTED' : r.status === 'SUBMITTED'
  );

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
      {/* Clean Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B2A23]">
            {isPrincipal
              ? deptScope === 'ALL'
                ? 'Principal Overview · All Departments'
                : `Principal Overview · ${currentDeptObj?.code || deptScope}`
              : `${user?.departmentCode || 'Department'} HOD Overview`}
          </h1>
          <p className="text-xs text-[#647068] mt-1">
            {today} · {totalClasses} classes · {staff.length} faculty · {totalStudents} students
          </p>
        </div>

        {isPrincipal && (
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-[#DCD4C1] text-xs font-semibold text-[#1B2A23] self-start sm:self-auto"
          >
            <option value="ALL">All Departments ({allDepartments.length})</option>
            {allDepartments.map(d => (
              <option key={d.id} value={d.code}>
                {d.code} — {d.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* 3 Non-Redundant KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => navigate('/hod/attendance')}
          className="erp-card p-4 text-left hover:border-[#C9BFA8] transition"
        >
          <p className="text-[11px] font-medium text-[#647068]">Today&apos;s attendance</p>
          <p className="font-serif-display text-3xl font-bold text-[#1B2A23] mt-1">
            {totalRecs > 0 ? `${overallAttendanceRate}%` : '—'}
          </p>
          <p className="text-[11px] font-semibold text-[#1A5E48] mt-1">
            {todaySessions.length} period(s) marked today
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate('/hod/submissions')}
          className="erp-card p-4 text-left hover:border-[#C9BFA8] transition"
        >
          <p className="text-[11px] font-medium text-[#647068]">CC reports waiting review</p>
          <p className="font-serif-display text-3xl font-bold text-[#1B2A23] mt-1">
            {pendingCCSubmissions}
          </p>
          <p className="text-[11px] font-semibold text-[#945F00] mt-1">
            {reports.length} total report(s) · Open approvals →
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate('/hod/leaves')}
          className="erp-card p-4 text-left hover:border-[#C9BFA8] transition"
        >
          <p className="text-[11px] font-medium text-[#647068]">Pending staff leaves</p>
          <p className="font-serif-display text-3xl font-bold text-[#1B2A23] mt-1">
            {pendingLeaves.length}
          </p>
          <p className="text-[11px] font-semibold text-[#9E2A2B] mt-1">
            Review &amp; assign substitute →
          </p>
        </button>
      </div>

      {/* Action Queues Above the Fold */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="erp-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-display text-base font-bold text-[#1B2A23]">
              CC daily reports
            </h3>
            <button
              onClick={() => navigate('/hod/submissions')}
              className="text-xs font-semibold text-[#1A5E48] hover:underline"
            >
              Open queue →
            </button>
          </div>

          {reports.length === 0 ? (
            <div className="py-5 text-center text-xs text-[#647068]">
              No daily reports submitted by Class Coordinators yet.
            </div>
          ) : (
            <div className="divide-y divide-[#EFE9DC]">
              {reports.slice(0, 4).map(rep => (
                <div
                  key={rep.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#1B2A23] truncate">
                      {rep.className} · {rep.submittedPeriods}/{rep.scheduledPeriods} periods
                    </p>
                    <p className="text-[11px] text-[#647068] truncate">
                      {rep.ccStaffName} · {rep.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        rep.status === 'APPROVED'
                          ? 'bg-[#DCF0E6] text-[#1A5E48]'
                          : rep.status === 'HOD_APPROVED'
                          ? 'bg-[#E5EAFA] text-[#28449E]'
                          : rep.status === 'RETURNED'
                          ? 'bg-[#F9E4E2] text-[#9E2A2B]'
                          : 'bg-[#FAF0D4] text-[#945F00]'
                      }`}
                    >
                      {rep.status === 'HOD_APPROVED' ? 'Moved to Principal' : rep.status}
                    </span>
                    <button
                      onClick={() => navigate('/hod/submissions')}
                      className="px-3 py-1 rounded-lg bg-[#1A5E48] hover:bg-[#134A38] text-white font-semibold"
                    >
                      Review
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="erp-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-display text-base font-bold text-[#1B2A23]">
              Pending staff leaves
            </h3>
            <button
              onClick={() => navigate('/hod/leaves')}
              className="text-xs font-semibold text-[#1A5E48] hover:underline"
            >
              Manage leaves →
            </button>
          </div>

          {pendingLeaves.length === 0 ? (
            <div className="py-5 text-center text-xs text-[#647068]">
              No pending staff leave requests.
            </div>
          ) : (
            <div className="divide-y divide-[#EFE9DC]">
              {pendingLeaves.slice(0, 4).map(lv => (
                <div
                  key={lv.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#1B2A23] truncate">{lv.staffName}</p>
                    <p className="text-[11px] text-[#647068] truncate">
                      {lv.leaveType} · {lv.startDate} to {lv.endDate}
                    </p>
                  </div>
                  <button
                    onClick={() => navigate('/hod/leaves')}
                    className="px-3 py-1 rounded-lg bg-[#FAF0D4] border border-[#EBDAA8] text-[#945F00] font-semibold flex-shrink-0 hover:bg-[#F3E2B3]"
                  >
                    Review
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Compact Overview Analytics (below action queues) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="erp-card p-5">
          <h3 className="font-serif-display text-base font-bold text-[#1B2A23]">
            Attendance mix today
          </h3>
          <div className="mt-4 flex items-center gap-5">
            <div className="w-28 h-28 relative flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={attendanceMixData}
                    dataKey="value"
                    innerRadius={34}
                    outerRadius={50}
                    strokeWidth={0}
                    isAnimationActive={false}
                  >
                    {attendanceMixData.map(entry => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="font-serif-display text-lg font-bold text-[#1B2A23]">
                  {totalRecs > 0 ? `${overallAttendanceRate}%` : '—'}
                </span>
              </div>
            </div>

            <div className="flex-1 space-y-2 text-xs">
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
            {isPrincipal && deptScope === 'ALL'
              ? 'Students by department'
              : `Students by class (${deptScope})`}
          </h3>
          <div className="mt-3 space-y-2.5 max-h-44 overflow-y-auto pr-1">
            {distributionBars.map(item => (
              <div key={item.label} className="grid grid-cols-[85px_1fr_36px] items-center gap-2.5 text-xs">
                <span className="font-bold text-[#1B2A23] truncate">{item.label}</span>
                <div className="relative h-3 rounded-full bg-[#EFE9DC] overflow-hidden">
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
          <h3 className="font-serif-display text-base font-bold text-[#1B2A23]">
            Students by year
          </h3>
          <div className="h-44 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearData} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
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
                <Bar dataKey="students" fill="#1A5E48" radius={[6, 6, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import {
  Award,
  CheckCircle2,
  RotateCcw,
  FileText,
  Download,
  MessageSquare,
} from 'lucide-react';
import { ClassDailyReport, AttendanceStatus } from '../../types';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const SubmissionsReviewPage: React.FC = () => {
  const { user } = useAuth();
  const isPrincipal = user?.role === 'PRINCIPAL';
  const [refreshTick, setRefreshTick] = useState(0);

  const departments = useMemo(() => dbService.getDepartments(), []);
  const [selectedDept, setSelectedDept] = useState<string>(
    isPrincipal ? 'ALL' : user?.departmentCode || 'CSE'
  );
  const deptScope = isPrincipal ? selectedDept : user?.departmentCode || 'CSE';

  const classes = useMemo(
    () => (deptScope === 'ALL' ? dbService.getClasses() : dbService.getClasses(deptScope)),
    [deptScope]
  );

  const [selectedDate, setSelectedDate] = useState<string>(getCollegeTodayDate());
  const allScopedReports = useMemo(() => {
    const classIds = new Set(classes.map(c => c.id));
    return dbService.getAllDailyReports().filter(r => classIds.has(r.classId));
  }, [classes, refreshTick]);

  const priorityQueue = useMemo(() => {
    return allScopedReports.filter(r =>
      isPrincipal ? r.status === 'HOD_APPROVED' || r.status === 'SUBMITTED' : r.status === 'SUBMITTED'
    );
  }, [allScopedReports, isPrincipal]);

  const [selectedClassId, setSelectedClassId] = useState<string>(() => {
    const firstPending = priorityQueue[0]?.classId;
    if (firstPending && classes.some(c => c.id === firstPending)) return firstPending;
    const cse3a = classes.find(c => c.id === 'cls-3-cse-a')?.id;
    return cse3a || classes[0]?.id || 'cls-3-cse-a';
  });
  const [remarks, setRemarks] = useState<string>('');
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (classes.length > 0 && !classes.some(c => c.id === selectedClassId)) {
      const cse3a = classes.find(c => c.id === 'cls-3-cse-a')?.id;
      setSelectedClassId(cse3a || classes[0].id);
    }
  }, [classes, selectedClassId]);

  const activeClass = dbService.getClassById(selectedClassId);
  const deptName =
    departments.find(d => d.code === activeClass?.departmentCode)?.name ||
    activeClass?.departmentCode ||
    'Department';
  const consolidation = dbService.getDailyConsolidationStatus(selectedClassId, selectedDate);
  const students = dbService.getStudents(selectedClassId);
  const existingReport = dbService.getClassDailyReport(selectedClassId, selectedDate);
  const sessions = dbService.getAttendanceSessions(selectedDate, selectedClassId);

  // Build real live snapshot from actual recorded sessions if CC hasn't submitted yet
  const report: ClassDailyReport = useMemo(() => {
    if (existingReport) return existingReport;
    const activeCC = dbService.getActiveCCForClass(selectedClassId, selectedDate);
    const studentAttendanceSummary = students.map(st => {
      const periodStatuses: Record<number, AttendanceStatus> = {};
      let attendedCount = 0;
      let absentCount = 0;
      let odCount = 0;

      sessions.forEach(sess => {
        const rec = dbService
          .getAttendanceRecordsForSession(sess.id)
          .find(r => r.studentId === st.id);
        if (rec) {
          periodStatuses[sess.periodNumber] = rec.status;
          if (rec.status === 'PRESENT') attendedCount++;
          else if (rec.status === 'ON_DUTY') {
            odCount++;
            attendedCount++;
          } else if (rec.status === 'ABSENT') absentCount++;
        }
      });

      return {
        studentId: st.id,
        regNo: st.regNo,
        name: st.name,
        periodStatuses,
        attendedCount,
        absentCount,
        odCount,
      };
    });

    return {
      id: `rep-${selectedClassId}-${selectedDate}`,
      classId: selectedClassId,
      className: activeClass?.name || 'Class',
      date: selectedDate,
      ccStaffId: activeCC.staffId,
      ccStaffName: activeCC.staffName,
      isTemporaryCC: activeCC.isTemporary,
      status: 'DRAFT',
      scheduledPeriods: 6,
      submittedPeriods: consolidation.submittedCount,
      totalStudents: students.length,
      studentAttendanceSummary,
      version: 1,
    };
  }, [existingReport, selectedClassId, selectedDate, activeClass, students, sessions, consolidation.submittedCount, refreshTick]);

  const ensureReportExistsBeforeReview = () => {
    if (!existingReport && user) {
      dbService.submitDailyReportToHOD(selectedClassId, selectedDate, {
        id: user.id,
        name: user.name,
        role: user.role,
      });
    }
  };

  const handleApprove = () => {
    if (!user) return;
    ensureReportExistsBeforeReview();
    const action = isPrincipal ? 'APPROVE' : 'FORWARD_TO_PRINCIPAL';
    const defaultNote = isPrincipal
      ? 'Daily attendance verified and approved by Principal.'
      : 'Verified by HOD and forwarded to Principal for final approval.';

    const res = dbService.reviewDailyReport(
      report.id,
      action,
      remarks || defaultNote,
      { id: user.id, name: user.name, role: user.role }
    );
    if (res.success) {
      setRemarks('');
      setRefreshTick(t => t + 1);
      setActionSuccess(
        isPrincipal
          ? 'Attendance report has been finally approved by Principal and locked.'
          : 'Attendance report verified by HOD and moved to Principal for final approval.'
      );
      setTimeout(() => setActionSuccess(null), 5000);
    }
  };

  const handleReturn = () => {
    if (!user) return;
    if (!remarks) {
      alert('Please specify the remarks/reason for returning the attendance report to the Class Coordinator.');
      return;
    }
    ensureReportExistsBeforeReview();
    const res = dbService.reviewDailyReport(
      report.id,
      'RETURN',
      remarks,
      { id: user.id, name: user.name, role: user.role }
    );
    if (res.success) {
      setRefreshTick(t => t + 1);
      setActionSuccess('Report returned to Class Coordinator for correction. Notification sent.');
      setTimeout(() => setActionSuccess(null), 5000);
    }
  };

  const handleExportExcel = () => {
    const rows = report.studentAttendanceSummary.map((s, idx) => ({
      'S.No': idx + 1,
      'Register Number': s.regNo,
      'Student Name': s.name,
      'Period 1': s.periodStatuses[1] || 'PENDING',
      'Period 2': s.periodStatuses[2] || 'PENDING',
      'Period 3': s.periodStatuses[3] || 'PENDING',
      'Period 4': s.periodStatuses[4] || 'PENDING',
      'Period 5': s.periodStatuses[5] || 'PENDING',
      'Period 6': s.periodStatuses[6] || 'PENDING',
      'Attended Periods': s.attendedCount,
      'Absent Periods': s.absentCount,
      'OD Periods': s.odCount,
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Daily Attendance');
    XLSX.writeFile(wb, `${report.className}_Attendance_${selectedDate}.xlsx`);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF('landscape');
    doc.setFontSize(14);
    doc.text('JAYA ENGINEERING COLLEGE - CHENNAI', 14, 15);
    doc.setFontSize(10);
    doc.text(`Department of ${deptName} • Daily Attendance Report`, 14, 22);
    doc.text(
      `Class: ${report.className} | Date: ${report.date} | Class Coordinator: ${report.ccStaffName} | Status: ${report.status}`,
      14,
      28
    );

    const tableData = report.studentAttendanceSummary.slice(0, 35).map((s, idx) => [
      idx + 1,
      s.regNo,
      s.name,
      s.periodStatuses[1] || '-',
      s.periodStatuses[2] || '-',
      s.periodStatuses[3] || '-',
      s.periodStatuses[4] || '-',
      s.periodStatuses[5] || '-',
      s.periodStatuses[6] || '-',
      s.attendedCount,
      s.absentCount,
    ]);

    autoTable(doc, {
      startY: 34,
      head: [['#', 'Reg No', 'Student Name', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'Att', 'Abs']],
      body: tableData,
      theme: 'grid',
      styles: { fontSize: 8 },
      headStyles: { fillColor: [17, 24, 39] },
    });

    const finalY = (doc as any).lastAutoTable?.finalY || 150;
    doc.setFontSize(9);
    doc.text('__________________________', 20, finalY + 25);
    doc.text('Class Coordinator Signature', 20, finalY + 30);

    doc.text('__________________________', 220, finalY + 25);
    doc.text(`Head of Department (${activeClass?.departmentCode || 'DEPT'})`, 220, finalY + 30);

    doc.save(`${report.className}_Report_${selectedDate}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-600" />
            <span>Class Coordinator Attendance Approvals</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Subject Staff → Class Coordinator → <strong>HOD Review</strong> → <strong>{isPrincipal ? 'Principal Final Sign-off (Active)' : 'Principal Final Approval'}</strong>
          </p>
        </div>

        {/* Selectors */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          {isPrincipal && (
            <div className="flex-1 sm:flex-initial">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
                Department
              </label>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full sm:w-auto text-xs border border-gray-300 rounded-lg px-2.5 py-1.5 bg-white font-medium"
              >
                <option value="ALL">All Departments</option>
                {departments.map(d => (
                  <option key={d.id} value={d.code}>
                    {d.code}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex-1 sm:flex-initial">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
              Academic Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full sm:w-auto text-xs border border-gray-300 rounded-lg px-2.5 py-1.5 bg-white font-medium"
            />
          </div>

          <div className="flex-1 sm:flex-initial">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
              Select Class
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full sm:w-auto text-xs border border-gray-300 rounded-lg px-2.5 py-1.5 bg-white font-medium"
            >
              {classes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {priorityQueue.length > 0 && (
        <div className="bg-[#FAF6EC] border border-[#E2DAC7] rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2.5">
          <div className="text-xs text-[#1B2A23]">
            <span className="font-bold">
              {isPrincipal ? 'Pending Principal Approval Queue:' : 'Pending HOD Review Queue:'}
            </span>{' '}
            <span className="text-[#536159]">Select a class report to inspect and action.</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {priorityQueue.map(q => (
              <button
                key={q.id}
                onClick={() => {
                  setSelectedClassId(q.classId);
                  setSelectedDate(q.date);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  q.classId === selectedClassId && q.date === selectedDate
                    ? 'bg-[#15362B] text-white border-[#15362B]'
                    : 'bg-white text-[#1B2A23] border-[#DCD4C1] hover:bg-[#EFE9DC]'
                }`}
              >
                {q.className} · {q.date} ({q.status === 'HOD_APPROVED' ? 'From HOD' : 'From CC'})
              </button>
            ))}
          </div>
        </div>
      )}

      {actionSuccess && (
        <div className="p-3 sm:p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* SUBMISSION SNAPSHOT OVERVIEW CARD */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 sm:pb-6 border-b border-gray-100 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-gray-900">{report.className}</span>
              <span
                className={`px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider ${
                  report.status === 'APPROVED'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : report.status === 'HOD_APPROVED'
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                    : report.status === 'RETURNED'
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : report.status === 'DRAFT'
                    ? 'bg-gray-100 text-gray-700 border border-gray-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
              >
                {report.status === 'HOD_APPROVED' ? 'MOVED TO PRINCIPAL' : report.status} (Version {report.version})
              </span>
            </div>
            <p className="text-xs text-gray-500">
              Class Coordinator: <strong className="text-gray-800">{report.ccStaffName}</strong>
              {report.isTemporaryCC && (
                <span className="text-amber-600 font-semibold ml-1">(Temporary CC)</span>
              )}
              {' • '} Date: <strong className="text-gray-800">{report.date}</strong>
              {report.hodApprovedBy && (
                <>
                  {' • '} HOD Verified: <strong className="text-indigo-700">{report.hodApprovedBy}</strong>
                </>
              )}
            </p>
            {report.hodRemarks && (
              <p className="text-xs text-indigo-700 bg-indigo-50/70 border border-indigo-100 rounded-lg px-2.5 py-1 inline-block">
                HOD Note: {report.hodRemarks}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <button
              onClick={handleExportExcel}
              className="flex-1 sm:flex-initial px-3 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Excel</span>
            </button>
            <button
              onClick={handleExportPDF}
              className="flex-1 sm:flex-initial px-3 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition flex items-center justify-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>

        {/* Period-wise Submission Status Grid */}
        <div className="py-4 border-b border-gray-100">
          <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            Period-Wise Staff Submissions ({selectedDate})
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 text-xs">
            {consolidation.periodStatuses.map(p => (
              <div
                key={p.periodNumber}
                className={`p-3 rounded-xl border ${
                  p.isSubmitted
                    ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50/40 border-amber-200 text-amber-900'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold">Period {p.periodNumber}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                      p.isSubmitted
                        ? 'bg-emerald-200 text-emerald-800'
                        : 'bg-amber-200 text-amber-800'
                    }`}
                  >
                    {p.isSubmitted ? 'SUBMITTED' : 'PENDING'}
                  </span>
                </div>
                <p className="font-semibold text-gray-800 truncate">{p.subjectCode}</p>
                <p className="text-[10px] text-gray-500 truncate">{p.staffName}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Action Panel */}
        <div className="pt-4 flex flex-col md:flex-row items-end justify-between gap-4">
          <div className="w-full md:max-w-xl">
            <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
              <span>{isPrincipal ? 'Principal Remarks / Final Approval Notes' : 'HOD Remarks / Correction Notes'}</span>
            </label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder={
                isPrincipal
                  ? 'e.g. Reviewed HOD verification and approved for institutional record.'
                  : 'e.g. Verified all 6 periods, forwarding to Principal for final sign-off.'
              }
              className="w-full text-xs border border-gray-300 rounded-lg px-3 py-2 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <button
              onClick={handleReturn}
              disabled={report.status === 'APPROVED' || (!isPrincipal && report.status === 'HOD_APPROVED')}
              className="flex-1 md:flex-none px-4 py-2.5 rounded-xl border border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 font-semibold text-xs transition flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Return to CC</span>
            </button>
            <button
              onClick={handleApprove}
              disabled={report.status === 'APPROVED' || (!isPrincipal && report.status === 'HOD_APPROVED')}
              className="flex-1 md:flex-none px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs shadow-md hover:shadow-emerald-500/20 transition flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {report.status === 'APPROVED'
                  ? 'Approved & Locked'
                  : !isPrincipal && report.status === 'HOD_APPROVED'
                  ? 'Moved to Principal'
                  : isPrincipal
                  ? 'Final Approve & Lock'
                  : 'Verify & Move to Principal'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* STUDENT-WISE CONSOLIDATED REGISTER TABLE */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Student-Wise Consolidated Daily Register</h3>
            <p className="text-xs text-gray-500">Period status for each student in {report.className}</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-gray-100 text-gray-700 rounded-lg">
            Total Students: {report.studentAttendanceSummary.length}
          </span>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-xs text-left min-w-[700px]">
            <thead className="bg-gray-50 text-gray-600 uppercase tracking-wider font-semibold border-y border-gray-200">
              <tr>
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Reg No</th>
                <th className="py-2.5 px-3">Student Name</th>
                <th className="py-2.5 px-2 text-center">P1</th>
                <th className="py-2.5 px-2 text-center">P2</th>
                <th className="py-2.5 px-2 text-center">P3</th>
                <th className="py-2.5 px-2 text-center">P4</th>
                <th className="py-2.5 px-2 text-center">P5</th>
                <th className="py-2.5 px-2 text-center">P6</th>
                <th className="py-2.5 px-3 text-center">Attended</th>
                <th className="py-2.5 px-3 text-center">Absent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {report.studentAttendanceSummary.map((s, idx) => (
                <tr key={s.studentId} className="hover:bg-gray-50/70 transition">
                  <td className="py-2 px-3 text-gray-400">{idx + 1}</td>
                  <td className="py-2 px-3 font-mono font-medium text-gray-900">{s.regNo}</td>
                  <td className="py-2 px-3 font-semibold text-gray-800">{s.name}</td>
                  {[1, 2, 3, 4, 5, 6].map(pNum => {
                    const st = s.periodStatuses[pNum];
                    return (
                      <td key={pNum} className="py-2 px-2 text-center">
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            st === 'PRESENT'
                              ? 'bg-emerald-100 text-emerald-800'
                              : st === 'ABSENT'
                              ? 'bg-rose-100 text-rose-800'
                              : st === 'ON_DUTY'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-gray-100 text-gray-400'
                          }`}
                        >
                          {st ? st.slice(0, 3) : '-'}
                        </span>
                      </td>
                    );
                  })}
                  <td className="py-2 px-3 text-center font-bold text-emerald-600">{s.attendedCount} / 6</td>
                  <td className="py-2 px-3 text-center font-bold text-rose-600">{s.absentCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

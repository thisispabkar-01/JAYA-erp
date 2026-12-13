import React, { useState } from 'react';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle2, Download, Printer } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const CcSubmissionsPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [refreshTick, setRefreshTick] = useState(0);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const targetClassId = user?.activeCcClassId || user?.ccClassIds?.[0] || 'cls-3-cse-a';
  const targetClass = dbService.getClassById(targetClassId);
  const students = dbService.getStudents(targetClassId);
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

  const handleExportExcel = () => {
    const data = students.map((s, idx) => {
      const stStats = dbService.getStudentAttendanceStats(s.id);
      return {
        'S.No': idx + 1,
        'Registration Number': s.regNo,
        'Student Name': s.name,
        Class: targetClass?.name,
        Conducted: stStats.totalConducted,
        Attended: stStats.totalAttended,
        Absent: stStats.totalAbsent,
        'Attendance %': `${stStats.overallPercentage}%`,
      };
    });

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Attendance Summary');
    XLSX.writeFile(wb, `${targetClass?.name}_Report.xlsx`);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF('portrait');
    doc.setFontSize(14);
    doc.text('JAYA ENGINEERING COLLEGE', 105, 16, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`${targetClass?.name || 'Class'} · Class Coordinator Attendance Report`, 105, 22, {
      align: 'center',
    });

    const rows = students.map((st, i) => {
      const stStats = dbService.getStudentAttendanceStats(st.id);
      return [
        i + 1,
        st.regNo,
        st.name,
        String(stStats.totalConducted),
        String(stStats.totalAttended),
        String(stStats.totalAbsent),
        `${stStats.overallPercentage}%`,
      ];
    });

    autoTable(doc, {
      startY: 30,
      head: [['#', 'Register No', 'Name', 'Conducted', 'Attended', 'Absent', '%']],
      body: rows,
      theme: 'grid',
      styles: { fontSize: 8 },
      headStyles: { fillColor: [21, 54, 43] },
    });

    doc.save(`${targetClass?.name}_Official_Report.pdf`);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto" key={refreshTick}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B2A23]">
            Leaves &amp; Exports · {targetClass?.name}
          </h1>
          <p className="text-xs text-[#647068] mt-1">
            Approve student Leave/OD requests, review HOD submissions, and export registers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#DCD4C1] hover:bg-[#EFE9DC] text-[#1B2A23] font-semibold text-xs transition inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Excel</span>
          </button>
          <button
            onClick={handleExportPDF}
            className="px-3.5 py-2 rounded-xl bg-[#1A5E48] hover:bg-[#134A38] text-white font-semibold text-xs transition inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Official PDF</span>
          </button>
        </div>
      </div>

      {actionMsg && (
        <div className="p-3.5 rounded-xl bg-[#DCF0E6] border border-[#BBDCCB] text-[#1A5E48] text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span className="font-medium">{actionMsg}</span>
        </div>
      )}

      {/* Priority #1: Student Leave & OD Approvals (responsive card rows — zero clipped buttons) */}
      <div className="erp-card overflow-hidden">
        <div className="p-4 border-b border-[#EFE9DC] bg-[#FCFBF8] flex items-center justify-between">
          <h2 className="font-serif-display text-base font-bold text-[#1B2A23]">
            Student Leave &amp; On-Duty Requests
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-[#FAF0D4] text-[#945F00] text-[11px] font-bold">
            {studentLeaves.filter(r => r.status === 'PENDING').length} pending
          </span>
        </div>

        {studentLeaves.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#647068]">
            No student leave or OD requests for {targetClass?.name}.
          </div>
        ) : (
          <div className="divide-y divide-[#EFE9DC]">
            {studentLeaves.map(req => (
              <div
                key={req.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-[#1B2A23]">{req.studentName}</span>
                    <span className="font-mono text-[11px] text-[#647068]">{req.regNo}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        req.leaveType === 'ON_DUTY'
                          ? 'bg-[#FAF0D4] text-[#945F00]'
                          : 'bg-[#EFE9DC] text-[#536159]'
                      }`}
                    >
                      {req.leaveType}
                    </span>
                  </div>
                  <p className="text-[#536159]">
                    <span className="font-mono font-semibold text-[#1B2A23]">
                      {req.startDate} → {req.endDate}
                    </span>{' '}
                    · {req.reason}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {req.status === 'PENDING' ? (
                    <>
                      <button
                        onClick={() => handleReviewStudentLeave(req.id, 'REJECTED')}
                        className="px-3.5 py-1.5 rounded-xl border border-[#EBC0BC] bg-[#F9E4E2] text-[#9E2A2B] hover:bg-[#F3D1CE] font-semibold"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => handleReviewStudentLeave(req.id, 'APPROVED')}
                        className="px-3.5 py-1.5 rounded-xl bg-[#1A5E48] hover:bg-[#134A38] text-white font-semibold"
                      >
                        Approve
                      </button>
                    </>
                  ) : (
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                        req.status === 'APPROVED'
                          ? 'bg-[#DCF0E6] text-[#1A5E48]'
                          : 'bg-[#F9E4E2] text-[#9E2A2B]'
                      }`}
                    >
                      {req.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Priority #2: HOD Submission History */}
      <div className="erp-card overflow-hidden">
        <div className="p-4 border-b border-[#EFE9DC] bg-[#FCFBF8] flex items-center justify-between">
          <h2 className="font-serif-display text-base font-bold text-[#1B2A23]">
            HOD Daily Submission History
          </h2>
          <button
            onClick={() => navigate('/cc/consolidation')}
            className="text-xs font-semibold text-[#1A5E48] hover:underline"
          >
            Back to Daily Desk →
          </button>
        </div>

        {reports.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#647068]">
            No reports submitted to HOD yet.
          </div>
        ) : (
          <div className="divide-y divide-[#EFE9DC]">
            {reports.map(r => (
              <div
                key={r.id}
                className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-mono font-bold text-[#1B2A23]">
                    {r.date} · v{r.version}
                  </p>
                  <p className="text-[#647068]">
                    {r.submittedPeriods} / 6 periods ·{' '}
                    {r.principalRemarks || r.hodRemarks || 'Awaiting review'}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                    r.status === 'APPROVED'
                      ? 'bg-[#DCF0E6] text-[#1A5E48]'
                      : r.status === 'HOD_APPROVED'
                      ? 'bg-[#E5EAFA] text-[#28449E]'
                      : r.status === 'RETURNED'
                      ? 'bg-[#F9E4E2] text-[#9E2A2B]'
                      : 'bg-[#FAF0D4] text-[#945F00]'
                  }`}
                >
                  {r.status === 'HOD_APPROVED' ? 'Moved to Principal' : r.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

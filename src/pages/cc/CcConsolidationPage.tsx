import React, { useMemo, useState } from 'react';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { AlertTriangle, CheckCircle2, ShieldCheck, Download, Search } from 'lucide-react';
import * as XLSX from 'xlsx';

export const CcConsolidationPage: React.FC = () => {
  const { user } = useAuth();
  const today = getCollegeTodayDate();

  const ccClassIds = user?.ccClassIds || [];
  const deptClasses = dbService.getClasses(user?.departmentCode);
  const classes =
    ccClassIds.length > 0
      ? deptClasses.filter(c => ccClassIds.includes(c.id))
      : deptClasses;

  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [selectedClassId, setSelectedClassId] = useState<string>(
    () => user?.activeCcClassId || classes[0]?.id || 'cls-3-cse-a'
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyExceptions, setOnlyExceptions] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [, setRefreshTick] = useState(0);

  const activeClass = dbService.getClassById(selectedClassId);
  const consolidation = dbService.getDailyConsolidationStatus(selectedClassId, selectedDate);
  const students = dbService.getStudents(selectedClassId);
  const existingReport = dbService.getClassDailyReport(selectedClassId, selectedDate);
  const sessions = dbService.getAttendanceSessions(selectedDate, selectedClassId);

  const missingPeriods = consolidation.periodStatuses.filter(p => !p.isSubmitted && !p.isCancelled);

  // Build student matrix rows directly from live period sessions
  const studentRows = useMemo(() => {
    const recordsByPeriod = new Map<number, Map<string, string>>();
    sessions.forEach(sess => {
      const map = new Map<string, string>();
      dbService.getAttendanceRecordsForSession(sess.id).forEach(r => {
        map.set(r.studentId, r.status);
      });
      recordsByPeriod.set(sess.periodNumber, map);
    });

    return students.map(st => {
      const periods: Record<number, string> = {};
      let attended = 0;
      let absent = 0;
      let od = 0;
      let marked = 0;

      [1, 2, 3, 4, 5, 6].forEach(pNum => {
        const status = recordsByPeriod.get(pNum)?.get(st.id) || 'PENDING';
        periods[pNum] = status;
        if (status !== 'PENDING') {
          marked++;
          if (status === 'PRESENT') attended++;
          else if (status === 'ON_DUTY') {
            attended++;
            od++;
          } else if (status === 'ABSENT') {
            absent++;
          }
        }
      });

      return { student: st, periods, attended, absent, od, marked };
    });
  }, [students, sessions]);

  const filteredRows = useMemo(() => {
    return studentRows.filter(row => {
      if (onlyExceptions && row.absent === 0 && row.od === 0) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          row.student.name.toLowerCase().includes(q) ||
          row.student.regNo.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [studentRows, onlyExceptions, searchQuery]);

  const handleSubmitToHOD = () => {
    if (!user) return;
    if (missingPeriods.length > 0) {
      const confirmIncomplete = window.confirm(
        `${missingPeriods.length} period(s) have not been submitted by subject staff. Missing periods stay unmarked and will not be counted as absent. Submit available records to HOD?`
      );
      if (!confirmIncomplete) return;
    }

    const res = dbService.submitDailyReportToHOD(selectedClassId, selectedDate, {
      id: user.id,
      name: user.name,
      role: user.role,
    });

    if (res.success) {
      setRefreshTick(t => t + 1);
      setSuccessMsg('Daily attendance report submitted to HOD.');
      setTimeout(() => setSuccessMsg(null), 5000);
    }
  };

  const handleExportExcel = () => {
    const data = studentRows.map((r, idx) => ({
      'S.No': idx + 1,
      'Register Number': r.student.regNo,
      'Student Name': r.student.name,
      Class: activeClass?.name,
      P1: r.periods[1],
      P2: r.periods[2],
      P3: r.periods[3],
      P4: r.periods[4],
      P5: r.periods[5],
      P6: r.periods[6],
      'Attended / Marked': `${r.attended} / ${r.marked}`,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Daily Register');
    XLSX.writeFile(wb, `${activeClass?.name}_Daily_${selectedDate}.xlsx`);
  };

  const renderStatusChip = (status: string) => {
    if (status === 'PRESENT') {
      return (
        <span className="inline-block w-7 py-0.5 rounded bg-[#DCF0E6] text-[#1A5E48] font-bold text-[10px]">
          P
        </span>
      );
    }
    if (status === 'ABSENT') {
      return (
        <span className="inline-block w-7 py-0.5 rounded bg-[#F9E4E2] text-[#9E2A2B] font-bold text-[10px]">
          A
        </span>
      );
    }
    if (status === 'ON_DUTY') {
      return (
        <span className="inline-block w-7 py-0.5 rounded bg-[#FAF0D4] text-[#945F00] font-bold text-[10px]">
          OD
        </span>
      );
    }
    return <span className="text-[#B8AF9B] text-[10px]">—</span>;
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B2A23]">
            Daily Class Desk · {activeClass?.name}
          </h1>
          <p className="text-xs text-[#647068] mt-1">
            Monitor P1–P6 faculty submissions, review student register, and submit to HOD.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {classes.length > 1 && (
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="text-xs border border-[#DCD4C1] rounded-xl px-3 py-2 bg-white font-semibold"
            >
              {classes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-xs border border-[#DCD4C1] rounded-xl px-3 py-2 bg-white font-semibold"
          />
          <button
            onClick={handleExportExcel}
            className="px-3.5 py-2 border border-[#DCD4C1] bg-white hover:bg-[#EFE9DC] text-[#1B2A23] font-semibold text-xs rounded-xl transition inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-[#DCF0E6] border border-[#BBDCCB] text-[#1A5E48] text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span className="font-medium">{successMsg}</span>
        </div>
      )}

      {/* 4 Compact Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[#EFE9DC] border border-[#DFD6C2]">
          <p className="font-serif-display text-2xl font-bold text-[#1B2A23]">{students.length}</p>
          <p className="text-xs font-semibold text-[#536159]">Enrolled students</p>
        </div>
        <div className="p-4 rounded-2xl bg-[#DCF0E6] border border-[#C3E2D2]">
          <p className="font-serif-display text-2xl font-bold text-[#1A5E48]">
            {consolidation.submittedCount} / 6
          </p>
          <p className="text-xs font-semibold text-[#1A5E48]">Submitted periods</p>
        </div>
        <div className="p-4 rounded-2xl bg-[#FAF0D4] border border-[#EBDAA8]">
          <p className="font-serif-display text-2xl font-bold text-[#945F00]">
            {missingPeriods.length}
          </p>
          <p className="text-xs font-semibold text-[#945F00]">Pending faculty</p>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-[#E5DFD0]">
          <p className="font-serif-display text-2xl font-bold text-[#1B2A23]">
            {existingReport?.status === 'HOD_APPROVED'
              ? 'At Principal'
              : existingReport?.status || 'DRAFT'}
          </p>
          <p className="text-xs font-semibold text-[#647068]">Approval status</p>
        </div>
      </div>

      {/* Period Strip + Clear Non-Contradictory Submit Bar */}
      <div className="erp-card p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#EFE9DC]">
          <div className="flex items-start gap-2.5 text-xs">
            {missingPeriods.length > 0 ? (
              <>
                <AlertTriangle className="w-4 h-4 text-[#945F00] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-bold text-[#1B2A23]">
                    {missingPeriods.length} period(s) awaiting subject faculty submission
                  </p>
                  <p className="text-[#647068]">
                    Unmarked periods stay blank (never counted as absent).
                  </p>
                </div>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#1A5E48] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-bold text-[#1B2A23]">All 6 periods submitted</p>
                  <p className="text-[#647068]">Ready to submit consolidated daily report to HOD.</p>
                </div>
              </>
            )}
          </div>

          <button
            onClick={handleSubmitToHOD}
            disabled={existingReport?.status === 'APPROVED' || existingReport?.status === 'HOD_APPROVED'}
            className="px-5 py-2.5 rounded-xl bg-[#1A5E48] hover:bg-[#134A38] disabled:opacity-50 text-white font-semibold text-xs transition inline-flex items-center justify-center gap-2 flex-shrink-0"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>
              {existingReport?.status === 'APPROVED'
                ? 'Approved & Locked'
                : existingReport?.status === 'HOD_APPROVED'
                ? 'Moved to Principal'
                : existingReport?.status === 'RETURNED'
                ? 'Resubmit to HOD'
                : existingReport?.status === 'SUBMITTED'
                ? 'Resubmit to HOD'
                : missingPeriods.length > 0
                ? 'Submit available to HOD'
                : 'Submit to HOD'}
            </span>
          </button>
        </div>

        {/* Clean non-overflowing P1–P6 grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
          {consolidation.periodStatuses.map(p => (
            <div
              key={p.periodNumber}
              className={`p-3 rounded-xl border min-w-0 ${
                p.isCancelled
                  ? 'bg-[#F9E4E2]/60 border-[#EBC0BC]'
                  : p.isSubmitted
                  ? 'bg-[#DCF0E6]/60 border-[#BBDCCB]'
                  : 'bg-[#FAF0D4]/60 border-[#EBDAA8]'
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className="font-bold text-[#1B2A23]">P{p.periodNumber}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${
                    p.isCancelled
                      ? 'bg-[#F9E4E2] text-[#9E2A2B]'
                      : p.isSubmitted
                      ? 'bg-[#DCF0E6] text-[#1A5E48]'
                      : 'bg-[#FAF0D4] text-[#945F00]'
                  }`}
                >
                  {p.isCancelled ? 'Off' : p.isSubmitted ? 'Done' : 'Pending'}
                </span>
              </div>
              <p className="font-bold text-[#1B2A23] truncate text-[11px]">
                {p.subjectCode === 'FREE' ? 'Unassigned' : p.subjectCode}
              </p>
              <p className="text-[10px] text-[#647068] truncate">
                {p.staffName === 'N/A' ? 'No staff' : p.staffName}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Unified Student P1–P6 Register Matrix */}
      <div className="erp-card overflow-hidden">
        <div className="p-4 border-b border-[#EFE9DC] bg-[#FCFBF8] flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#7A847D]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student or register no..."
              className="w-full text-xs border border-[#DCD4C1] rounded-xl pl-9 pr-3 py-2 bg-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyExceptions(false)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                !onlyExceptions
                  ? 'bg-[#15362B] text-white border-[#15362B]'
                  : 'bg-white text-[#1B2A23] border-[#DCD4C1]'
              }`}
            >
              All ({studentRows.length})
            </button>
            <button
              type="button"
              onClick={() => setOnlyExceptions(true)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                onlyExceptions
                  ? 'bg-[#9E2A2B] text-white border-[#9E2A2B]'
                  : 'bg-white text-[#1B2A23] border-[#DCD4C1]'
              }`}
            >
              Absentees &amp; OD only
            </button>
          </div>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#FCFBF8] text-[#647068] uppercase tracking-wider font-semibold border-b border-[#EFE9DC]">
              <tr>
                <th className="py-2.5 px-3">Student</th>
                <th className="py-2.5 px-1.5 text-center">P1</th>
                <th className="py-2.5 px-1.5 text-center">P2</th>
                <th className="py-2.5 px-1.5 text-center">P3</th>
                <th className="py-2.5 px-1.5 text-center">P4</th>
                <th className="py-2.5 px-1.5 text-center">P5</th>
                <th className="py-2.5 px-1.5 text-center">P6</th>
                <th className="py-2.5 px-3 text-right">Attended</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9DC]">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-[#647068]">
                    {onlyExceptions
                      ? 'No absentees or OD students recorded for this filter.'
                      : 'No students found.'}
                  </td>
                </tr>
              ) : (
                filteredRows.map(r => (
                  <tr key={r.student.id} className="hover:bg-[#FAF7F0] transition">
                    <td className="py-2.5 px-3">
                      <p className="font-bold text-[#1B2A23]">{r.student.name}</p>
                      <p className="text-[10px] font-mono text-[#647068]">{r.student.regNo}</p>
                    </td>
                    {[1, 2, 3, 4, 5, 6].map(pNum => (
                      <td key={pNum} className="py-2.5 px-1.5 text-center">
                        {renderStatusChip(r.periods[pNum])}
                      </td>
                    ))}
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-[#1A5E48]">
                      {r.marked > 0 ? `${r.attended}/${r.marked}` : '—'}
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

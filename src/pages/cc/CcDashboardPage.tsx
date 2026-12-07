import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dbService, getCollegeTodayDate } from '../../services/db';

export const CcDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = getCollegeTodayDate();

  const classes = dbService.getClasses(user?.departmentCode);
  const ccClassId = user?.activeCcClassId || user?.ccClassIds?.[0] || 'cls-3-cse-a';
  const targetClass = classes.find(c => c.id === ccClassId) || classes[0] || dbService.getClasses()[0];

  const consolidation = dbService.getDailyConsolidationStatus(targetClass.id, today);
  const students = dbService.getStudents(targetClass.id);
  const report = dbService.getClassDailyReport(targetClass.id, today);

  const submittedSessions = consolidation.periodStatuses.filter(p => p.session);
  const avgRate =
    submittedSessions.length > 0
      ? Math.round(
          (submittedSessions.reduce(
            (sum, p) => sum + ((p.session?.presentCount || 0) + (p.session?.odCount || 0)),
            0
          ) /
            Math.max(
              1,
              submittedSessions.reduce((sum, p) => sum + (p.session?.totalStudents || 0), 0)
            )) *
            100
        )
      : 0;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B2A23]">
            My class · {targetClass.name}
          </h1>
          <p className="text-xs text-[#647068] mt-1">
            {targetClass.departmentCode} · Year {targetClass.year} · Section {targetClass.section} · Class coordinator ({targetClass.permanentCcStaffName})
          </p>
        </div>

        <button
          onClick={() => navigate('/cc/consolidation')}
          className="px-4 py-2.5 rounded-xl bg-[#1A5E48] hover:bg-[#134A38] text-white font-semibold text-xs transition"
        >
          Open consolidation desk
        </button>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-[#DCF0E6] border border-[#C3E2D2]">
          <p className="font-serif-display text-3xl font-bold text-[#1A5E48]">
            {submittedSessions.length > 0 ? `${avgRate}%` : '—'}
          </p>
          <p className="text-xs font-semibold text-[#1A5E48] mt-1">Today&apos;s average</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#FAF0D4] border border-[#EBDAA8]">
          <p className="font-serif-display text-3xl font-bold text-[#945F00]">
            {consolidation.submittedCount} / 6
          </p>
          <p className="text-xs font-semibold text-[#945F00] mt-1">Periods submitted</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#F9E4E2] border border-[#EBC0BC]">
          <p className="font-serif-display text-3xl font-bold text-[#9E2A2B]">
            {consolidation.pendingCount}
          </p>
          <p className="text-xs font-semibold text-[#9E2A2B] mt-1">Pending faculty</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#EFE9DC] border border-[#DFD6C2]">
          <p className="font-serif-display text-3xl font-bold text-[#1B2A23]">{students.length}</p>
          <p className="text-xs font-semibold text-[#536159] mt-1">
            Students · {report?.status || 'DRAFT'}
          </p>
        </div>
      </div>

      {/* Today's Period-Wise Subject Submissions */}
      <div className="erp-card p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#EFE9DC]">
          <div>
            <h3 className="font-serif-display text-base font-bold text-[#1B2A23]">
              Today&apos;s period submissions
            </h3>
            <p className="text-xs text-[#647068]">
              Live period status from subject faculty for {targetClass.name} · {today}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#EFE9DC] text-[#1B2A23] text-[11px] font-semibold">
            {consolidation.completionPercentage}% complete
          </span>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-xs text-left min-w-[600px]">
            <thead className="text-[11px] text-[#647068] uppercase tracking-wider border-b border-[#EFE9DC]">
              <tr>
                <th className="py-2.5 px-3">Period</th>
                <th className="py-2.5 px-3">Subject</th>
                <th className="py-2.5 px-3">Faculty</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Counts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9DC]">
              {consolidation.periodStatuses.map(p => (
                <tr key={p.periodNumber} className="hover:bg-[#FAF7F0] transition">
                  <td className="py-3 px-3 font-mono font-bold text-[#1B2A23]">
                    P{p.periodNumber}
                  </td>
                  <td className="py-3 px-3 font-semibold text-[#1B2A23]">
                    {p.subjectCode} · {p.subjectName}
                  </td>
                  <td className="py-3 px-3 text-[#536159]">{p.staffName}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        p.isSubmitted
                          ? 'bg-[#DCF0E6] text-[#1A5E48]'
                          : 'bg-[#FAF0D4] text-[#945F00]'
                      }`}
                    >
                      {p.isSubmitted ? 'Submitted' : 'Pending'}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono">
                    {p.session ? (
                      <span className="text-[#1B2A23]">
                        <strong className="text-[#1A5E48]">{p.session.presentCount} P</strong> ·{' '}
                        <strong className="text-[#9E2A2B]">{p.session.absentCount} A</strong> ·{' '}
                        <strong className="text-[#945F00]">{p.session.odCount} OD</strong>
                      </span>
                    ) : (
                      <span className="text-[#945F00] italic">Awaiting submission</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Student Roster Preview (real records from dbService) */}
      <div className="erp-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-serif-display text-base font-bold text-[#1B2A23]">
            Class roster ({students.length} students)
          </h3>
          <button
            onClick={() => navigate('/cc/class-attendance')}
            className="text-xs font-semibold text-[#1A5E48] hover:underline"
          >
            Full period register →
          </button>
        </div>

        <div className="space-y-2.5">
          {students.slice(0, 8).map(st => {
            const stStats = dbService.getStudentAttendanceStats(st.id);
            const pct = stStats.overallPercentage;
            const shortage = pct < 75;
            return (
              <div
                key={st.id}
                className="p-3.5 rounded-xl border border-[#E5DFD0] bg-[#FCFBF8] flex flex-wrap items-center justify-between gap-4"
              >
                <div className="min-w-[180px]">
                  <p className="font-bold text-sm text-[#1B2A23]">{st.name}</p>
                  <p className="text-[11px] font-mono text-[#647068]">{st.regNo}</p>
                  {shortage && (
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#F9E4E2] text-[#9E2A2B] text-[10px] font-bold uppercase">
                      Shortage
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 flex-1 max-w-xs ml-auto">
                  <div className="flex-1 h-2.5 rounded-full bg-[#EFE9DC] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        shortage ? 'bg-[#9E2A2B]' : 'bg-[#1A5E48]'
                      }`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                  <span className="font-serif-display font-bold text-base text-[#1B2A23] w-14 text-right">
                    {pct}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

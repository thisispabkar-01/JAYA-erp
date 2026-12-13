import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dbService, getCollegeTodayDate, getDayOfWeekFromDate } from '../../services/db';
import { CheckSquare, ChevronRight, CheckCircle2, Clock } from 'lucide-react';

export const StaffDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = getCollegeTodayDate();
  const dayOfWeek = getDayOfWeekFromDate(today);

  const staffId = user?.id || 'staff-01';
  const mySchedule = dbService.getStaffTimetable(staffId);
  const todayRegular = mySchedule.filter(t => t.dayOfWeek === dayOfWeek);
  const todayExceptions = dbService.getTimetableExceptions(today);

  const incomingSubs = todayExceptions.filter(
    e => e.replacementStaffId === staffId && e.changeType !== 'CANCELLED_CLASS'
  );

  const activeRegular = todayRegular.filter(tc => {
    const ex = todayExceptions.find(
      e => e.classId === tc.classId && e.periodNumber === tc.periodNumber
    );
    if (!ex) return true;
    return (
      ex.changeType !== 'CANCELLED_CLASS' &&
      (!ex.replacementStaffId || ex.replacementStaffId === staffId)
    );
  });

  const combinedToday = [
    ...activeRegular.map(t => ({
      key: t.id,
      classId: t.classId,
      periodNumber: t.periodNumber,
      startTime: t.startTime,
      subjectId: t.subjectId,
      subjectCode: t.subjectCode,
      subjectName: t.subjectName,
      roomNumber: t.roomNumber,
      isSub: false,
    })),
    ...incomingSubs.map(ex => {
      const slot = dbService
        .getTimetable(ex.classId)
        .find(t => t.dayOfWeek === dayOfWeek && t.periodNumber === ex.periodNumber);
      return {
        key: ex.id,
        classId: ex.classId,
        periodNumber: ex.periodNumber,
        startTime: slot?.startTime || `P${ex.periodNumber}`,
        subjectId: ex.replacementSubjectId || ex.originalSubjectId || slot?.subjectId || '',
        subjectCode: ex.replacementSubjectCode || slot?.subjectCode || 'SUB',
        subjectName: ex.replacementSubjectName || slot?.subjectName || 'Substitute Class',
        roomNumber: ex.roomNumber || slot?.roomNumber || 'LH',
        isSub: true,
      };
    }),
  ].sort((a, b) => a.periodNumber - b.periodNumber);

  const attendanceSessions = dbService.getAttendanceSessions(today);
  const pendingCount = combinedToday.filter(
    tc =>
      !attendanceSessions.some(
        s =>
          s.classId === tc.classId &&
          s.periodNumber === tc.periodNumber &&
          s.submissionStatus === 'SUBMITTED'
      )
  ).length;

  // Assigned classes (for quick 1-tap roll call even on weekends/special classes)
  const deptClasses = dbService.getClasses(user?.departmentCode);
  const assignedIds = new Set<string>([
    ...mySchedule.map(t => t.classId),
    ...incomingSubs.map(e => e.classId),
    ...(user?.ccClassIds || []),
  ]);
  const assignedClasses =
    assignedIds.size > 0 ? deptClasses.filter(c => assignedIds.has(c.id)) : deptClasses;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B2A23]">
            Today · {user?.name || 'Faculty'}
          </h1>
          <p className="text-xs text-[#647068] mt-1">
            {today} · {combinedToday.length} scheduled period(s) · {pendingCount} pending
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => navigate('/staff/timetable')}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#DCD4C1] hover:bg-[#EFE9DC] text-[#1B2A23] font-semibold text-xs transition inline-flex items-center gap-1.5"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Weekly timetable</span>
          </button>
          <button
            onClick={() => navigate('/staff/attendance')}
            className="px-4 py-2 rounded-xl bg-[#E5A93C] hover:bg-[#D69A2D] text-[#1B2A23] font-bold text-xs transition inline-flex items-center gap-1.5"
          >
            <CheckSquare className="w-4 h-4" />
            <span>Take roll call</span>
          </button>
        </div>
      </div>

      {/* Today's Scheduled Periods */}
      <div className="erp-card p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#EFE9DC]">
          <h2 className="font-serif-display text-base font-bold text-[#1B2A23]">
            Today&apos;s periods
          </h2>
          <button
            onClick={() => navigate('/staff/history')}
            className="text-xs font-semibold text-[#1A5E48] hover:underline flex items-center gap-1"
          >
            History &amp; leave <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {combinedToday.length === 0 ? (
          <div className="py-6 text-center space-y-2">
            <p className="text-xs text-[#647068]">
              No regular classes scheduled for today ({today}).
            </p>
            <button
              onClick={() => navigate('/staff/timetable')}
              className="text-xs font-semibold text-[#1A5E48] hover:underline"
            >
              View full weekly timetable →
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {combinedToday.map(t => {
              const session = attendanceSessions.find(
                s =>
                  s.classId === t.classId &&
                  s.periodNumber === t.periodNumber &&
                  s.submissionStatus === 'SUBMITTED'
              );
              return (
                <div
                  key={t.key}
                  className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    t.isSub
                      ? 'border-[#EBDAA8] bg-[#FAF0D4]/40'
                      : 'border-[#E5DFD0] bg-[#FCFBF8]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-12 h-12 rounded-xl bg-[#EFE9DC] border border-[#DFD6C2] text-[#15362B] font-bold text-xs flex flex-col items-center justify-center flex-shrink-0">
                      <span>P{t.periodNumber}</span>
                      <span className="text-[9px] font-normal text-[#647068]">{t.startTime}</span>
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-[#1B2A23] text-sm truncate">
                        {t.subjectCode} · {t.subjectName}
                      </p>
                      <p className="text-xs text-[#647068] mt-0.5">
                        <strong className="text-[#1B2A23]">
                          {dbService.getClassById(t.classId)?.name}
                        </strong>{' '}
                        · {t.roomNumber}
                        {t.isSub && (
                          <span className="ml-2 px-1.5 py-0.5 rounded bg-[#FAF0D4] text-[#945F00] text-[10px] font-bold">
                            Sub duty
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  {session ? (
                    <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#DCF0E6] text-[#1A5E48] inline-flex items-center gap-1.5 self-start sm:self-auto">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        Submitted ({session.presentCount}P · {session.absentCount}A)
                      </span>
                    </span>
                  ) : (
                    <button
                      onClick={() =>
                        navigate('/staff/attendance', {
                          state: {
                            classId: t.classId,
                            subjectId: t.subjectId,
                            periodNumber: t.periodNumber,
                          },
                        })
                      }
                      className="px-4 py-2 rounded-xl bg-[#1A5E48] hover:bg-[#134A38] text-white font-semibold text-xs transition inline-flex items-center justify-center gap-1.5"
                    >
                      <CheckSquare className="w-3.5 h-3.5" />
                      <span>Mark attendance</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Assigned Classes (compact quick-launch cards) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-base font-bold text-[#1B2A23]">
            My assigned classes ({assignedClasses.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {assignedClasses.map(c => {
            const firstSlot = mySchedule.find(t => t.classId === c.id);
            return (
              <div
                key={c.id}
                className="erp-card p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-serif-display font-bold text-base text-[#1B2A23] truncate">
                    {c.name}
                  </p>
                  <p className="text-[11px] text-[#647068] truncate">
                    {firstSlot ? `${firstSlot.subjectCode} · ${firstSlot.subjectName}` : `Year ${c.year} · Sem ${c.semester}`}
                  </p>
                </div>
                <button
                  onClick={() =>
                    navigate('/staff/attendance', {
                      state: {
                        classId: c.id,
                        subjectId: firstSlot?.subjectId,
                        periodNumber: firstSlot?.periodNumber || 1,
                      },
                    })
                  }
                  className="px-3 py-1.5 rounded-xl bg-[#FAF7F0] border border-[#DCD4C1] hover:bg-[#EFE9DC] text-xs font-semibold text-[#1A5E48] flex-shrink-0"
                >
                  Open
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

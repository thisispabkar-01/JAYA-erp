import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { CheckSquare, ChevronRight, CheckCircle2 } from 'lucide-react';

export const StaffDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = getCollegeTodayDate();
  const dayOfWeek = new Date(today).getDay() || 7;

  const staffId = user?.id || 'staff-01';
  const mySchedule = dbService.getStaffTimetable(staffId);
  const todayClasses = mySchedule.filter(t => t.dayOfWeek === dayOfWeek);
  const exceptions = dbService
    .getTimetableExceptions(today)
    .filter(e => e.replacementStaffId === staffId);
  const leaves = dbService.getStaffLeaves(staffId);

  const attendanceSessions = dbService.getAttendanceSessions(today);
  const pendingClasses = todayClasses.filter(tc => {
    return !attendanceSessions.some(
      s =>
        s.classId === tc.classId &&
        s.periodNumber === tc.periodNumber &&
        s.submissionStatus === 'SUBMITTED'
    );
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B2A23]">
            Welcome, {user?.name || 'Faculty Member'}
          </h1>
          <p className="text-xs text-[#647068] mt-1">
            Faculty workspace · {today} · {todayClasses.length + exceptions.length} teaching periods today
          </p>
        </div>

        <button
          onClick={() => navigate('/staff/attendance')}
          className="px-4 py-2.5 rounded-xl bg-[#E5A93C] hover:bg-[#D69A2D] text-[#1B2A23] font-bold text-xs transition flex items-center justify-center gap-2"
        >
          <CheckSquare className="w-4 h-4" />
          <span>Take roll call</span>
        </button>
      </div>

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="erp-card p-4">
          <p className="text-[11px] font-medium text-[#647068]">Scheduled classes today</p>
          <p className="font-serif-display text-3xl font-bold text-[#1B2A23] mt-1">
            {todayClasses.length + exceptions.length}
          </p>
          <p className="text-[11px] font-semibold text-[#1A5E48] mt-1">
            {exceptions.length} substitution(s)
          </p>
        </div>

        <div className="erp-card p-4">
          <p className="text-[11px] font-medium text-[#647068]">Pending attendance</p>
          <p className="font-serif-display text-3xl font-bold text-[#1B2A23] mt-1">
            {pendingClasses.length}
          </p>
          <p className="text-[11px] font-semibold text-[#945F00] mt-1">Awaiting submission</p>
        </div>

        <div className="erp-card p-4">
          <p className="text-[11px] font-medium text-[#647068]">Leave applications</p>
          <p className="font-serif-display text-3xl font-bold text-[#1B2A23] mt-1">
            {leaves.length}
          </p>
          <p className="text-[11px] text-[#647068] mt-1">Recorded in system</p>
        </div>
      </div>

      {/* Today's Teaching Schedule */}
      <div className="erp-card p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#EFE9DC]">
          <div>
            <h3 className="font-serif-display text-base font-bold text-[#1B2A23]">
              Today&apos;s teaching schedule
            </h3>
            <p className="text-xs text-[#647068]">Assigned periods and submission status for {today}</p>
          </div>
          <button
            onClick={() => navigate('/staff/timetable')}
            className="text-xs font-semibold text-[#1A5E48] hover:underline flex items-center gap-1"
          >
            Full timetable <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-3">
          {todayClasses.length === 0 && exceptions.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#647068]">
              No classes scheduled for today.
            </div>
          ) : (
            todayClasses.map(t => {
              const session = attendanceSessions.find(
                s =>
                  s.classId === t.classId &&
                  s.periodNumber === t.periodNumber &&
                  s.submissionStatus === 'SUBMITTED'
              );
              return (
                <div
                  key={t.id}
                  className="p-3.5 rounded-xl border border-[#E5DFD0] bg-[#FCFBF8] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-12 h-12 rounded-xl bg-[#EFE9DC] border border-[#DFD6C2] text-[#15362B] font-bold text-xs flex flex-col items-center justify-center">
                      <span>P{t.periodNumber}</span>
                      <span className="text-[9px] font-normal text-[#647068]">{t.startTime}</span>
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-[#1B2A23] text-sm">
                          {t.subjectCode} · {t.subjectName}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EFE9DC] text-[#536159]">
                          {t.roomNumber}
                        </span>
                      </div>
                      <p className="text-xs text-[#647068] mt-0.5">
                        Class: <strong className="text-[#1B2A23]">{dbService.getClassById(t.classId)?.name}</strong>
                      </p>
                    </div>
                  </div>

                  <div>
                    {session ? (
                      <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#DCF0E6] text-[#1A5E48] inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          Submitted ({session.presentCount} P / {session.absentCount} A)
                        </span>
                      </span>
                    ) : (
                      <button
                        onClick={() => navigate('/staff/attendance')}
                        className="px-4 py-2 rounded-xl bg-[#1A5E48] hover:bg-[#134A38] text-white font-semibold text-xs transition inline-flex items-center gap-1.5"
                      >
                        <CheckSquare className="w-3.5 h-3.5" />
                        <span>Mark attendance</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

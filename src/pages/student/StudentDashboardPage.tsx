import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dbService, getCollegeTodayDate, getDayOfWeekFromDate } from '../../services/db';
import { ArrowRight, Calendar } from 'lucide-react';

export const StudentDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = getCollegeTodayDate();
  const dayOfWeek = getDayOfWeekFromDate(today);

  const studentId = user?.id || 'stud-110824104031';
  const student = dbService
    .getStudents()
    .find(s => s.id === studentId || s.regNo === user?.identifier);
  const classId = student?.classId || 'cls-3-cse-a';
  const stats = dbService.getStudentAttendanceStats(student?.id || studentId);
  const todayExceptions = dbService.getTimetableExceptions(today, classId);
  const classTimetable = dbService
    .getTimetable(classId)
    .filter(t => t.dayOfWeek === dayOfWeek)
    .map(slot => {
      const ex = todayExceptions.find(e => e.periodNumber === slot.periodNumber);
      if (!ex) return { ...slot, isSub: false, isCancelled: false };
      if (ex.changeType === 'CANCELLED_CLASS') {
        return { ...slot, isSub: false, isCancelled: true, staffName: 'Cancelled' };
      }
      return {
        ...slot,
        subjectCode: ex.replacementSubjectCode || slot.subjectCode,
        subjectName: ex.replacementSubjectName || slot.subjectName,
        staffName: `${ex.replacementStaffName || slot.staffName} (Sub)`,
        isSub: true,
        isCancelled: false,
      };
    });
  const upcomingExams = dbService.getExaminations(classId);

  const initials =
    (student?.name || user?.name || 'KJ')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w[0])
      .join('')
      .toUpperCase();

  const isShortage = stats.overallPercentage < 75;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header matching 25-Student-detail.png */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#EFE9DC] border border-[#DFD6C2] flex items-center justify-center font-serif-display text-xl font-bold text-[#1B2A23] flex-shrink-0">
            {initials}
          </div>
          <div>
            <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B2A23]">
              {student?.name || user?.name || 'KARTHICK J'}
            </h1>
            <p className="text-xs text-[#647068] mt-0.5">
              <span className="font-mono font-semibold text-[#1B2A23]">
                {student?.regNo || user?.identifier}
              </span>{' '}
              · {student?.className || 'III CSE A'} · Year {student?.year || 3} · Section{' '}
              {student?.section || 'A'}
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/student/leaves')}
          className="px-4 py-2.5 rounded-xl bg-[#1A5E48] hover:bg-[#134A38] text-white font-semibold text-xs transition inline-flex items-center justify-center gap-2"
        >
          <Calendar className="w-4 h-4" />
          <span>Apply leave / OD</span>
        </button>
      </div>

      {/* Main Percentage Card + Compact KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="erp-card p-5 md:col-span-1">
          <div className="flex items-center gap-3">
            <span className="font-serif-display text-4xl font-bold text-[#1B2A23]">
              {stats.overallPercentage}%
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                isShortage
                  ? 'bg-[#F9E4E2] text-[#9E2A2B]'
                  : 'bg-[#DCF0E6] text-[#1A5E48]'
              }`}
            >
              {isShortage ? 'Shortage' : 'Good standing'}
            </span>
          </div>
          <p className="text-xs text-[#647068] mt-2">
            Attendance so far, OD counted as present
          </p>
        </div>

        <div className="erp-card p-5">
          <p className="text-[11px] font-medium text-[#647068]">Conducted</p>
          <p className="font-serif-display text-3xl font-bold text-[#1B2A23] mt-1">
            {stats.totalConducted}
          </p>
          <p className="text-[11px] text-[#647068] mt-1">Current semester periods</p>
        </div>

        <div className="erp-card p-5">
          <p className="text-[11px] font-medium text-[#647068]">Attended</p>
          <p className="font-serif-display text-3xl font-bold text-[#1A5E48] mt-1">
            {stats.totalAttended}
          </p>
          <p className="text-[11px] text-[#945F00] font-semibold mt-1">
            Includes {stats.totalOD} OD periods
          </p>
        </div>

        <div className="erp-card p-5">
          <p className="text-[11px] font-medium text-[#647068]">Absent</p>
          <p className="font-serif-display text-3xl font-bold text-[#9E2A2B] mt-1">
            {stats.totalAbsent}
          </p>
          <p className="text-[11px] text-[#647068] mt-1">Authorizable with leave</p>
        </div>
      </div>

      {/* Subject-Wise Breakdown */}
      <div className="erp-card p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#EFE9DC]">
          <div>
            <h3 className="font-serif-display text-base font-bold text-[#1B2A23]">
              Subject-wise attendance
            </h3>
            <p className="text-xs text-[#647068]">Course attendance verified by HOD</p>
          </div>
          <button
            onClick={() => navigate('/student/attendance')}
            className="text-xs font-semibold text-[#1A5E48] hover:underline flex items-center gap-1"
          >
            Full register <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.subjectStats.map(sub => {
            const low = sub.percentage < 75;
            return (
              <div
                key={sub.subjectCode}
                className="p-4 rounded-xl border border-[#E5DFD0] bg-[#FCFBF8] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EFE9DC] text-[#15362B]">
                      {sub.subjectCode}
                    </span>
                    <h4 className="text-xs font-bold text-[#1B2A23] mt-1.5">{sub.subjectName}</h4>
                  </div>
                  <span
                    className={`font-serif-display text-base font-bold ${
                      low ? 'text-[#9E2A2B]' : 'text-[#1A5E48]'
                    }`}
                  >
                    {sub.percentage}%
                  </span>
                </div>

                <div className="w-full bg-[#EFE9DC] rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-2 rounded-full ${low ? 'bg-[#9E2A2B]' : 'bg-[#1A5E48]'}`}
                    style={{ width: `${Math.min(sub.percentage, 100)}%` }}
                  />
                </div>

                <div className="flex justify-between text-[11px] text-[#647068] font-mono">
                  <span>Attended: {sub.attended}</span>
                  <span>Conducted: {sub.total}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Today's Schedule & Upcoming Exams */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="erp-card p-5 space-y-3">
          <h3 className="font-serif-display text-base font-bold text-[#1B2A23]">
            Today&apos;s classes
          </h3>
          {classTimetable.length === 0 ? (
            <p className="text-xs text-[#647068]">No theory periods scheduled for today.</p>
          ) : (
            <div className="space-y-2">
              {classTimetable.map(slot => (
                <div
                  key={slot.id}
                  className="p-3 rounded-xl border border-[#EFE9DC] bg-[#FCFBF8] flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-[#1B2A23]">
                      P{slot.periodNumber} · {slot.subjectName}
                    </p>
                    <p className="text-[#647068] text-[11px]">{slot.staffName}</p>
                  </div>
                  <span className="font-mono text-[11px] text-[#536159]">
                    {slot.startTime}–{slot.endTime}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="erp-card p-5 space-y-3">
          <h3 className="font-serif-display text-base font-bold text-[#1B2A23]">
            Upcoming examinations
          </h3>
          {upcomingExams.length === 0 ? (
            <p className="text-xs text-[#647068]">No examinations scheduled for your class yet.</p>
          ) : (
            <div className="space-y-2">
              {upcomingExams.map(ex => (
                <div
                  key={ex.id}
                  className="p-3 rounded-xl border border-[#EFE9DC] bg-[#FCFBF8] flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-[#1B2A23]">{ex.title}</p>
                    <p className="text-[#647068] text-[11px]">{ex.venue}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#FAF0D4] text-[#945F00] font-semibold text-[11px]">
                    {ex.date}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

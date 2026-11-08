import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { 
  CheckSquare, Clock, Calendar, AlertCircle, ArrowRight, 
  School, CheckCircle2, ChevronRight, BookOpen 
} from 'lucide-react';

export const StaffDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = getCollegeTodayDate();
  const dayOfWeek = new Date(today).getDay() || 7;

  const staffId = user?.id || 'staff-01';
  const mySchedule = dbService.getStaffTimetable(staffId);
  const todayClasses = mySchedule.filter(t => t.dayOfWeek === dayOfWeek);
  const exceptions = dbService.getTimetableExceptions(today).filter(e => e.replacementStaffId === staffId);
  const leaves = dbService.getStaffLeaves(staffId);

  // Check pending attendance submissions for today
  const attendanceSessions = dbService.getAttendanceSessions(today);
  const pendingClasses = todayClasses.filter(tc => {
    return !attendanceSessions.some(s => s.classId === tc.classId && s.periodNumber === tc.periodNumber && s.submissionStatus === 'SUBMITTED');
  });

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-gray-900 to-indigo-900 rounded-2xl p-4 sm:p-6 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-500/30 text-indigo-300 border border-indigo-400/30">
              Faculty Academic Workspace
            </span>
            <span className="text-xs text-gray-400">• {today}</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold mt-1 text-white">
            Welcome, {user?.name || 'Faculty Member'}
          </h1>
          <p className="text-xs text-gray-300 mt-1 max-w-xl">
            View your teaching schedule, mark period attendance, apply for institutional leaves, and manage your assigned courses.
          </p>
        </div>

        <button
          onClick={() => navigate('/staff/attendance')}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md transition flex items-center justify-center gap-2"
        >
          <CheckSquare className="w-4 h-4" />
          <span>Mark Period Attendance</span>
        </button>
      </div>

      {/* METRICS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Scheduled Classes Today</p>
            <h3 className="text-xl font-bold text-gray-900">{todayClasses.length + exceptions.length} Sessions</h3>
            <p className="text-[10px] text-gray-500 font-semibold mt-0.5">{exceptions.length} Substitution(s)</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Pending Attendance</p>
            <h3 className="text-xl font-bold text-gray-900">{pendingClasses.length} Periods</h3>
            <p className="text-[10px] text-amber-600 font-semibold mt-0.5">Awaiting Submission</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Leave Applications</p>
            <h3 className="text-xl font-bold text-gray-900">{leaves.length} Recorded</h3>
            <p className="text-[10px] text-purple-600 font-semibold mt-0.5">Status Tracked</p>
          </div>
        </div>
      </div>

      {/* TODAY'S TEACHING SCHEDULE */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Today's Teaching Schedule & Attendance Status</h3>
            <p className="text-xs text-gray-500">Authorized teaching sessions assigned to you for {today}</p>
          </div>
          <button
            onClick={() => navigate('/staff/timetable')}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            Full Weekly Timetable <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-3">
          {todayClasses.length === 0 && exceptions.length === 0 ? (
            <div className="py-8 text-center text-xs text-gray-400">
              No classes scheduled for today. Enjoy your free periods / research work!
            </div>
          ) : (
            todayClasses.map(t => {
              const session = attendanceSessions.find(s => s.classId === t.classId && s.periodNumber === t.periodNumber && s.submissionStatus === 'SUBMITTED');
              return (
                <div key={t.id} className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50 transition">
                  <div className="flex items-center gap-3">
                    <span className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-xs flex flex-col items-center justify-center">
                      <span>P{t.periodNumber}</span>
                      <span className="text-[9px] font-normal text-gray-500">{t.startTime}</span>
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 text-sm">{t.subjectCode} - {t.subjectName}</span>
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-gray-200/70 text-gray-700">
                          Room: {t.roomNumber}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Class: <strong className="text-gray-700">{dbService.getClassById(t.classId)?.name}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {session ? (
                      <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Submitted ({session.presentCount} P / {session.absentCount} A)</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => navigate('/staff/attendance')}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-xs"
                      >
                        <CheckSquare className="w-3.5 h-3.5" />
                        <span>Mark Attendance</span>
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


import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { 
  CheckSquare, Clock, Calendar, GraduationCap, Layers, 
  ArrowRight, AlertCircle, Award, CheckCircle2 
} from 'lucide-react';

export const StudentDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = getCollegeTodayDate();
  const dayOfWeek = new Date(today).getDay() || 7;

  const studentId = user?.id || 'stud-110824104031';
  const student = dbService.getStudents().find(s => s.id === studentId || s.regNo === user?.identifier);
  const stats = dbService.getStudentAttendanceStats(studentId);
  const classTimetable = dbService.getTimetable(student?.classId || 'cls-3-cse-a').filter(t => t.dayOfWeek === dayOfWeek);
  const upcomingExams = dbService.getExaminations(student?.classId || 'cls-3-cse-a');

  return (
    <div className="space-y-6">
      {/* Student Banner */}
      <div className="bg-gradient-to-r from-gray-900 to-indigo-900 rounded-2xl p-4 sm:p-6 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-500/30 text-indigo-300 border border-indigo-400/30">
              Student Academic Portal
            </span>
            <span className="text-xs text-gray-400">• Class: {student?.className || 'III CSE A'}</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold mt-1 text-white">
            Welcome, {user?.name || 'KARTHICK J'}
          </h1>
          <p className="text-xs text-gray-300 mt-1 max-w-xl">
            Register Number: <strong className="text-white font-mono">{user?.identifier || '110824104031'}</strong> • Check your period-wise attendance, weekly class timetable, and examination schedules.
          </p>
        </div>

        <button
          onClick={() => navigate('/student/leaves')}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md transition flex items-center justify-center gap-2"
        >
          <Calendar className="w-4 h-4" />
          <span>Apply Leave / On-Duty</span>
        </button>
      </div>

      {/* ATTENDANCE KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs text-gray-500 font-medium">Overall Attendance</p>
          <h3 className={`text-2xl font-black mt-0.5 ${stats.overallPercentage >= 75 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {stats.overallPercentage}%
          </h3>
          <p className="text-[10px] text-emerald-600 font-semibold mt-0.5">Above 75% Requirement</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs text-gray-500 font-medium">Total Conducted</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-0.5">{stats.totalConducted} Periods</h3>
          <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Current Semester</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs text-gray-500 font-medium">Attended Periods</p>
          <h3 className="text-2xl font-bold text-emerald-600 mt-0.5">{stats.totalAttended} Periods</h3>
          <p className="text-[10px] text-sky-600 font-semibold mt-0.5">Includes {stats.totalOD} OD Periods</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
          <p className="text-xs text-gray-500 font-medium">Absent Periods</p>
          <h3 className="text-2xl font-bold text-rose-600 mt-0.5">{stats.totalAbsent} Periods</h3>
          <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Authorizable with leave</p>
        </div>
      </div>

      {/* SUBJECT-WISE ATTENDANCE BREAKDOWN */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Subject-Wise Attendance Breakdown</h3>
            <p className="text-xs text-gray-500">Official course attendance metrics verified by Head of Department</p>
          </div>
          <button
            onClick={() => navigate('/student/attendance')}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            Full Period Register <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.subjectStats.map((sub) => (
            <div key={sub.subjectCode} className="p-4 rounded-xl border border-gray-100 bg-gray-50/60 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                    {sub.subjectCode}
                  </span>
                  <h4 className="text-xs font-bold text-gray-900 mt-1">{sub.subjectName}</h4>
                </div>
                <span className={`text-xs font-bold ${sub.percentage >= 75 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {sub.percentage}%
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-1.5 rounded-full ${sub.percentage >= 75 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                  style={{ width: `${Math.min(sub.percentage, 100)}%` }}
                ></div>
              </div>

              <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                <span>Attended: {sub.attended}</span>
                <span>Conducted: {sub.total}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* TODAY'S TIMETABLE */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Today's Class Schedule ({today})</h3>
            <p className="text-xs text-gray-500">Scheduled classroom & lab sessions</p>
          </div>
          <button
            onClick={() => navigate('/student/timetable')}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
          >
            Full Weekly Timetable
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-2.5 text-xs">
          {classTimetable.map(slot => (
            <div key={slot.id} className="p-3 rounded-xl border border-gray-200 bg-gray-50/70 space-y-1">
              <div className="flex items-center justify-between text-[10px] text-gray-400">
                <span className="font-bold text-indigo-600">P{slot.periodNumber}</span>
                <span>{slot.startTime}</span>
              </div>
              <p className="font-bold text-gray-900 truncate">{slot.subjectCode}</p>
              <p className="text-[10px] text-gray-500 truncate">{slot.staffName}</p>
              <span className="inline-block text-[9px] font-mono text-gray-400">{slot.roomNumber}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


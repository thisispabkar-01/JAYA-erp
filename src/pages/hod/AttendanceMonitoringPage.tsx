import React, { useState } from 'react';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { CheckSquare, Calendar, Filter, Users, Award, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AttendanceMonitoringPage: React.FC = () => {
  const navigate = useNavigate();
  const today = getCollegeTodayDate();
  const [selectedDate, setSelectedDate] = useState<string>(today);

  const classes = dbService.getClasses();
  const students = dbService.getStudents();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-indigo-600" />
            <span>Department Live Attendance Monitoring</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Real-time tracking of class attendance and period submission status across CSE sections.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-gray-600">Select Date:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-xs font-semibold border border-gray-300 rounded-lg px-3 py-1.5 bg-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {classes.map(cls => {
          const consolidation = dbService.getDailyConsolidationStatus(cls.id, selectedDate);
          const classStudents = students.filter(s => s.classId === cls.id);
          const report = dbService.getClassDailyReport(cls.id, selectedDate);

          return (
            <div key={cls.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div>
                  <h3 className="text-base font-bold text-gray-900">{cls.name}</h3>
                  <p className="text-xs text-gray-500">
                    Coordinator: <strong className="text-gray-700">{cls.permanentCcStaffName}</strong>
                  </p>
                </div>
                <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                  report?.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                  report?.status === 'SUBMITTED' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {report?.status || 'IN PROGRESS'}
                </span>
              </div>

              {/* Progress stats */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2 rounded-xl bg-gray-50 border border-gray-100">
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">Students</span>
                  <span className="font-bold text-gray-900 text-sm">{classStudents.length}</span>
                </div>
                <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-100">
                  <span className="text-emerald-600 block text-[10px] uppercase font-bold">Submitted</span>
                  <span className="font-bold text-emerald-800 text-sm">{consolidation.submittedCount} / 6</span>
                </div>
                <div className="p-2 rounded-xl bg-indigo-50 border border-indigo-100">
                  <span className="text-indigo-600 block text-[10px] uppercase font-bold">Completion</span>
                  <span className="font-bold text-indigo-800 text-sm">{consolidation.completionPercentage}%</span>
                </div>
              </div>

              {/* Periods status bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] text-gray-500 font-medium">
                  <span>Periods Breakdown</span>
                  <span>{consolidation.submittedCount} Completed</span>
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {consolidation.periodStatuses.map(p => (
                    <div 
                      key={p.periodNumber}
                      className={`h-7 rounded-lg text-[10px] font-bold flex items-center justify-center border ${
                        p.isSubmitted 
                          ? 'bg-emerald-500 text-white border-emerald-600' 
                          : 'bg-gray-100 text-gray-500 border-gray-200'
                      }`}
                      title={`Period ${p.periodNumber}: ${p.subjectCode} (${p.staffName})`}
                    >
                      P{p.periodNumber}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  onClick={() => navigate('/hod/submissions')}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                >
                  <span>Review CC Report</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};


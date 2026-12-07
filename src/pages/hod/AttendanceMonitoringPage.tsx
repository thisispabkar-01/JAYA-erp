import React, { useState } from 'react';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AttendanceMonitoringPage: React.FC = () => {
  const { user } = useAuth();
  const isPrincipal = user?.role === 'PRINCIPAL';
  const navigate = useNavigate();
  const today = getCollegeTodayDate();
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [selectedDept, setSelectedDept] = useState<string>(
    isPrincipal ? 'ALL' : user?.departmentCode || 'CSE'
  );
  const [selectedYear, setSelectedYear] = useState<string>('ALL');

  const deptScope = isPrincipal ? selectedDept : user?.departmentCode || 'CSE';
  const classes = dbService.getClasses(deptScope === 'ALL' ? undefined : deptScope);
  const departments = dbService.getDepartments();
  const students = dbService.getStudents(undefined, deptScope === 'ALL' ? undefined : deptScope);

  const filteredClasses = classes.filter(cls => {
    if (selectedYear !== 'ALL' && cls.year !== Number(selectedYear)) return false;
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B2A23]">
            Live attendance {isPrincipal ? '' : `· ${user?.departmentCode}`}
          </h1>
          <p className="text-xs text-[#647068] mt-1">
            {isPrincipal ? 'All departments, year & section' : `${user?.departmentCode} department, year & section`} · {selectedDate}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPrincipal && (
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="text-xs font-semibold border border-[#DCD4C1] rounded-xl px-3.5 py-2 bg-white text-[#1B2A23]"
            >
              <option value="ALL">All Departments</option>
              {departments.map(d => (
                <option key={d.id} value={d.code}>
                  Dept: {d.code}
                </option>
              ))}
            </select>
          )}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="text-xs font-semibold border border-[#DCD4C1] rounded-xl px-3.5 py-2 bg-white text-[#1B2A23]"
          >
            <option value="ALL">All Years</option>
            <option value="1">Year: 1</option>
            <option value="2">Year: 2</option>
            <option value="3">Year: 3</option>
            <option value="4">Year: 4</option>
          </select>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-xs font-semibold border border-[#DCD4C1] rounded-xl px-3.5 py-2 bg-white text-[#1B2A23]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredClasses.map(cls => {
          const consolidation = dbService.getDailyConsolidationStatus(cls.id, selectedDate);
          const classStudents = students.filter(s => s.classId === cls.id);
          const report = dbService.getClassDailyReport(cls.id, selectedDate);

          return (
            <div key={cls.id} className="erp-card p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#EFE9DC]">
                <div>
                  <h3 className="font-serif-display text-lg font-bold text-[#1B2A23]">{cls.name}</h3>
                  <p className="text-xs text-[#647068]">
                    Coordinator: <strong className="text-[#1B2A23]">{cls.permanentCcStaffName}</strong>
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    report?.status === 'APPROVED'
                      ? 'bg-[#DCF0E6] text-[#1A5E48]'
                      : report?.status === 'SUBMITTED'
                      ? 'bg-[#FAF0D4] text-[#945F00]'
                      : 'bg-[#EFE9DC] text-[#536159]'
                  }`}
                >
                  {report?.status || 'In progress'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-[#FAF7F0] border border-[#EFE9DC]">
                  <span className="text-[#647068] block text-[10px] uppercase font-bold">
                    Students
                  </span>
                  <span className="font-serif-display font-bold text-[#1B2A23] text-lg">
                    {classStudents.length}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#DCF0E6] border border-[#C3E2D2]">
                  <span className="text-[#1A5E48] block text-[10px] uppercase font-bold">
                    Submitted
                  </span>
                  <span className="font-serif-display font-bold text-[#1A5E48] text-lg">
                    {consolidation.submittedCount} / 6
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#FAF0D4] border border-[#EBDAA8]">
                  <span className="text-[#945F00] block text-[10px] uppercase font-bold">
                    Completion
                  </span>
                  <span className="font-serif-display font-bold text-[#945F00] text-lg">
                    {consolidation.completionPercentage}%
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] text-[#647068] font-medium">
                  <span>Periods breakdown</span>
                  <span>{consolidation.submittedCount} completed</span>
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {consolidation.periodStatuses.map(p => (
                    <div
                      key={p.periodNumber}
                      className={`h-8 rounded-xl text-[11px] font-bold flex items-center justify-center border ${
                        p.isSubmitted
                          ? 'bg-[#1A5E48] text-white border-[#1A5E48]'
                          : 'bg-[#FAF7F0] text-[#647068] border-[#DCD4C1]'
                      }`}
                      title={`Period ${p.periodNumber}: ${p.subjectCode} (${p.staffName})`}
                    >
                      P{p.periodNumber}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-1 flex items-center justify-end">
                <button
                  onClick={() => navigate('/hod/submissions')}
                  className="text-xs font-semibold text-[#1A5E48] hover:underline flex items-center gap-1"
                >
                  <span>Review CC report</span>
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

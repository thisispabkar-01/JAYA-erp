import React, { useMemo, useState } from 'react';
import {
  dbService,
  getCollegeTodayDate,
  getWeekDatesForDate,
} from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Clock } from 'lucide-react';

export const StudentTimetablePage: React.FC = () => {
  const { user } = useAuth();
  const today = getCollegeTodayDate();
  const [selectedDate, setSelectedDate] = useState<string>(today);

  const student = dbService
    .getStudents()
    .find(s => s.id === user?.id || s.regNo === user?.identifier);
  const classId = student?.classId || 'cls-3-cse-a';
  const targetClass = dbService.getClassById(classId);
  const timetable = dbService.getTimetable(classId);
  const weekDates = useMemo(() => getWeekDatesForDate(selectedDate), [selectedDate]);
  const weekExceptions = dbService.getTimetableExceptionsForDates(
    Object.values(weekDates),
    classId
  );

  const days = [
    { num: 1, name: 'Monday' },
    { num: 2, name: 'Tuesday' },
    { num: 3, name: 'Wednesday' },
    { num: 4, name: 'Thursday' },
    { num: 5, name: 'Friday' },
  ];

  const periods = [
    { num: 1, time: '08:30 - 09:20' },
    { num: 2, time: '09:20 - 10:10' },
    { num: 3, time: '10:30 - 11:20' },
    { num: 4, time: '11:20 - 12:10' },
    { num: 5, time: '01:00 - 01:50' },
    { num: 6, time: '01:50 - 02:40' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            <span>Class Academic Timetable ({targetClass?.name})</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Class Coordinator: <strong className="text-gray-700">{targetClass?.permanentCcStaffName}</strong> • Week: {weekDates[1]} to {weekDates[5]}
          </p>
        </div>

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="text-xs font-semibold border border-gray-300 rounded-xl px-3 py-1.5 bg-white"
        />
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-xs border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-gray-100/80 text-gray-700 font-bold border-b border-gray-200">
                <th className="p-3 text-left w-32 border-r border-gray-200">Day / Date</th>
                {periods.map(p => (
                  <th key={p.num} className="p-3 text-center border-r border-gray-200 last:border-r-0 min-w-[140px]">
                    <div>Period {p.num}</div>
                    <div className="text-[10px] font-normal text-gray-500">{p.time}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {days.map(d => {
                const dayDate = weekDates[d.num];
                return (
                  <tr key={d.num} className="hover:bg-gray-50/50 transition">
                    <td className="p-3 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                      <div>{d.name}</div>
                      <div className="text-[10px] font-mono font-normal text-gray-500">{dayDate}</div>
                    </td>
                    {periods.map(p => {
                      const slot = timetable.find(t => t.dayOfWeek === d.num && t.periodNumber === p.num);
                      const ex = weekExceptions.find(e => e.date === dayDate && e.periodNumber === p.num);
                      const isCancelled = ex?.changeType === 'CANCELLED_CLASS';

                      return (
                        <td
                          key={p.num}
                          className={`p-2.5 border-r border-gray-200 last:border-r-0 ${
                            isCancelled ? 'bg-rose-50/70' : ex ? 'bg-amber-50/80' : ''
                          }`}
                        >
                          {isCancelled ? (
                            <div className="space-y-1">
                              <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[9px] font-bold">
                                CANCELLED
                              </span>
                              <p className="text-[10px] text-rose-700 truncate">{ex.reason}</p>
                            </div>
                          ) : slot || ex ? (
                            <div className="space-y-1">
                              <span className="font-bold text-indigo-700 font-mono block">
                                {ex?.replacementSubjectCode || slot?.subjectCode || 'SPECIAL'}
                              </span>
                              <p className="font-medium text-gray-900 truncate text-[11px]">
                                {ex?.replacementSubjectName || slot?.subjectName || ex?.reason}
                              </p>
                              {ex ? (
                                <div className="p-1 rounded bg-amber-100 text-amber-900 text-[10px] font-semibold">
                                  Sub: {ex.replacementStaffName}
                                </div>
                              ) : (
                                <div className="flex items-center justify-between text-[10px] text-gray-500">
                                  <span className="truncate">{slot?.staffName}</span>
                                  <span className="font-mono text-gray-400">{slot?.roomNumber}</span>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="text-center py-3 text-gray-300 italic text-[11px]">
                              Free
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

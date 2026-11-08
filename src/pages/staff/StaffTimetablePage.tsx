import React from 'react';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Clock, Calendar, School, AlertCircle } from 'lucide-react';

export const StaffTimetablePage: React.FC = () => {
  const { user } = useAuth();
  const today = getCollegeTodayDate();
  const staffId = user?.id || 'staff-01';

  const timetable = dbService.getStaffTimetable(staffId);
  const exceptions = dbService.getTimetableExceptions(today).filter(e => e.replacementStaffId === staffId);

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
      <div>
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Clock className="w-5 h-5 text-indigo-600" />
          <span>My Assigned Academic Timetable</span>
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Weekly teaching obligations, laboratory sessions, and assigned substitution periods.
        </p>
      </div>

      {exceptions.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
          <span className="font-bold uppercase tracking-wider text-[10px] text-amber-700">Substitution Alert</span>
          <p className="font-medium">You have {exceptions.length} substitution assignment(s) for today ({today}).</p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-xs border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-gray-100/80 text-gray-700 font-bold border-b border-gray-200">
                <th className="p-3 text-left w-28 border-r border-gray-200">Day</th>
                {periods.map(p => (
                  <th key={p.num} className="p-3 text-center border-r border-gray-200 last:border-r-0 min-w-[140px]">
                    <div>Period {p.num}</div>
                    <div className="text-[10px] font-normal text-gray-500">{p.time}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {days.map(d => (
                <tr key={d.num} className="hover:bg-gray-50/50 transition">
                  <td className="p-3 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                    {d.name}
                  </td>
                  {periods.map(p => {
                    const slot = timetable.find(t => t.dayOfWeek === d.num && t.periodNumber === p.num);
                    const isToday = (new Date(today).getDay() || 7) === d.num;
                    const exception = isToday ? exceptions.find(e => e.periodNumber === p.num) : null;

                    return (
                      <td
                        key={p.num}
                        className={`p-2.5 border-r border-gray-200 last:border-r-0 ${
                          exception ? 'bg-amber-50/80' : ''
                        }`}
                      >
                        {slot ? (
                          <div className="space-y-1">
                            <span className="font-bold text-indigo-700 font-mono block">{slot.subjectCode}</span>
                            <p className="font-medium text-gray-900 truncate text-[11px]">{slot.subjectName}</p>
                            <div className="flex items-center justify-between text-[10px] text-gray-500">
                              <span>{dbService.getClassById(slot.classId)?.name}</span>
                              <span className="font-mono">{slot.roomNumber}</span>
                            </div>
                          </div>
                        ) : exception ? (
                          <div className="p-1.5 rounded bg-amber-100 text-amber-900 text-[10px]">
                            <strong className="block">Substitution</strong>
                            <span>Period {p.num}</span>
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
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};


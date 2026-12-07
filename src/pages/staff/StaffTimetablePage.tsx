import React, { useMemo, useState } from 'react';
import {
  dbService,
  getCollegeTodayDate,
  getWeekDatesForDate,
} from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Clock } from 'lucide-react';

export const StaffTimetablePage: React.FC = () => {
  const { user } = useAuth();
  const today = getCollegeTodayDate();
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const staffId = user?.id || 'staff-01';

  const weekDates = useMemo(() => getWeekDatesForDate(selectedDate), [selectedDate]);
  const timetable = dbService.getStaffTimetable(staffId);
  const staffExceptions = dbService.getTimetableExceptionsForStaff(
    Object.values(weekDates),
    staffId
  );

  const incomingSubs = staffExceptions.filter(
    e => e.replacementStaffId === staffId && e.changeType !== 'CANCELLED_CLASS'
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
            <span>My Assigned Academic Timetable</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Weekly teaching obligations, laboratory sessions, and assigned alternative/substitution periods ({weekDates[1]} to {weekDates[5]}).
          </p>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
            Week Of Date
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-xs font-semibold border border-gray-300 rounded-xl px-3 py-1.5 bg-white"
          />
        </div>
      </div>

      {incomingSubs.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1.5">
          <span className="font-bold uppercase tracking-wider text-[10px] text-amber-700">
            Alternative / Substitution Duty Alert
          </span>
          <p className="font-medium">
            You have {incomingSubs.length} substitution/special assignment(s) scheduled during the week of {weekDates[1]}:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {incomingSubs.map(ex => (
              <span
                key={ex.id}
                className="px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-[11px] font-semibold"
              >
                {ex.date} · P{ex.periodNumber} · {dbService.getClassById(ex.classId)?.name} ({ex.replacementSubjectCode || 'Class'})
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-xs border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-gray-100/80 text-gray-700 font-bold border-b border-gray-200">
                <th className="p-3 text-left w-32 border-r border-gray-200">Day / Date</th>
                {periods.map(p => (
                  <th key={p.num} className="p-3 text-center border-r border-gray-200 last:border-r-0 min-w-[145px]">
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
                      const ownSlot = timetable.find(t => t.dayOfWeek === d.num && t.periodNumber === p.num);
                      const incomingSub = staffExceptions.find(
                        e =>
                          e.date === dayDate &&
                          e.periodNumber === p.num &&
                          e.replacementStaffId === staffId &&
                          e.changeType !== 'CANCELLED_CLASS'
                      );
                      const outgoingEx = ownSlot
                        ? staffExceptions.find(
                            e =>
                              e.date === dayDate &&
                              e.periodNumber === p.num &&
                              e.classId === ownSlot.classId &&
                              e.originalStaffId === staffId
                          )
                        : undefined;

                      return (
                        <td
                          key={p.num}
                          className={`p-2.5 border-r border-gray-200 last:border-r-0 ${
                            incomingSub
                              ? 'bg-amber-50/80'
                              : outgoingEx
                              ? 'bg-gray-50/90'
                              : ''
                          }`}
                        >
                          {incomingSub ? (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className="px-1.5 py-0.5 rounded bg-amber-200 text-amber-900 font-bold text-[9px] uppercase">
                                  {incomingSub.changeType === 'SPECIAL_CLASS' ? 'Special' : 'Sub Duty'}
                                </span>
                                <span className="font-mono text-[10px] text-amber-800">
                                  {incomingSub.roomNumber || 'LH'}
                                </span>
                              </div>
                              <span className="font-bold text-indigo-700 font-mono block">
                                {incomingSub.replacementSubjectCode || 'SUB'}
                              </span>
                              <p className="font-medium text-gray-900 truncate text-[11px]">
                                {incomingSub.replacementSubjectName || incomingSub.reason}
                              </p>
                              <div className="text-[10px] text-amber-900 font-semibold truncate">
                                {dbService.getClassById(incomingSub.classId)?.name}
                              </div>
                            </div>
                          ) : ownSlot ? (
                            <div className="space-y-1">
                              <span className={`font-bold font-mono block ${outgoingEx ? 'text-gray-400 line-through' : 'text-indigo-700'}`}>
                                {ownSlot.subjectCode}
                              </span>
                              <p className={`font-medium truncate text-[11px] ${outgoingEx ? 'text-gray-400' : 'text-gray-900'}`}>
                                {ownSlot.subjectName}
                              </p>
                              <div className="flex items-center justify-between text-[10px] text-gray-500">
                                <span>{dbService.getClassById(ownSlot.classId)?.name}</span>
                                <span className="font-mono">{ownSlot.roomNumber}</span>
                              </div>
                              {outgoingEx && (
                                <div className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                  outgoingEx.changeType === 'CANCELLED_CLASS'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-gray-200 text-gray-700'
                                }`}>
                                  {outgoingEx.changeType === 'CANCELLED_CLASS'
                                    ? 'Cancelled'
                                    : `Covered by ${outgoingEx.replacementStaffName}`}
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

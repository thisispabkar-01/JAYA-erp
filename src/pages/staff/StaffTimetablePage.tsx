import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  dbService,
  getCollegeTodayDate,
  getWeekDatesForDate,
} from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Clock } from 'lucide-react';

export const StaffTimetablePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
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
    { num: 1, name: 'Mon' },
    { num: 2, name: 'Tue' },
    { num: 3, name: 'Wed' },
    { num: 4, name: 'Thu' },
    { num: 5, name: 'Fri' },
  ];

  const periods = [
    { num: 1, time: '08:30' },
    { num: 2, time: '09:20' },
    { num: 3, time: '10:30' },
    { num: 4, time: '11:20' },
    { num: 5, time: '01:00' },
    { num: 6, time: '01:50' },
  ];

  const openRollCall = (classId: string, subjectId: string, periodNumber: number) => {
    navigate('/staff/attendance', {
      state: { classId, subjectId, periodNumber },
    });
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B2A23] flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#1A5E48]" />
            <span>My Weekly Timetable</span>
          </h1>
          <p className="text-xs text-[#647068] mt-1">
            Click any scheduled period to open Roll Call directly ({weekDates[1]} to {weekDates[5]}).
          </p>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-[#647068] uppercase tracking-wider mb-1">
            Week Of
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-xs font-semibold border border-[#DCD4C1] rounded-xl px-3 py-2 bg-white"
          />
        </div>
      </div>

      {incomingSubs.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-[#FAF0D4] border border-[#EBDAA8] text-[#945F00] text-xs space-y-1.5">
          <span className="font-bold uppercase tracking-wider text-[10px]">
            Substitution Duty Assigned
          </span>
          <div className="flex flex-wrap gap-2">
            {incomingSubs.map(ex => (
              <button
                key={ex.id}
                type="button"
                onClick={() =>
                  openRollCall(
                    ex.classId,
                    ex.replacementSubjectId || ex.originalSubjectId,
                    ex.periodNumber
                  )
                }
                className="px-2.5 py-1 rounded-lg bg-white border border-[#EBDAA8] text-[11px] font-semibold hover:bg-[#FAF7F0]"
              >
                {ex.date} · P{ex.periodNumber} · {dbService.getClassById(ex.classId)?.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="erp-card overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-xs border-collapse lg:table-fixed min-w-[680px] lg:min-w-0">
            <thead>
              <tr className="bg-[#FCFBF8] text-[#647068] font-bold border-b border-[#E5DFD0]">
                <th className="p-2.5 text-left w-20 border-r border-[#EFE9DC]">Day</th>
                {periods.map(p => (
                  <th
                    key={p.num}
                    className="p-2 text-center border-r border-[#EFE9DC] last:border-r-0"
                  >
                    <div className="text-[#1B2A23]">P{p.num}</div>
                    <div className="text-[10px] font-normal text-[#647068]">{p.time}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9DC]">
              {days.map(d => {
                const dayDate = weekDates[d.num];
                return (
                  <tr key={d.num}>
                    <td className="p-2.5 font-bold text-[#1B2A23] bg-[#FCFBF8] border-r border-[#EFE9DC]">
                      <div>{d.name}</div>
                      <div className="text-[10px] font-mono font-normal text-[#647068]">
                        {dayDate.slice(5)}
                      </div>
                    </td>
                    {periods.map(p => {
                      const ownSlot = timetable.find(
                        t => t.dayOfWeek === d.num && t.periodNumber === p.num
                      );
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
                          className={`p-2 border-r border-[#EFE9DC] last:border-r-0 align-top ${
                            incomingSub ? 'bg-[#FAF0D4]/60' : outgoingEx ? 'bg-[#EFE9DC]/50' : ''
                          }`}
                        >
                          {incomingSub ? (
                            <button
                              type="button"
                              onClick={() =>
                                openRollCall(
                                  incomingSub.classId,
                                  incomingSub.replacementSubjectId || incomingSub.originalSubjectId,
                                  p.num
                                )
                              }
                              className="w-full text-left space-y-1 p-1.5 rounded-lg hover:bg-white/80 transition"
                            >
                              <span className="px-1.5 py-0.5 rounded bg-[#E5A93C] text-[#1B2A23] font-bold text-[9px] uppercase">
                                Sub Duty
                              </span>
                              <span className="font-bold text-[#1A5E48] font-mono block text-[11px]">
                                {incomingSub.replacementSubjectCode || 'SUB'}
                              </span>
                              <span className="text-[10px] text-[#1B2A23] font-semibold block truncate">
                                {dbService.getClassById(incomingSub.classId)?.name}
                              </span>
                            </button>
                          ) : ownSlot ? (
                            <button
                              type="button"
                              disabled={Boolean(outgoingEx)}
                              onClick={() =>
                                openRollCall(ownSlot.classId, ownSlot.subjectId, p.num)
                              }
                              className="w-full text-left space-y-0.5 p-1.5 rounded-lg hover:bg-[#DCF0E6]/60 disabled:opacity-60 transition"
                            >
                              <span
                                className={`font-bold font-mono block text-[11px] ${
                                  outgoingEx ? 'text-[#647068] line-through' : 'text-[#1A5E48]'
                                }`}
                              >
                                {ownSlot.subjectCode}
                              </span>
                              <p className="font-medium truncate text-[11px] text-[#1B2A23]">
                                {ownSlot.subjectName}
                              </p>
                              <div className="flex items-center justify-between text-[10px] text-[#647068]">
                                <span>{dbService.getClassById(ownSlot.classId)?.name}</span>
                                <span className="font-mono">{ownSlot.roomNumber}</span>
                              </div>
                            </button>
                          ) : (
                            <div className="text-center py-3 text-[#C2B9A5] italic text-[11px]">
                              —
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

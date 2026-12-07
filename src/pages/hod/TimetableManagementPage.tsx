import React, { useEffect, useMemo, useState } from 'react';
import {
  dbService,
  getCollegeTodayDate,
  getDayOfWeekFromDate,
  getWeekDatesForDate,
} from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { TimetableEntry, TimetableException, TimetableChangeType } from '../../types';
import {
  Clock,
  AlertTriangle,
  CheckCircle2,
  Download,
  Edit2,
  UserCheck,
  X,
  Filter,
  RotateCcw,
} from 'lucide-react';
import * as XLSX from 'xlsx';

export const TimetableManagementPage: React.FC = () => {
  const { user } = useAuth();
  const isPrincipal = user?.role === 'PRINCIPAL';
  const [refreshTick, setRefreshTick] = useState(0);

  const departments = useMemo(() => dbService.getDepartments(), [refreshTick]);
  const [selectedDept, setSelectedDept] = useState<string>(
    isPrincipal ? 'ALL' : user?.departmentCode || 'CSE'
  );

  const allClasses = useMemo(() => dbService.getClasses(), [refreshTick]);
  const scopedClasses = useMemo(() => {
    const deptFilter = isPrincipal ? selectedDept : user?.departmentCode || 'CSE';
    if (deptFilter === 'ALL') return allClasses;
    return allClasses.filter(c => c.departmentCode === deptFilter);
  }, [allClasses, isPrincipal, selectedDept, user?.departmentCode]);

  const [selectedClassId, setSelectedClassId] = useState<string>(() => {
    if (!isPrincipal && user?.departmentCode) {
      const first = dbService.getClasses(user.departmentCode)[0];
      return first?.id || 'cls-3-cse-a';
    }
    return 'cls-3-cse-a';
  });

  useEffect(() => {
    if (scopedClasses.length > 0 && !scopedClasses.some(c => c.id === selectedClassId)) {
      setSelectedClassId(scopedClasses[0].id);
    }
  }, [scopedClasses, selectedClassId]);

  const [selectedDate, setSelectedDate] = useState<string>(getCollegeTodayDate());

  // Filters
  const [filterDay, setFilterDay] = useState<number | 'ALL'>('ALL');
  const [filterStaffId, setFilterStaffId] = useState<string>('ALL');
  const [filterSlotMode, setFilterSlotMode] = useState<'ALL' | 'SUBSTITUTIONS_ONLY' | 'REGULAR_ONLY'>('ALL');

  // Availability Finder State
  const [showAvailabilityFinder, setShowAvailabilityFinder] = useState(false);
  const [finderDay, setFinderDay] = useState<number>(() => {
    const dow = getDayOfWeekFromDate(getCollegeTodayDate());
    return dow >= 1 && dow <= 5 ? dow : 1;
  });
  const [finderPeriod, setFinderPeriod] = useState<number>(1);

  // Cell Modal State
  const [activeCell, setActiveCell] = useState<{
    day: number;
    period: number;
    entry?: TimetableEntry;
    existingException?: TimetableException;
  } | null>(null);
  const [modalDate, setModalDate] = useState<string>(selectedDate);
  const [changeType, setChangeType] = useState<TimetableChangeType>('TEMPORARY_SUBSTITUTION');
  const [replacementStaffId, setReplacementStaffId] = useState<string>('');
  const [replacementSubjectId, setReplacementSubjectId] = useState<string>('');
  const [roomNumber, setRoomNumber] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [conflictError, setConflictError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const activeClass = useMemo(
    () => dbService.getClassById(selectedClassId),
    [selectedClassId, refreshTick]
  );

  // Scoped faculty for the active class's department (or HOD's department)
  const deptCodeForClass = activeClass?.departmentCode || (isPrincipal ? 'ALL' : user?.departmentCode || 'CSE');
  const staffList = useMemo(
    () => dbService.getStaff(deptCodeForClass),
    [deptCodeForClass, refreshTick]
  );
  const deptSubjects = useMemo(() => {
    const deptId = activeClass?.departmentId || user?.departmentId;
    return dbService.getSubjects(deptId);
  }, [activeClass?.departmentId, user?.departmentId, refreshTick]);

  const timetable = useMemo(
    () => dbService.getTimetable(selectedClassId),
    [selectedClassId, refreshTick]
  );

  // Compute Monday..Friday dates for the week of selectedDate
  const weekDates = useMemo(() => getWeekDatesForDate(selectedDate), [selectedDate]);
  const weekExceptions = useMemo(
    () => dbService.getTimetableExceptionsForDates(Object.values(weekDates), selectedClassId),
    [weekDates, selectedClassId, refreshTick]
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

  const visibleDays = filterDay === 'ALL' ? days : days.filter(d => d.num === filterDay);

  const openCellModal = (day: number, period: number, preselectedStaffId?: string) => {
    const entry = timetable.find(t => t.dayOfWeek === day && t.periodNumber === period);
    const targetDate = weekDates[day] || selectedDate;
    const existingException = weekExceptions.find(
      e => e.date === targetDate && e.periodNumber === period
    );

    const candidates = dbService.getAvailableSubstitutes(
      targetDate,
      day,
      period,
      selectedClassId,
      deptCodeForClass
    );
    const defaultAvailable =
      candidates.find(c => c.isAvailable && c.staff.id !== entry?.staffId)?.staff.id ||
      candidates.find(c => c.staff.id !== entry?.staffId)?.staff.id ||
      staffList[0]?.id ||
      '';

    setActiveCell({ day, period, entry, existingException });
    setModalDate(targetDate);
    setChangeType(
      existingException?.changeType || (entry ? 'TEMPORARY_SUBSTITUTION' : 'SPECIAL_CLASS')
    );
    setReplacementStaffId(
      preselectedStaffId ||
        existingException?.replacementStaffId ||
        defaultAvailable
    );
    setReplacementSubjectId(
      existingException?.replacementSubjectId ||
        entry?.subjectId ||
        deptSubjects[0]?.id ||
        ''
    );
    setRoomNumber(existingException?.roomNumber || entry?.roomNumber || `LH-${activeClass?.year || 3}01`);
    setReason(existingException?.reason || '');
    setConflictError(null);
  };

  const handleSaveSubstitution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeCell) return;
    setConflictError(null);

    const replacementStaff = staffList.find(s => s.id === replacementStaffId);
    const chosenSubject = deptSubjects.find(s => s.id === replacementSubjectId);
    const effectiveDayOfWeek =
      changeType === 'PERMANENT_MODIFICATION'
        ? activeCell.day
        : getDayOfWeekFromDate(modalDate);

    const res = dbService.createTimetableSubstitution(
      {
        date: modalDate,
        dayOfWeek: effectiveDayOfWeek,
        classId: selectedClassId,
        periodNumber: activeCell.period,
        originalSubjectId: activeCell.entry?.subjectId || '',
        originalStaffId: activeCell.entry?.staffId || '',
        originalStaffName: activeCell.entry?.staffName || '',
        replacementSubjectId: chosenSubject?.id || activeCell.entry?.subjectId,
        replacementSubjectCode: chosenSubject?.code || activeCell.entry?.subjectCode,
        replacementSubjectName: chosenSubject?.name || activeCell.entry?.subjectName,
        replacementStaffId: changeType === 'CANCELLED_CLASS' ? undefined : replacementStaffId,
        replacementStaffName:
          changeType === 'CANCELLED_CLASS' ? undefined : replacementStaff?.name,
        roomNumber: roomNumber || activeCell.entry?.roomNumber,
        changeType,
        reason:
          reason ||
          (changeType === 'CANCELLED_CLASS'
            ? 'Class cancelled'
            : changeType === 'SPECIAL_CLASS'
            ? 'Special academic session'
            : 'Alternative faculty assigned'),
        effectiveDate: modalDate,
        createdBy: user.name,
      },
      { id: user.id, name: user.name, role: user.role }
    );

    if (!res.success) {
      setConflictError(res.message);
    } else {
      setSuccessMsg(res.message);
      setActiveCell(null);
      setRefreshTick(t => t + 1);
      setTimeout(() => setSuccessMsg(null), 5000);
    }
  };

  const handleRevertException = () => {
    if (!user || !activeCell?.existingException) return;
    const res = dbService.removeTimetableException(
      activeCell.existingException.date,
      selectedClassId,
      activeCell.period,
      { id: user.id, name: user.name, role: user.role }
    );
    if (res.success) {
      setSuccessMsg(res.message);
      setActiveCell(null);
      setRefreshTick(t => t + 1);
      setTimeout(() => setSuccessMsg(null), 4000);
    }
  };

  const handleExportTimetableExcel = () => {
    const data: any[] = [];
    visibleDays.forEach(d => {
      const dayDate = weekDates[d.num];
      const row: any = { Day: `${d.name} (${dayDate})` };
      periods.forEach(p => {
        const slot = timetable.find(t => t.dayOfWeek === d.num && t.periodNumber === p.num);
        const ex = weekExceptions.find(e => e.date === dayDate && e.periodNumber === p.num);
        if (ex?.changeType === 'CANCELLED_CLASS') {
          row[`Period ${p.num} (${p.time})`] = `CANCELLED (${ex.reason})`;
        } else if (ex) {
          row[`Period ${p.num} (${p.time})`] = `${ex.replacementSubjectCode || slot?.subjectCode || 'SPECIAL'} - Sub: ${ex.replacementStaffName}`;
        } else {
          row[`Period ${p.num} (${p.time})`] = slot ? `${slot.subjectCode} - ${slot.staffName}` : 'FREE';
        }
      });
      data.push(row);
    });

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Timetable');
    XLSX.writeFile(wb, `${activeClass?.name || 'Class'}_Timetable_${selectedDate}.xlsx`);
  };

  const finderDate = weekDates[finderDay] || selectedDate;
  const availabilityList = dbService.getAvailableSubstitutes(
    finderDate,
    finderDay,
    finderPeriod,
    selectedClassId,
    deptCodeForClass
  );

  const activeCellAvailability = activeCell
    ? dbService.getAvailableSubstitutes(
        modalDate,
        getDayOfWeekFromDate(modalDate),
        activeCell.period,
        selectedClassId,
        deptCodeForClass
      )
    : [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            <span>Master Timetable &amp; Alternative Staff Management</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {isPrincipal
              ? 'College-wide Timetable & Substitution Control across all departments.'
              : `${user?.departmentCode || 'Department'} Timetable — click any period slot to assign alternative staff, special classes, or permanent edits.`}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowAvailabilityFinder(true)}
            className="px-3 py-1.5 rounded-lg border border-indigo-200 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition flex items-center gap-1.5 shadow-xs"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Substitute Availability Matrix</span>
          </button>
          <button
            onClick={handleExportTimetableExcel}
            className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 bg-white hover:bg-gray-50 transition flex items-center gap-1.5 shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* FILTER BAR */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-gray-700">
            <Filter className="w-4 h-4 text-indigo-600" />
            <span>Timetable &amp; Substitution Filters</span>
          </div>
          <button
            onClick={() => {
              setFilterDay('ALL');
              setFilterStaffId('ALL');
              setFilterSlotMode('ALL');
            }}
            className="text-[11px] text-indigo-600 hover:underline font-semibold"
          >
            Reset Filters
          </button>
        </div>

        <div className={`grid grid-cols-1 sm:grid-cols-2 ${isPrincipal ? 'md:grid-cols-6' : 'md:grid-cols-5'} gap-3 text-xs`}>
          {isPrincipal && (
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                Department
              </label>
              <select
                value={selectedDept}
                onChange={(e) => {
                  setSelectedDept(e.target.value);
                  setFilterStaffId('ALL');
                }}
                className="w-full font-semibold border border-gray-300 rounded-lg px-2.5 py-1.5 bg-gray-50 focus:bg-white"
              >
                <option value="ALL">All Departments ({departments.length})</option>
                {departments.map(d => (
                  <option key={d.id} value={d.code}>
                    {d.code} — {d.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* 1. Target Class */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
              Class &amp; Section
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => {
                setSelectedClassId(e.target.value);
                setFilterStaffId('ALL');
              }}
              className="w-full font-semibold border border-gray-300 rounded-lg px-2.5 py-1.5 bg-gray-50 focus:bg-white"
            >
              {scopedClasses.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Week Reference Date */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
              Week Of Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full font-semibold border border-gray-300 rounded-lg px-2.5 py-1.5 bg-gray-50 focus:bg-white"
            />
          </div>

          {/* 3. Day Filter */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
              Filter by Day
            </label>
            <select
              value={filterDay}
              onChange={(e) => setFilterDay(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))}
              className="w-full font-semibold border border-gray-300 rounded-lg px-2.5 py-1.5 bg-gray-50 focus:bg-white"
            >
              <option value="ALL">All Days (Mon - Fri)</option>
              {days.map(d => (
                <option key={d.num} value={d.num}>
                  {d.name} ({weekDates[d.num]})
                </option>
              ))}
            </select>
          </div>

          {/* 4. Faculty Filter */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
              Filter by Faculty / Substitute
            </label>
            <select
              value={filterStaffId}
              onChange={(e) => setFilterStaffId(e.target.value)}
              className="w-full font-semibold border border-gray-300 rounded-lg px-2.5 py-1.5 bg-gray-50 focus:bg-white"
            >
              <option value="ALL">All {deptCodeForClass} Faculty</option>
              {staffList.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.staffId})
                </option>
              ))}
            </select>
          </div>

          {/* 5. Slot Mode */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
              Slot View Mode
            </label>
            <select
              value={filterSlotMode}
              onChange={(e) => setFilterSlotMode(e.target.value as any)}
              className="w-full font-semibold border border-gray-300 rounded-lg px-2.5 py-1.5 bg-gray-50 focus:bg-white"
            >
              <option value="ALL">All Schedule Slots</option>
              <option value="SUBSTITUTIONS_ONLY">Substitutions Only</option>
              <option value="REGULAR_ONLY">Permanent Slots Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* INTERACTIVE TIMETABLE GRID */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-gray-900">
              {activeClass?.name} • Weekly Timetable ({weekDates[1]} to {weekDates[5]})
            </h3>
            <p className="text-xs text-gray-500">
              {filterDay !== 'ALL' ? `Showing ${days.find(d => d.num === filterDay)?.name}` : 'Showing All Days'}
              {filterStaffId !== 'ALL' && ` • Filtered for: ${staffList.find(s => s.id === filterStaffId)?.name}`}
              {filterSlotMode === 'SUBSTITUTIONS_ONLY' && ' • Only Substituted Periods'}
              {` • ${weekExceptions.length} active substitution/change(s) this week`}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            Click any cell to assign alternative staff
          </span>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-xs border-collapse min-w-[760px]">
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
              {visibleDays.map(d => {
                const dayDate = weekDates[d.num];
                const isSelectedDay = dayDate === selectedDate;
                return (
                  <tr key={d.num} className="hover:bg-gray-50/50 transition">
                    <td className={`p-3 font-bold text-gray-900 border-r border-gray-200 ${isSelectedDay ? 'bg-indigo-50/60' : 'bg-gray-50/70'}`}>
                      <div>{d.name}</div>
                      <div className="text-[10px] font-mono font-normal text-gray-500">{dayDate}</div>
                    </td>
                    {periods.map(p => {
                      const slot = timetable.find(t => t.dayOfWeek === d.num && t.periodNumber === p.num);
                      const exception = weekExceptions.find(e => e.date === dayDate && e.periodNumber === p.num);

                      const matchesStaff =
                        filterStaffId === 'ALL' ||
                        slot?.staffId === filterStaffId ||
                        exception?.replacementStaffId === filterStaffId;

                      const matchesMode =
                        filterSlotMode === 'ALL' ||
                        (filterSlotMode === 'SUBSTITUTIONS_ONLY' && Boolean(exception)) ||
                        (filterSlotMode === 'REGULAR_ONLY' && !exception);

                      const isDimmed = !matchesStaff || !matchesMode;
                      const isCancelled = exception?.changeType === 'CANCELLED_CLASS';
                      const displaySubCode = exception?.replacementSubjectCode || slot?.subjectCode;
                      const displaySubName = exception?.replacementSubjectName || slot?.subjectName;

                      return (
                        <td
                          key={p.num}
                          onClick={() => openCellModal(d.num, p.num)}
                          className={`p-2.5 border-r border-gray-200 last:border-r-0 cursor-pointer transition hover:bg-indigo-50/40 relative group ${
                            isCancelled
                              ? 'bg-rose-50/80'
                              : exception
                              ? 'bg-amber-50/80'
                              : ''
                          } ${isDimmed ? 'opacity-25 grayscale' : ''}`}
                        >
                          {isCancelled ? (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-rose-700 font-mono line-through">
                                  {slot?.subjectCode || 'CLASS'}
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[9px] font-bold">
                                  CANCELLED
                                </span>
                              </div>
                              <p className="text-[10px] text-rose-700 truncate">{exception.reason}</p>
                            </div>
                          ) : slot || exception ? (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-indigo-700 font-mono">
                                  {displaySubCode || 'SPECIAL'}
                                </span>
                                <span className="text-[10px] text-gray-400 font-mono">
                                  {exception?.roomNumber || slot?.roomNumber || 'LH'}
                                </span>
                              </div>
                              <p className="font-medium text-gray-900 truncate text-[11px]">
                                {displaySubName || 'Special Session'}
                              </p>

                              {exception ? (
                                <div className="p-1 rounded bg-amber-100 text-amber-900 text-[10px] font-medium border border-amber-200">
                                  <span className="font-bold">
                                    {exception.changeType === 'SPECIAL_CLASS' ? 'Special:' : 'Alt:'}
                                  </span>{' '}
                                  {exception.replacementStaffName}
                                  {slot?.staffName && (
                                    <span className="block text-[9px] text-amber-700 line-through truncate">
                                      {slot.staffName}
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <p
                                  className={`text-[10px] truncate ${
                                    filterStaffId === slot?.staffId
                                      ? 'font-bold text-indigo-900'
                                      : 'text-gray-500'
                                  }`}
                                >
                                  {slot?.staffName}
                                </p>
                              )}
                            </div>
                          ) : (
                            <div className="text-center py-3 text-gray-400 italic text-[11px]">
                              Free Period
                            </div>
                          )}

                          <span className="absolute bottom-1 right-1 opacity-0 group-hover:opacity-100 text-indigo-500 transition">
                            <Edit2 className="w-3 h-3" />
                          </span>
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

      {/* SUBSTITUTE FACULTY AVAILABILITY MATRIX MODAL */}
      {showAvailabilityFinder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-white rounded-2xl max-w-full sm:max-w-2xl w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-bold text-gray-900">
                  Substitute Faculty Live Availability ({deptCodeForClass})
                </h3>
              </div>
              <button
                onClick={() => setShowAvailabilityFinder(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-gray-500">
              Select a Day and Period slot to check which <strong>{deptCodeForClass}</strong> faculty members are free and available on <strong>{finderDate}</strong>:
            </p>

            <div className="grid grid-cols-2 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Target Day</label>
                <select
                  value={finderDay}
                  onChange={(e) => setFinderDay(Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                >
                  {days.map(d => (
                    <option key={d.num} value={d.num}>
                      {d.name} ({weekDates[d.num]})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Target Period</label>
                <select
                  value={finderPeriod}
                  onChange={(e) => setFinderPeriod(Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                >
                  {periods.map(p => (
                    <option key={p.num} value={p.num}>
                      Period {p.num} ({p.time})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="max-h-72 overflow-y-auto border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-gray-50 text-gray-600 uppercase font-semibold border-b border-gray-200">
                  <tr>
                    <th className="py-2.5 px-3">Faculty Member</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Teaching / Leave Context</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {availabilityList.map(a => (
                    <tr key={a.staff.id} className="hover:bg-gray-50/70 transition">
                      <td className="py-2.5 px-3 font-bold text-gray-900">
                        {a.staff.name}{' '}
                        <span className="text-gray-400 font-mono font-normal">({a.staff.staffId})</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            a.isAvailable
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : a.status === 'ON_LEAVE'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {a.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-gray-600 text-[11px]">{a.details}</td>
                      <td className="py-2.5 px-3 text-right">
                        {a.isAvailable ? (
                          <button
                            onClick={() => {
                              setShowAvailabilityFinder(false);
                              openCellModal(finderDay, finderPeriod, a.staff.id);
                            }}
                            className="px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-semibold text-[10px] transition"
                          >
                            Assign as Sub
                          </button>
                        ) : (
                          <span className="text-[10px] text-gray-400">Unavailable</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end pt-2 border-t border-gray-100">
              <button
                onClick={() => setShowAvailabilityFinder(false)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl"
              >
                Close Matrix
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CELL EDITING / SUBSTITUTION MODAL */}
      {activeCell && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-white rounded-2xl max-w-full sm:max-w-lg w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900">
                Modify Slot: {days.find(d => d.num === activeCell.day)?.name} • Period {activeCell.period}
              </h3>
              <button
                onClick={() => setActiveCell(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {conflictError && (
              <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <span>{conflictError}</span>
              </div>
            )}

            <form onSubmit={handleSaveSubstitution} className="mt-4 space-y-4">
              <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500">Current Subject:</span>
                  <strong className="text-gray-800">{activeCell.entry?.subjectName || 'Free Period'}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Current Faculty:</span>
                  <strong className="text-gray-800">{activeCell.entry?.staffName || 'None'}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Target Class:</span>
                  <strong className="text-gray-800">{activeClass?.name}</strong>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Change Type</label>
                  <select
                    value={changeType}
                    onChange={(e) => setChangeType(e.target.value as TimetableChangeType)}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
                  >
                    <option value="TEMPORARY_SUBSTITUTION">Temporary Substitution (Single Date)</option>
                    <option value="PERMANENT_MODIFICATION">Permanent Timetable Modification</option>
                    <option value="CANCELLED_CLASS">Cancel Class Slot</option>
                    <option value="SPECIAL_CLASS">Special Academic Class</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Target Date</label>
                  <input
                    type="date"
                    required
                    disabled={changeType === 'PERMANENT_MODIFICATION'}
                    value={modalDate}
                    onChange={(e) => setModalDate(e.target.value)}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white disabled:bg-gray-100"
                  />
                </div>
              </div>

              {changeType !== 'CANCELLED_CLASS' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Alternative / Replacement Faculty ({deptCodeForClass})
                    </label>
                    <select
                      value={replacementStaffId}
                      onChange={(e) => setReplacementStaffId(e.target.value)}
                      className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white font-medium"
                    >
                      {activeCellAvailability.map(a => (
                        <option key={a.staff.id} value={a.staff.id}>
                          {a.isAvailable ? '✅' : '⚠️'} {a.staff.name} ({a.staff.staffId}) — {a.details}
                        </option>
                      ))}
                    </select>
                    <p className="text-[10px] text-gray-400 mt-1">
                      System validates teaching conflicts and approved leave records automatically before saving.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Subject</label>
                      <select
                        value={replacementSubjectId}
                        onChange={(e) => setReplacementSubjectId(e.target.value)}
                        className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
                      >
                        {deptSubjects.map(sub => (
                          <option key={sub.id} value={sub.id}>
                            {sub.code} - {sub.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">Room / Hall</label>
                      <input
                        type="text"
                        value={roomNumber}
                        onChange={(e) => setRoomNumber(e.target.value)}
                        placeholder="e.g. LH-301"
                        className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Reason for Change</label>
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Regular faculty on medical leave / special exam prep"
                  className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
                />
              </div>

              <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                {activeCell.existingException ? (
                  <button
                    type="button"
                    onClick={handleRevertException}
                    className="px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Revert to Regular</span>
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveCell(null)}
                    className="px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition"
                  >
                    Validate &amp; Publish Change
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

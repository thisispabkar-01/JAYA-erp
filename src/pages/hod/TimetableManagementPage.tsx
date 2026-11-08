import React, { useState } from 'react';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { TimetableEntry, TimetableException, TimetableChangeType, Staff } from '../../types';
import { 
  Clock, Calendar, AlertTriangle, CheckCircle2, Download, Upload, 
  Plus, Edit2, ShieldAlert, ArrowRight, UserCheck, X, Filter, 
  Search, Users, Check, AlertCircle, Eye
} from 'lucide-react';
import * as XLSX from 'xlsx';

export const TimetableManagementPage: React.FC = () => {
  const { user } = useAuth();
  const [selectedClassId, setSelectedClassId] = useState<string>('cls-3-cse-a');
  const [selectedDate, setSelectedDate] = useState<string>(getCollegeTodayDate());
  
  // NEW FILTERS REQUESTED BY USER
  const [filterDay, setFilterDay] = useState<number | 'ALL'>('ALL');
  const [filterStaffId, setFilterStaffId] = useState<string>('ALL');
  const [filterSlotMode, setFilterSlotMode] = useState<'ALL' | 'SUBSTITUTIONS_ONLY' | 'REGULAR_ONLY'>('ALL');

  // Availability Finder State
  const [showAvailabilityFinder, setShowAvailabilityFinder] = useState(false);
  const [finderDay, setFinderDay] = useState<number>(new Date(selectedDate).getDay() || 1);
  const [finderPeriod, setFinderPeriod] = useState<number>(1);

  // Modal State
  const [activeCell, setActiveCell] = useState<{ day: number; period: number; entry?: TimetableEntry } | null>(null);
  const [changeType, setChangeType] = useState<TimetableChangeType>('TEMPORARY_SUBSTITUTION');
  const [replacementStaffId, setReplacementStaffId] = useState<string>('staff-02');
  const [reason, setReason] = useState<string>('');
  const [conflictError, setConflictError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const classes = dbService.getClasses();
  const activeClass = dbService.getClassById(selectedClassId);
  const staffList = dbService.getStaff();
  const timetable = dbService.getTimetable(selectedClassId);
  const exceptions = dbService.getTimetableExceptions(selectedDate, selectedClassId);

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

  // Filtered Days to show
  const visibleDays = filterDay === 'ALL' ? days : days.filter(d => d.num === filterDay);

  const handleCellClick = (day: number, period: number) => {
    const entry = timetable.find(t => t.dayOfWeek === day && t.periodNumber === period);
    setActiveCell({ day, period, entry });
    setConflictError(null);
    setReason('');
  };

  const handleSaveSubstitution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeCell) return;
    setConflictError(null);

    const replacementStaff = staffList.find(s => s.id === replacementStaffId);

    const res = dbService.createTimetableSubstitution(
      {
        date: selectedDate,
        classId: selectedClassId,
        periodNumber: activeCell.period,
        originalSubjectId: activeCell.entry?.subjectId || '',
        originalStaffId: activeCell.entry?.staffId || '',
        originalStaffName: activeCell.entry?.staffName || '',
        replacementSubjectId: activeCell.entry?.subjectId,
        replacementStaffId,
        replacementStaffName: replacementStaff?.name,
        changeType,
        reason: reason || 'Class substitution',
        effectiveDate: selectedDate,
        createdBy: user.name
      },
      { id: user.id, name: user.name, role: user.role }
    );

    if (!res.success) {
      setConflictError(res.message);
    } else {
      setSuccessMsg(res.message);
      setActiveCell(null);
      setTimeout(() => setSuccessMsg(null), 4000);
    }
  };

  const handleExportTimetableExcel = () => {
    const data: any[] = [];
    visibleDays.forEach(d => {
      const row: any = { Day: d.name };
      periods.forEach(p => {
        const slot = timetable.find(t => t.dayOfWeek === d.num && t.periodNumber === p.num);
        row[`Period ${p.num} (${p.time})`] = slot ? `${slot.subjectCode} - ${slot.staffName}` : 'FREE';
      });
      data.push(row);
    });

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Timetable');
    XLSX.writeFile(wb, `${activeClass?.name || 'Class'}_Timetable.xlsx`);
  };

  // Live availability list for finder modal
  const availabilityList = dbService.getAvailableSubstitutes(
    selectedDate,
    finderDay,
    finderPeriod,
    selectedClassId
  );

  // Live candidates for activeCell substitution modal
  const activeCellAvailability = activeCell
    ? dbService.getAvailableSubstitutes(
        selectedDate,
        activeCell.day,
        activeCell.period,
        selectedClassId
      )
    : [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            <span>Master Timetable & Substitute Management</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Configure official weekly timetables, filter substitutions by Day and Faculty, and verify conflict-free replacements.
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

      {/* FILTER BAR WITH ADVANCED DAY & STAFF FILTERS */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-gray-700">
            <Filter className="w-4 h-4 text-indigo-600" />
            <span>Timetable & Substitution Filters</span>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 text-xs">
          {/* 1. Target Class */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
              Class & Section
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full font-semibold border border-gray-300 rounded-lg px-2.5 py-1.5 bg-gray-50 focus:bg-white"
            >
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* 2. Substitution Date */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
              Date for Substitutions
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full font-semibold border border-gray-300 rounded-lg px-2.5 py-1.5 bg-gray-50 focus:bg-white"
            />
          </div>

          {/* 3. NEW: Day Filter */}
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
                <option key={d.num} value={d.num}>{d.name}</option>
              ))}
            </select>
          </div>

          {/* 4. NEW: Staff Filter for Substitutions */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
              Filter by Faculty / Substitute
            </label>
            <select
              value={filterStaffId}
              onChange={(e) => setFilterStaffId(e.target.value)}
              className="w-full font-semibold border border-gray-300 rounded-lg px-2.5 py-1.5 bg-gray-50 focus:bg-white"
            >
              <option value="ALL">All Faculty Members</option>
              {staffList.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.staffId})</option>
              ))}
            </select>
          </div>

          {/* 5. NEW: Slot Mode */}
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
            <h3 className="text-sm font-bold text-gray-900">{activeClass?.name} • Weekly Timetable Schedule</h3>
            <p className="text-xs text-gray-500">
              {filterDay !== 'ALL' ? `Showing ${days.find(d => d.num === filterDay)?.name}` : 'Showing All Days'}
              {filterStaffId !== 'ALL' && ` • Filtered for: ${staffList.find(s => s.id === filterStaffId)?.name}`}
              {filterSlotMode === 'SUBSTITUTIONS_ONLY' && ' • Only Substituted Periods'}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            Active Version (Published)
          </span>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-xs border-collapse min-w-[760px]">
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
              {visibleDays.map(d => (
                <tr key={d.num} className="hover:bg-gray-50/50 transition">
                  <td className="p-3 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                    {d.name}
                  </td>
                  {periods.map(p => {
                    const slot = timetable.find(t => t.dayOfWeek === d.num && t.periodNumber === p.num);
                    const isToday = (new Date(selectedDate).getDay() || 7) === d.num;
                    const exception = isToday ? exceptions.find(e => e.periodNumber === p.num) : null;

                    // Apply filters
                    const matchesStaff = filterStaffId === 'ALL' || 
                      slot?.staffId === filterStaffId || 
                      exception?.replacementStaffId === filterStaffId;

                    const matchesMode = filterSlotMode === 'ALL' ||
                      (filterSlotMode === 'SUBSTITUTIONS_ONLY' && Boolean(exception)) ||
                      (filterSlotMode === 'REGULAR_ONLY' && !exception);

                    const isDimmed = !matchesStaff || !matchesMode;

                    return (
                      <td
                        key={p.num}
                        onClick={() => handleCellClick(d.num, p.num)}
                        className={`p-2.5 border-r border-gray-200 last:border-r-0 cursor-pointer transition hover:bg-indigo-50/40 relative group ${
                          exception ? 'bg-amber-50/80 border-amber-200' : ''
                        } ${isDimmed ? 'opacity-25 grayscale' : ''}`}
                      >
                        {slot ? (
                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-indigo-700 font-mono">{slot.subjectCode}</span>
                              <span className="text-[10px] text-gray-400 font-mono">{slot.roomNumber}</span>
                            </div>
                            <p className="font-medium text-gray-900 truncate text-[11px]">{slot.subjectName}</p>
                            
                            {exception ? (
                              <div className="p-1 rounded bg-amber-100 text-amber-900 text-[10px] font-medium border border-amber-200">
                                <span className="font-bold">Sub:</span> {exception.replacementStaffName}
                              </div>
                            ) : (
                              <p className={`text-[10px] truncate ${filterStaffId === slot.staffId ? 'font-bold text-indigo-900' : 'text-gray-500'}`}>
                                {slot.staffName}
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
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SUBSTITUTE FACULTY AVAILABILITY MATRIX MODAL (NEW FEATURE) */}
      {showAvailabilityFinder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-white rounded-2xl max-w-full sm:max-w-2xl w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-bold text-gray-900">
                  Substitute Faculty Live Availability Matrix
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
              Select a Day and Period slot to instantly check which faculty members are free and available for substitution on <strong>{selectedDate}</strong>:
            </p>

            {/* Day and Period pickers */}
            <div className="grid grid-cols-2 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Target Day</label>
                <select
                  value={finderDay}
                  onChange={(e) => setFinderDay(Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                >
                  {days.map(d => (
                    <option key={d.num} value={d.num}>{d.name}</option>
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
                    <option key={p.num} value={p.num}>Period {p.num} ({p.time})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Availability Table */}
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
                        {a.staff.name} <span className="text-gray-400 font-mono font-normal">({a.staff.staffId})</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          a.isAvailable
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : a.status === 'ON_LEAVE'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {a.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-gray-600 text-[11px]">
                        {a.details}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {a.isAvailable ? (
                          <button
                            onClick={() => {
                              setShowAvailabilityFinder(false);
                              handleCellClick(finderDay, finderPeriod);
                              setReplacementStaffId(a.staff.id);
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
                  <strong className="text-gray-800">{activeCell.entry?.subjectName || 'None'}</strong>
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

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Change Type</label>
                <select
                  value={changeType}
                  onChange={(e) => setChangeType(e.target.value as any)}
                  className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white"
                >
                  <option value="TEMPORARY_SUBSTITUTION">Temporary Substitution (Single Date)</option>
                  <option value="PERMANENT_MODIFICATION">Permanent Timetable Modification</option>
                  <option value="CANCELLED_CLASS">Cancel Class Slot</option>
                  <option value="SPECIAL_CLASS">Special Academic Class</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Replacement Faculty (Candidate Status Indicator)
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

              <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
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
                  Validate & Publish Change
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

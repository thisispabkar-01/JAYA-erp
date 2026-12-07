import React, { useMemo, useState } from 'react';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Calendar as CalendarIcon, Plus, Filter, CheckCircle2, X } from 'lucide-react';
import { AcademicCalendarEvent } from '../../types';

export const AcademicCalendarPage: React.FC = () => {
  const { user } = useAuth();
  const isPrincipal = user?.role === 'PRINCIPAL';
  const [refreshTick, setRefreshTick] = useState(0);

  const departments = useMemo(() => dbService.getDepartments(), []);
  const [selectedDeptId, setSelectedDeptId] = useState<string>(
    isPrincipal ? 'ALL' : user?.departmentId || 'dept-cse'
  );
  const deptIdScope = isPrincipal ? selectedDeptId : user?.departmentId || 'dept-cse';

  const events = useMemo(() => dbService.getCalendarEvents(deptIdScope), [deptIdScope, refreshTick]);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<AcademicCalendarEvent['category']>('INTERNAL_EXAM');
  const [formDeptId, setFormDeptId] = useState<string>(
    isPrincipal ? 'ALL' : user?.departmentId || 'dept-cse'
  );
  const [startDate, setStartDate] = useState('2026-11-20');
  const [endDate, setEndDate] = useState('2026-11-21');
  const [description, setDescription] = useState('');
  const [affectsTimetable, setAffectsTimetable] = useState(true);

  const filteredEvents = events.filter(e => {
    if (categoryFilter !== 'ALL' && e.category !== categoryFilter) return false;
    return true;
  });

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    dbService.addCalendarEvent(
      {
        title,
        category,
        startDate,
        endDate,
        departmentId: isPrincipal ? formDeptId : user.departmentId || 'dept-cse',
        description,
        affectsTimetable,
      },
      { id: user.id, name: user.name, role: user.role }
    );

    setSuccessMsg(`Calendar event "${title}" added to schedule.`);
    setShowAddModal(false);
    setTitle('');
    setDescription('');
    setRefreshTick(t => t + 1);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const getCategoryColor = (cat: AcademicCalendarEvent['category']) => {
    switch (cat) {
      case 'INTERNAL_EXAM':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'SEMESTER_EXAM':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'PRACTICAL_EXAM':
        return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'DEPARTMENT_EVENT':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'COLLEGE_HOLIDAY':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-indigo-600" />
            <span>
              {isPrincipal ? 'Institutional Academic Calendar' : `${user?.departmentCode} Academic Calendar`}
            </span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Centralized schedule of assessments, practical exams, symposia, and holidays.
          </p>
        </div>

        <button
          onClick={() => {
            setFormDeptId(isPrincipal ? selectedDeptId : user?.departmentId || 'dept-cse');
            setShowAddModal(true);
          }}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add Academic Event</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* FILTER BAR */}
      <div className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm flex flex-wrap items-center gap-4">
        <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-gray-400" />
          <span>Event Category:</span>
        </label>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="text-xs font-semibold border border-gray-300 rounded-lg px-3 py-1.5 bg-gray-50"
        >
          <option value="ALL">All Categories</option>
          <option value="INTERNAL_EXAM">Internal Examination (CAT)</option>
          <option value="SEMESTER_EXAM">Semester Examination</option>
          <option value="PRACTICAL_EXAM">Practical Examination</option>
          <option value="DEPARTMENT_EVENT">Department Event / Symposium</option>
          <option value="COLLEGE_HOLIDAY">College Holiday</option>
        </select>

        {isPrincipal && (
          <select
            value={selectedDeptId}
            onChange={(e) => setSelectedDeptId(e.target.value)}
            className="text-xs font-semibold border border-gray-300 rounded-lg px-3 py-1.5 bg-gray-50"
          >
            <option value="ALL">All Departments</option>
            {departments.map(d => (
              <option key={d.id} value={d.id}>
                {d.code} — {d.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* EVENTS TIMELINE */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredEvents.map((ev) => {
          const deptLabel =
            !ev.departmentId || ev.departmentId === 'ALL'
              ? 'COLLEGE-WIDE'
              : departments.find(d => d.id === ev.departmentId)?.code || 'DEPT';
          return (
            <div key={ev.id} className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${getCategoryColor(ev.category)}`}
                  >
                    {ev.category.replace('_', ' ')}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                    {deptLabel}
                  </span>
                </div>
                {ev.affectsTimetable && (
                  <span className="inline-block mb-1.5 text-[10px] font-semibold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                    Timetable Paused
                  </span>
                )}
                <h3 className="text-base font-bold text-gray-900 leading-snug">{ev.title}</h3>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                  {ev.description || 'Academic milestone.'}
                </p>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 font-mono">
                <span>{ev.startDate}</span>
                <span>to</span>
                <span>{ev.endDate}</span>
              </div>
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900">Add Academic Calendar Event</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddEvent} className="mt-4 space-y-3.5 text-xs">
              {isPrincipal && (
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Scope / Department</label>
                  <select
                    value={formDeptId}
                    onChange={(e) => setFormDeptId(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  >
                    <option value="ALL">College-Wide (All Departments)</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.code} — {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Event Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. CAT-II Assessment Week"
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                >
                  <option value="INTERNAL_EXAM">Internal Examination (CAT)</option>
                  <option value="SEMESTER_EXAM">Semester Examination</option>
                  <option value="PRACTICAL_EXAM">Practical Examination</option>
                  <option value="DEPARTMENT_EVENT">Department Event / Symposium</option>
                  <option value="COLLEGE_HOLIDAY">College Holiday</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">End Date</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Description / Notes</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Schedule approved by College Academic Council."
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="affectsTT"
                  checked={affectsTimetable}
                  onChange={(e) => setAffectsTimetable(e.target.checked)}
                  className="rounded text-indigo-600"
                />
                <label htmlFor="affectsTT" className="font-medium text-gray-700">
                  Suspends normal theory timetable sessions during this event
                </label>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm"
                >
                  Add to Calendar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { 
  CheckSquare, Search, Users, CheckCircle2, UserCheck, 
  AlertCircle, ShieldCheck, ArrowRight, RotateCcw 
} from 'lucide-react';
import { AttendanceStatus, SessionType } from '../../types';

export const MarkAttendancePage: React.FC = () => {
  const { user } = useAuth();
  const today = getCollegeTodayDate();

  const classes = dbService.getClasses();
  const subjects = dbService.getSubjects();

  const [selectedClassId, setSelectedClassId] = useState<string>('cls-3-cse-a');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('sub-ccs375');
  const [selectedPeriod, setSelectedPeriod] = useState<number>(3);
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [sessionType, setSessionType] = useState<SessionType>('REGULAR_THEORY');

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [studentStatuses, setStudentStatuses] = useState<Record<string, AttendanceStatus>>({});
  const [submittedSessionId, setSubmittedSessionId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const students = dbService.getStudents(selectedClassId);
  const activeClass = dbService.getClassById(selectedClassId);
  const activeSubject = subjects.find(s => s.id === selectedSubjectId);

  // Initialize all students as PRESENT by default
  useEffect(() => {
    const initial: Record<string, AttendanceStatus> = {};
    students.forEach(st => {
      initial[st.id] = 'PRESENT';
    });
    setStudentStatuses(initial);
  }, [selectedClassId]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setStudentStatuses(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleMarkAll = (status: AttendanceStatus) => {
    const updated: Record<string, AttendanceStatus> = {};
    students.forEach(st => {
      updated[st.id] = status;
    });
    setStudentStatuses(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    let present = 0;
    let absent = 0;
    let od = 0;
    let leave = 0;

    const records = students.map(st => {
      const stStatus = studentStatuses[st.id] || 'PRESENT';
      if (stStatus === 'PRESENT') present++;
      else if (stStatus === 'ABSENT') absent++;
      else if (stStatus === 'ON_DUTY') od++;
      else if (stStatus === 'APPROVED_LEAVE') leave++;

      return {
        studentId: st.id,
        regNo: st.regNo,
        studentName: st.name,
        status: stStatus
      };
    });

    const res = dbService.submitPeriodAttendance(
      {
        classId: selectedClassId,
        className: activeClass?.name || 'Class',
        subjectId: selectedSubjectId,
        subjectCode: activeSubject?.code || 'SUB',
        subjectName: activeSubject?.name || 'Subject',
        staffId: user.id,
        staffName: user.name,
        date: selectedDate,
        periodNumber: selectedPeriod,
        sessionType,
        totalStudents: students.length,
        presentCount: present,
        absentCount: absent,
        odCount: od,
        leaveCount: leave
      },
      records,
      { id: user.id, name: user.name, role: user.role }
    );

    if (res.success) {
      setSubmittedSessionId(res.session.id);
      setSuccessMsg(`Attendance for Period ${selectedPeriod} (${activeSubject?.code}) submitted successfully! Snapshot locked & CC notified.`);
      setTimeout(() => setSuccessMsg(null), 5000);
    }
  };

  const filteredStudents = students.filter(st => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return st.name.toLowerCase().includes(q) || st.regNo.toLowerCase().includes(q);
  });

  // Calculate live counts
  const presentCount = Object.values(studentStatuses).filter(s => s === 'PRESENT').length;
  const absentCount = Object.values(studentStatuses).filter(s => s === 'ABSENT').length;
  const odCount = Object.values(studentStatuses).filter(s => s === 'ON_DUTY').length;
  const leaveCount = Object.values(studentStatuses).filter(s => s === 'APPROVED_LEAVE').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-indigo-600" />
            <span>Mark Period-Wise Student Attendance</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Subject Faculty Register • Select session details, mark statuses, and submit an immutable period snapshot to the Class Coordinator.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* SESSION SELECTION FORM */}
      <div className="bg-white p-3 sm:p-5 rounded-2xl border border-gray-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 text-xs">
        <div>
          <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1 text-[10px]">Class & Section</label>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="w-full font-semibold border border-gray-300 rounded-lg p-2 bg-gray-50"
          >
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1 text-[10px]">Subject Course</label>
          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="w-full font-semibold border border-gray-300 rounded-lg p-2 bg-gray-50"
          >
            {subjects.map(s => (
              <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1 text-[10px]">Period Slot</label>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(Number(e.target.value))}
            className="w-full font-semibold border border-gray-300 rounded-lg p-2 bg-gray-50"
          >
            {[1, 2, 3, 4, 5, 6].map(p => (
              <option key={p} value={p}>Period {p}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1 text-[10px]">Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full font-semibold border border-gray-300 rounded-lg p-2 bg-gray-50"
          />
        </div>

        <div className="sm:col-span-2 md:col-span-1">
          <label className="block font-bold text-gray-500 uppercase tracking-wider mb-1 text-[10px]">Session Type</label>
          <select
            value={sessionType}
            onChange={(e) => setSessionType(e.target.value as any)}
            className="w-full font-semibold border border-gray-300 rounded-lg p-2 bg-gray-50"
          >
            <option value="REGULAR_THEORY">Regular Theory</option>
            <option value="PRACTICAL_LAB">Practical / Lab</option>
            <option value="INTERNAL_EXAM">Internal Exam (CAT)</option>
            <option value="SPECIAL_CLASS">Special Class</option>
          </select>
        </div>
      </div>

      {/* LIVE COUNTS & BULK ACTIONS */}
      <div className="bg-white p-3 sm:p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="grid grid-cols-4 sm:flex items-center gap-1.5 sm:gap-3 text-xs text-center sm:text-left">
          <div className="px-2 sm:px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 font-bold">
            <span className="text-[10px] sm:text-xs block sm:inline">Total: </span>{students.length}
          </div>
          <div className="px-2 sm:px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
            <span className="text-[10px] sm:text-xs block sm:inline">Present: </span>{presentCount}
          </div>
          <div className="px-2 sm:px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-bold">
            <span className="text-[10px] sm:text-xs block sm:inline">Absent: </span>{absentCount}
          </div>
          <div className="px-2 sm:px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 border border-sky-200 font-bold">
            <span className="text-[10px] sm:text-xs block sm:inline">OD: </span>{odCount}
          </div>
          {leaveCount > 0 && (
            <div className="col-span-4 sm:col-span-1 px-2 sm:px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 font-bold">
              Leave: {leaveCount}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => handleMarkAll('PRESENT')}
            className="flex-1 sm:flex-initial px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg transition text-center"
          >
            Mark All Present
          </button>
          <button
            type="button"
            onClick={() => handleMarkAll('ABSENT')}
            className="flex-1 sm:flex-initial px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs rounded-lg transition text-center"
          >
            Clear / Reset
          </button>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter students by name or register number..."
          className="w-full text-xs border border-gray-300 rounded-xl pl-9 pr-3 py-2 bg-white"
        />
      </div>

      {/* STUDENT ATTENDANCE REGISTER LIST */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-xs text-left">
            <thead className="bg-gray-50 text-gray-600 font-semibold uppercase tracking-wider border-b border-gray-200">
              <tr>
                <th className="py-2.5 px-2 sm:px-3 w-8 sm:w-12 text-center">#</th>
                <th className="py-2.5 px-2 sm:px-3">Student Info</th>
                <th className="py-2.5 px-2 sm:px-3 text-right">Status Selection</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredStudents.map((st, idx) => {
                const currentStatus = studentStatuses[st.id] || 'PRESENT';
                return (
                  <tr key={st.id} className="hover:bg-gray-50/70 transition">
                    <td className="py-2.5 px-2 sm:px-3 text-gray-400 text-center font-sans">{idx + 1}</td>
                    <td className="py-2.5 px-2 sm:px-3">
                      <div className="font-bold text-gray-900 text-xs sm:text-sm truncate max-w-[170px] sm:max-w-none">
                        {st.name}
                      </div>
                      <div className="text-[10px] sm:text-xs text-gray-500 font-mono tracking-tight">
                        {st.regNo}
                      </div>
                    </td>
                    <td className="py-2.5 px-2 sm:px-3 text-right">
                      <div className="inline-flex rounded-lg border border-gray-200 p-0.5 bg-gray-50 gap-0.5">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(st.id, 'PRESENT')}
                          className={`w-7 sm:w-8 py-1 rounded text-xs font-bold transition text-center ${
                            currentStatus === 'PRESENT'
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'text-gray-500 hover:text-emerald-700'
                          }`}
                        >
                          P
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(st.id, 'ABSENT')}
                          className={`w-7 sm:w-8 py-1 rounded text-xs font-bold transition text-center ${
                            currentStatus === 'ABSENT'
                              ? 'bg-rose-600 text-white shadow-xs'
                              : 'text-gray-500 hover:text-rose-700'
                          }`}
                        >
                          A
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(st.id, 'ON_DUTY')}
                          className={`w-7 sm:w-8 py-1 rounded text-xs font-bold transition text-center ${
                            currentStatus === 'ON_DUTY'
                              ? 'bg-sky-600 text-white shadow-xs'
                              : 'text-gray-500 hover:text-sky-700'
                          }`}
                        >
                          OD
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* BOTTOM SUBMISSION ACTION */}
        <div className="p-3 sm:p-4 bg-gray-50/80 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-gray-500 text-center sm:text-left">
            Submission creates an immutable audit snapshot for {activeClass?.name} • Period {selectedPeriod}.
          </div>
          <button
            onClick={handleSubmit}
            className="w-full sm:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 flex-shrink-0" />
            <span>Submit Period Attendance to CC</span>
          </button>
        </div>
      </div>
    </div>
  );
};


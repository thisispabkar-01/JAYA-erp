import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { dbService, getCollegeTodayDate, getDayOfWeekFromDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Search, CheckCircle2, ShieldCheck } from 'lucide-react';
import { AttendanceStatus, SessionType } from '../../types';

export const MarkAttendancePage: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navState = (location.state || {}) as {
    classId?: string;
    subjectId?: string;
    periodNumber?: number;
  };

  const today = getCollegeTodayDate();
  const classes = useMemo(
    () => dbService.getClasses(user?.departmentCode),
    [user?.departmentCode]
  );

  const [selectedClassId, setSelectedClassId] = useState<string>(
    () => navState.classId || classes[0]?.id || 'cls-3-cse-a'
  );
  const activeClass = dbService.getClassById(selectedClassId);
  const subjects = useMemo(
    () => dbService.getSubjects(activeClass?.departmentId || user?.departmentId),
    [activeClass?.departmentId, user?.departmentId]
  );

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    () => navState.subjectId || subjects[0]?.id || 'sub-ccs375'
  );
  const [selectedPeriod, setSelectedPeriod] = useState<number>(navState.periodNumber || 1);
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [sessionType, setSessionType] = useState<SessionType>('REGULAR_THEORY');

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [studentStatuses, setStudentStatuses] = useState<Record<string, AttendanceStatus>>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const students = dbService.getStudents(selectedClassId);
  const activeSubject = subjects.find(s => s.id === selectedSubjectId) || subjects[0];

  // Auto-select scheduled or substituted subject when class/period/date changes
  useEffect(() => {
    if (subjects.length > 0 && !subjects.some(s => s.id === selectedSubjectId)) {
      setSelectedSubjectId(subjects[0].id);
    }
  }, [subjects, selectedSubjectId]);

  useEffect(() => {
    const dow = getDayOfWeekFromDate(selectedDate);
    const ex = dbService
      .getTimetableExceptions(selectedDate, selectedClassId)
      .find(e => e.periodNumber === selectedPeriod);
    if (ex?.replacementSubjectId && subjects.some(s => s.id === ex.replacementSubjectId)) {
      setSelectedSubjectId(ex.replacementSubjectId);
      return;
    }
    const slot = dbService
      .getTimetable(selectedClassId)
      .find(t => t.dayOfWeek === dow && t.periodNumber === selectedPeriod);
    if (slot && subjects.some(s => s.id === slot.subjectId)) {
      setSelectedSubjectId(slot.subjectId);
    }
  }, [selectedClassId, selectedPeriod, selectedDate, subjects]);

  useEffect(() => {
    const existingSession = dbService
      .getAttendanceSessions(selectedDate, selectedClassId)
      .find(s => s.periodNumber === selectedPeriod);
    const existingRecords = existingSession
      ? dbService.getAttendanceRecordsForSession(existingSession.id)
      : [];

    const initial: Record<string, AttendanceStatus> = {};
    students.forEach(st => {
      const rec = existingRecords.find(r => r.studentId === st.id);
      initial[st.id] = rec?.status || 'PRESENT';
    });
    setStudentStatuses(initial);
  }, [selectedClassId, selectedDate, selectedPeriod]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setStudentStatuses(prev => ({
      ...prev,
      [studentId]: status,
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
        status: stStatus,
      };
    });

    const res = dbService.submitPeriodAttendance(
      {
        classId: selectedClassId,
        className: activeClass?.name || 'Class',
        subjectId: activeSubject?.id || selectedSubjectId,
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
        leaveCount: leave,
      },
      records,
      { id: user.id, name: user.name, role: user.role }
    );

    if (res.success) {
      setSuccessMsg(
        `Attendance for Period ${selectedPeriod} (${activeSubject?.code}) submitted. Snapshot locked & CC notified.`
      );
      setTimeout(() => setSuccessMsg(null), 5000);
    }
  };

  const filteredStudents = students.filter(st => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return st.name.toLowerCase().includes(q) || st.regNo.toLowerCase().includes(q);
  });

  const presentCount = Object.values(studentStatuses).filter(s => s === 'PRESENT').length;
  const absentCount = Object.values(studentStatuses).filter(s => s === 'ABSENT').length;
  const odCount = Object.values(studentStatuses).filter(s => s === 'ON_DUTY').length;

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div>
        <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B2A23]">
          {activeClass?.name || 'Class'} · Period {selectedPeriod}
        </h1>
        <p className="text-xs text-[#647068] mt-1">
          {activeSubject?.code} · {activeSubject?.name} · {students.length} students · {selectedDate}
        </p>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-[#DCF0E6] border border-[#BBDCCB] text-[#1A5E48] text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span className="font-medium">{successMsg}</span>
        </div>
      )}

      {/* Session Selection Bar */}
      <div className="erp-card p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 text-xs">
        <div>
          <label className="block font-bold text-[#647068] uppercase tracking-wider mb-1 text-[10px]">
            Class &amp; Section
          </label>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="w-full font-semibold border border-[#DCD4C1] rounded-xl p-2 bg-[#FAF7F0] text-[#1B2A23]"
          >
            {classes.map(c => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.studentCount ?? 0})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-[#647068] uppercase tracking-wider mb-1 text-[10px]">
            Subject
          </label>
          <select
            value={activeSubject?.id || selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="w-full font-semibold border border-[#DCD4C1] rounded-xl p-2 bg-[#FAF7F0] text-[#1B2A23]"
          >
            {subjects.map(s => (
              <option key={s.id} value={s.id}>
                {s.code} · {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-[#647068] uppercase tracking-wider mb-1 text-[10px]">
            Period
          </label>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(Number(e.target.value))}
            className="w-full font-semibold border border-[#DCD4C1] rounded-xl p-2 bg-[#FAF7F0] text-[#1B2A23]"
          >
            {[1, 2, 3, 4, 5, 6].map(p => (
              <option key={p} value={p}>
                Period {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-[#647068] uppercase tracking-wider mb-1 text-[10px]">
            Date
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full font-semibold border border-[#DCD4C1] rounded-xl p-2 bg-[#FAF7F0] text-[#1B2A23]"
          />
        </div>

        <div>
          <label className="block font-bold text-[#647068] uppercase tracking-wider mb-1 text-[10px]">
            Session Type
          </label>
          <select
            value={sessionType}
            onChange={(e) => setSessionType(e.target.value as SessionType)}
            className="w-full font-semibold border border-[#DCD4C1] rounded-xl p-2 bg-[#FAF7F0] text-[#1B2A23]"
          >
            <option value="REGULAR_THEORY">Regular Theory</option>
            <option value="PRACTICAL_LAB">Practical / Lab</option>
            <option value="INTERNAL_EXAM">Internal Exam</option>
            <option value="SPECIAL_CLASS">Special Class</option>
          </select>
        </div>
      </div>

      {/* 4 Pastel Summary Chips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-[#DCF0E6] border border-[#C3E2D2] text-center">
          <p className="font-serif-display text-2xl font-bold text-[#1A5E48]">{presentCount}</p>
          <p className="text-[11px] font-semibold text-[#1A5E48]">Present</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-[#F9E4E2] border border-[#EBC0BC] text-center">
          <p className="font-serif-display text-2xl font-bold text-[#9E2A2B]">{absentCount}</p>
          <p className="text-[11px] font-semibold text-[#9E2A2B]">Absent</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-[#FAF0D4] border border-[#EBDAA8] text-center">
          <p className="font-serif-display text-2xl font-bold text-[#945F00]">{odCount}</p>
          <p className="text-[11px] font-semibold text-[#945F00]">On duty</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-[#EFE9DC] border border-[#DFD6C2] text-center">
          <p className="font-serif-display text-2xl font-bold text-[#1B2A23]">{students.length}</p>
          <p className="text-[11px] font-semibold text-[#536159]">Total</p>
        </div>
      </div>

      {/* Search & Bulk Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-[#7A847D]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search roll no. or name"
            className="w-full text-xs border border-[#DCD4C1] rounded-xl pl-10 pr-3 py-2.5 bg-white text-[#1B2A23]"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleMarkAll('PRESENT')}
            className="px-4 py-2.5 rounded-xl bg-[#1A5E48] hover:bg-[#134A38] text-white font-semibold text-xs transition"
          >
            Mark all Present
          </button>
          <button
            type="button"
            onClick={() => handleMarkAll('ABSENT')}
            className="px-4 py-2.5 rounded-xl bg-white border border-[#DCD4C1] hover:bg-[#EFE9DC] text-[#1B2A23] font-semibold text-xs transition"
          >
            Reset to Absent
          </button>
        </div>
      </div>

      {/* Student Roll Call Cards */}
      <div className="space-y-2.5">
        {filteredStudents.map((st, idx) => {
          const currentStatus = studentStatuses[st.id] || 'PRESENT';
          return (
            <div
              key={st.id}
              className="erp-card px-4 py-3 flex items-center justify-between gap-3 hover:border-[#C9BFA8] transition"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-mono text-[#647068]">
                  #{idx + 1} · {st.regNo}
                </p>
                <p className="text-sm font-bold text-[#1B2A23] truncate">{st.name}</p>
              </div>

              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => handleStatusChange(st.id, 'PRESENT')}
                  className={`w-10 h-10 rounded-xl text-xs font-bold border transition ${
                    currentStatus === 'PRESENT'
                      ? 'bg-[#1A5E48] text-white border-[#1A5E48]'
                      : 'bg-white text-[#536159] border-[#DCD4C1] hover:bg-[#DCF0E6]'
                  }`}
                >
                  P
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusChange(st.id, 'ABSENT')}
                  className={`w-10 h-10 rounded-xl text-xs font-bold border transition ${
                    currentStatus === 'ABSENT'
                      ? 'bg-[#9E2A2B] text-white border-[#9E2A2B]'
                      : 'bg-white text-[#536159] border-[#DCD4C1] hover:bg-[#F9E4E2]'
                  }`}
                >
                  A
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusChange(st.id, 'ON_DUTY')}
                  className={`w-10 h-10 rounded-xl text-xs font-bold border transition ${
                    currentStatus === 'ON_DUTY'
                      ? 'bg-[#945F00] text-white border-[#945F00]'
                      : 'bg-white text-[#536159] border-[#DCD4C1] hover:bg-[#FAF0D4]'
                  }`}
                >
                  OD
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Submit Bar */}
      <div className="erp-card p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-xs text-[#647068]">
          Attendance record for <strong>{activeClass?.name}</strong> · Period {selectedPeriod}
        </p>
        <button
          onClick={handleSubmit}
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#1A5E48] hover:bg-[#134A38] text-white font-semibold text-xs transition inline-flex items-center justify-center gap-2"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Submit period attendance</span>
        </button>
      </div>
    </div>
  );
};

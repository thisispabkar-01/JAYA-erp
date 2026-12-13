import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { dbService, getCollegeTodayDate, getDayOfWeekFromDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Search, CheckCircle2, ShieldCheck, SlidersHorizontal } from 'lucide-react';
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
  const staffId = user?.id || '';
  const myTimetable = useMemo(() => dbService.getStaffTimetable(staffId), [staffId]);

  const classes = useMemo(
    () => dbService.getClasses(user?.departmentCode),
    [user?.departmentCode]
  );

  // Default to the staff's first scheduled class (instead of an unrelated class)
  const [selectedClassId, setSelectedClassId] = useState<string>(() => {
    if (navState.classId) return navState.classId;
    if (myTimetable.length > 0) return myTimetable[0].classId;
    return classes[0]?.id || 'cls-3-cse-a';
  });

  const activeClass = dbService.getClassById(selectedClassId);
  const subjects = useMemo(
    () => dbService.getSubjects(activeClass?.departmentId || user?.departmentId),
    [activeClass?.departmentId, user?.departmentId]
  );

  const [selectedPeriod, setSelectedPeriod] = useState<number>(() => {
    if (navState.periodNumber) return navState.periodNumber;
    const firstForClass = myTimetable.find(t => t.classId === selectedClassId);
    return firstForClass?.periodNumber || 1;
  });

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(() => {
    if (navState.subjectId) return navState.subjectId;
    const firstForClass = myTimetable.find(t => t.classId === selectedClassId);
    return firstForClass?.subjectId || subjects[0]?.id || 'sub-ccs375';
  });

  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [sessionType, setSessionType] = useState<SessionType>('REGULAR_THEORY');
  const [showSessionPicker, setShowSessionPicker] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [studentStatuses, setStudentStatuses] = useState<Record<string, AttendanceStatus>>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const students = dbService.getStudents(selectedClassId);
  const activeSubject = subjects.find(s => s.id === selectedSubjectId) || subjects[0];

  useEffect(() => {
    if (subjects.length > 0 && !subjects.some(s => s.id === selectedSubjectId)) {
      setSelectedSubjectId(subjects[0].id);
    }
  }, [subjects, selectedSubjectId]);

  useEffect(() => {
    if (navState.subjectId) return;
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
      return;
    }
    const staffClassSlot = myTimetable.find(t => t.classId === selectedClassId);
    if (staffClassSlot && subjects.some(s => s.id === staffClassSlot.subjectId)) {
      setSelectedSubjectId(staffClassSlot.subjectId);
    }
  }, [selectedClassId, selectedPeriod, selectedDate, subjects, myTimetable, navState.subjectId]);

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
        `Attendance for ${activeClass?.name} · Period ${selectedPeriod} (${activeSubject?.code}) submitted.`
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
    <div className="space-y-4 max-w-5xl mx-auto pb-20">
      {/* Compact Session Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B2A23]">
            {activeClass?.name || 'Class'} · Period {selectedPeriod}
          </h1>
          <p className="text-xs text-[#647068] mt-0.5">
            {activeSubject?.code} · {activeSubject?.name} · {students.length} students · {selectedDate}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSessionPicker(s => !s)}
          className="px-3.5 py-2 rounded-xl bg-white border border-[#DCD4C1] hover:bg-[#EFE9DC] text-xs font-semibold text-[#1B2A23] transition inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#1A5E48]" />
          <span>{showSessionPicker ? 'Done' : 'Change class / period'}</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-[#DCF0E6] border border-[#BBDCCB] text-[#1A5E48] text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span className="font-medium">{successMsg}</span>
        </div>
      )}

      {/* Collapsible Session Picker (reduces visual clutter during roll call) */}
      {showSessionPicker && (
        <div className="erp-card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block font-bold text-[#647068] uppercase tracking-wider mb-1 text-[10px]">
              Class &amp; Section
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full font-semibold border border-[#DCD4C1] rounded-xl p-2.5 bg-[#FAF7F0] text-[#1B2A23]"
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
              className="w-full font-semibold border border-[#DCD4C1] rounded-xl p-2.5 bg-[#FAF7F0] text-[#1B2A23]"
            >
              {subjects.map(s => (
                <option key={s.id} value={s.id}>
                  {s.code} · {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-[#647068] uppercase tracking-wider mb-1 text-[10px]">
                Period
              </label>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(Number(e.target.value))}
                className="w-full font-semibold border border-[#DCD4C1] rounded-xl p-2.5 bg-[#FAF7F0] text-[#1B2A23]"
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
                Session Type
              </label>
              <select
                value={sessionType}
                onChange={(e) => setSessionType(e.target.value as SessionType)}
                className="w-full font-semibold border border-[#DCD4C1] rounded-xl p-2.5 bg-[#FAF7F0] text-[#1B2A23]"
              >
                <option value="REGULAR_THEORY">Theory</option>
                <option value="PRACTICAL_LAB">Lab</option>
                <option value="INTERNAL_EXAM">Exam</option>
                <option value="SPECIAL_CLASS">Special</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#647068] uppercase tracking-wider mb-1 text-[10px]">
              Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full font-semibold border border-[#DCD4C1] rounded-xl p-2.5 bg-[#FAF7F0] text-[#1B2A23]"
            />
          </div>
        </div>
      )}

      {/* Search & Quick Bulk Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-[#7A847D]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search roll no. or name..."
            className="w-full text-xs border border-[#DCD4C1] rounded-xl pl-10 pr-3 py-2.5 bg-white text-[#1B2A23]"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleMarkAll('PRESENT')}
            className="px-3.5 py-2 rounded-xl bg-[#DCF0E6] border border-[#BBDCCB] hover:bg-[#CBE6D8] text-[#1A5E48] font-semibold text-xs transition"
          >
            All Present
          </button>
          <button
            type="button"
            onClick={() => handleMarkAll('ABSENT')}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#DCD4C1] hover:bg-[#EFE9DC] text-[#536159] font-semibold text-xs transition"
          >
            All Absent
          </button>
        </div>
      </div>

      {/* Compact Student Table (fits 10+ students per screen) */}
      <div className="erp-card overflow-hidden">
        <div className="divide-y divide-[#EFE9DC]">
          {filteredStudents.map((st, idx) => {
            const currentStatus = studentStatuses[st.id] || 'PRESENT';
            return (
              <div
                key={st.id}
                className="px-3.5 sm:px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-[#FAF7F0] transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-[11px] font-mono text-[#7A847D] w-6 flex-shrink-0">
                    {idx + 1}.
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-[#1B2A23] truncate">
                      {st.name}
                    </p>
                    <p className="text-[11px] font-mono text-[#647068]">{st.regNo}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStatusChange(st.id, 'PRESENT')}
                    className={`w-9 h-8 rounded-lg text-xs font-bold border transition ${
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
                    className={`w-9 h-8 rounded-lg text-xs font-bold border transition ${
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
                    className={`w-9 h-8 rounded-lg text-xs font-bold border transition ${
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
      </div>

      {/* Sticky Bottom Submit Bar (Fitts's Law: always reachable without scrolling to bottom) */}
      <div className="sticky bottom-2 z-20 erp-card p-3.5 shadow-lg border-[#CFC5AF] bg-white/95 backdrop-blur-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="px-2.5 py-1 rounded-full bg-[#DCF0E6] text-[#1A5E48]">
            {presentCount} Present
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#F9E4E2] text-[#9E2A2B]">
            {absentCount} Absent
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#FAF0D4] text-[#945F00]">
            {odCount} OD
          </span>
          <span className="text-[#647068] text-[11px] ml-1">· {students.length} total</span>
        </div>

        <button
          onClick={handleSubmit}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#1A5E48] hover:bg-[#134A38] text-white font-semibold text-xs transition inline-flex items-center justify-center gap-2"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Submit attendance</span>
        </button>
      </div>
    </div>
  );
};

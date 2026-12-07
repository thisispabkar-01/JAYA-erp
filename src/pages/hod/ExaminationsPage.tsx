import React, { useEffect, useMemo, useState } from 'react';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { GraduationCap, Calendar, Plus, Clock, MapPin, User, CheckCircle2, X } from 'lucide-react';
import { ExaminationSchedule } from '../../types';

export const ExaminationsPage: React.FC = () => {
  const { user } = useAuth();
  const isPrincipal = user?.role === 'PRINCIPAL';
  const [refreshTick, setRefreshTick] = useState(0);

  const departments = useMemo(() => dbService.getDepartments(), []);
  const [selectedDept, setSelectedDept] = useState<string>(
    isPrincipal ? 'ALL' : user?.departmentCode || 'CSE'
  );
  const deptScope = isPrincipal ? selectedDept : user?.departmentCode || 'CSE';
  const deptIdScope = useMemo(
    () => (deptScope === 'ALL' ? 'ALL' : departments.find(d => d.code === deptScope)?.id || 'ALL'),
    [deptScope, departments]
  );

  const exams = useMemo(
    () => dbService.getExaminations(undefined, deptIdScope),
    [deptIdScope, refreshTick]
  );
  const classes = useMemo(
    () => (deptScope === 'ALL' ? dbService.getClasses() : dbService.getClasses(deptScope)),
    [deptScope]
  );
  const subjects = useMemo(() => dbService.getSubjects(deptIdScope), [deptIdScope]);
  const staff = useMemo(() => dbService.getStaff(deptScope), [deptScope]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [examType, setExamType] = useState<ExaminationSchedule['examType']>('INTERNAL_ASSESSMENT');
  const [classId, setClassId] = useState(classes[0]?.id || '');
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
  const [date, setDate] = useState('2026-11-16');
  const [startTime, setStartTime] = useState('09:30');
  const [endTime, setEndTime] = useState('11:00');
  const [venue, setVenue] = useState('Exam Hall 1');
  const [invigilatorStaffId, setInvigilatorStaffId] = useState('');

  useEffect(() => {
    if (classes.length > 0 && !classes.some(c => c.id === classId)) {
      setClassId(classes[0].id);
    }
  }, [classes, classId]);

  const selectedClassObj = dbService.getClassById(classId);
  const modalSubjects = dbService.getSubjects(selectedClassObj?.departmentId || deptIdScope);
  const modalStaff = dbService.getStaff(selectedClassObj?.departmentCode || deptScope);

  useEffect(() => {
    if (modalSubjects.length > 0 && !modalSubjects.some(s => s.id === subjectId)) {
      setSubjectId(modalSubjects[0].id);
    }
  }, [modalSubjects, subjectId]);

  useEffect(() => {
    if (modalStaff.length > 0 && !modalStaff.some(s => s.id === invigilatorStaffId)) {
      setInvigilatorStaffId(modalStaff.find(s => !s.isHOD)?.id || modalStaff[0].id);
    }
  }, [modalStaff, invigilatorStaffId]);

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const targetClass = dbService.getClassById(classId);
    const targetSubject = modalSubjects.find(s => s.id === subjectId);
    const targetStaff = dbService.getStaffById(invigilatorStaffId);

    const newExam = dbService.addExamination(
      {
        title,
        examType,
        departmentId: targetClass?.departmentId || user.departmentId || 'dept-cse',
        classId,
        className: targetClass?.name || 'Class',
        subjectId,
        subjectCode: targetSubject?.code || 'SUB',
        subjectName: targetSubject?.name || 'Subject',
        date,
        startTime,
        endTime,
        venue,
        invigilatorStaffId,
        invigilatorStaffName: targetStaff?.name || 'Invigilator',
      },
      { id: user.id, name: user.name, role: user.role }
    );

    dbService.notify(
      invigilatorStaffId,
      'Invigilation Duty Assigned',
      `You are appointed as invigilator for ${title} (${targetClass?.name}) on ${date} at ${venue}.`,
      'EXAM',
      newExam.id
    );

    setSuccessMsg(`Examination "${title}" scheduled and invigilator assigned.`);
    setShowAddModal(false);
    setTitle('');
    setRefreshTick(t => t + 1);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-indigo-600" />
            <span>Examination &amp; Assessment Management</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Schedule CAT, model, semester, and practical examinations with invigilation duties.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPrincipal && (
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="text-xs font-semibold border border-gray-300 rounded-xl px-3 py-2 bg-white"
            >
              <option value="ALL">All Departments</option>
              {departments.map(d => (
                <option key={d.id} value={d.code}>
                  {d.code}
                </option>
              ))}
            </select>
          )}
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Examination</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {exams.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-xs text-gray-500">
          No examination sessions scheduled for this department yet. Click &ldquo;Schedule Examination&rdquo; to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exams.map((ex) => (
            <div key={ex.id} className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-100">
                    {ex.examType.replace('_', ' ')}
                  </span>
                  <h3 className="text-base font-bold text-gray-900 mt-1">{ex.title}</h3>
                  <p className="text-xs text-gray-500 font-medium">
                    {ex.subjectCode} - {ex.subjectName}
                  </p>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-gray-100 text-gray-800 rounded-lg">
                  {ex.className}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 pt-2 border-t border-gray-100">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gray-400" />
                  <span className="font-medium font-mono">{ex.date}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                  <span>
                    {ex.startTime} - {ex.endTime}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gray-400" />
                  <span>{ex.venue}</span>
                </div>
                <div className="flex items-center gap-1.5 truncate">
                  <User className="w-3.5 h-3.5 text-gray-400" />
                  <span className="truncate">Invigilator: {ex.invigilatorStaffName}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900">Schedule Examination Session</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateExam} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Examination Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. CAT-2: Database Management Systems"
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Exam Type</label>
                  <select
                    value={examType}
                    onChange={(e) => setExamType(e.target.value as any)}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  >
                    <option value="INTERNAL_ASSESSMENT">Internal Assessment (CAT)</option>
                    <option value="MODEL_EXAM">Model Examination</option>
                    <option value="SEMESTER_EXAM">Semester Examination</option>
                    <option value="PRACTICAL_EXAM">Practical Examination</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Target Class</label>
                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  >
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Subject</label>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                >
                  {modalSubjects.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.code} - {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">End Time</label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Venue / Exam Hall</label>
                  <input
                    type="text"
                    required
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g. Exam Hall 2 / LH-301"
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Assigned Invigilator</label>
                  <select
                    value={invigilatorStaffId}
                    onChange={(e) => setInvigilatorStaffId(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  >
                    {modalStaff.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.staffId})
                      </option>
                    ))}
                  </select>
                </div>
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
                  Publish Examination
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

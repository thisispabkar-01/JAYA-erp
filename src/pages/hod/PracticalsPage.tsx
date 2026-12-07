import React, { useEffect, useMemo, useState } from 'react';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Layers, Calendar, Clock, User, CheckCircle2, Plus, X } from 'lucide-react';

export const PracticalsPage: React.FC = () => {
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

  const practicals = useMemo(
    () => dbService.getPracticals(undefined, deptIdScope),
    [deptIdScope, refreshTick]
  );
  const classes = useMemo(
    () => (deptScope === 'ALL' ? dbService.getClasses() : dbService.getClasses(deptScope)),
    [deptScope]
  );

  const [showAddModal, setShowAddModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [labName, setLabName] = useState('Departmental Practical Laboratory');
  const [classId, setClassId] = useState(classes[0]?.id || '');
  const [subjectId, setSubjectId] = useState('');
  const [batch, setBatch] = useState('Batch 1 (Roll 1-30)');
  const [date, setDate] = useState('2026-11-10');
  const [startTime, setStartTime] = useState('13:00');
  const [endTime, setEndTime] = useState('14:40');
  const [facultyStaffId, setFacultyStaffId] = useState('');
  const [labAssistantStaffName, setLabAssistantStaffName] = useState('Mr. R. Rajesh');

  useEffect(() => {
    if (classes.length > 0 && !classes.some(c => c.id === classId)) {
      setClassId(classes[0].id);
    }
  }, [classes, classId]);

  const selectedClassObj = dbService.getClassById(classId);
  const modalSubjects = useMemo(() => {
    const allSubs = dbService.getSubjects(selectedClassObj?.departmentId || deptIdScope);
    const labSubs = allSubs.filter(s => s.type === 'PRACTICAL');
    return labSubs.length > 0 ? labSubs : allSubs;
  }, [selectedClassObj?.departmentId, deptIdScope]);

  const modalStaff = useMemo(
    () => dbService.getStaff(selectedClassObj?.departmentCode || deptScope),
    [selectedClassObj?.departmentCode, deptScope]
  );

  useEffect(() => {
    if (modalSubjects.length > 0 && !modalSubjects.some(s => s.id === subjectId)) {
      setSubjectId(modalSubjects[0].id);
    }
  }, [modalSubjects, subjectId]);

  useEffect(() => {
    if (modalStaff.length > 0 && !modalStaff.some(s => s.id === facultyStaffId)) {
      setFacultyStaffId(modalStaff.find(s => !s.isHOD)?.id || modalStaff[0].id);
    }
  }, [modalStaff, facultyStaffId]);

  const handleCreatePractical = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const targetClass = dbService.getClassById(classId);
    const targetSubject = dbService.getSubjects().find(s => s.id === subjectId);
    const targetStaff = dbService.getStaffById(facultyStaffId);

    dbService.addPractical(
      {
        labName,
        subjectId,
        subjectCode: targetSubject?.code || 'LAB',
        subjectName: targetSubject?.name || 'Lab Session',
        classId,
        className: targetClass?.name || 'Class',
        batch,
        date,
        startTime,
        endTime,
        facultyStaffId,
        facultyStaffName: targetStaff?.name || 'Faculty',
        labAssistantStaffName,
        totalStudents: 30,
      },
      { id: user.id, name: user.name, role: user.role }
    );

    setSuccessMsg(`Practical laboratory session scheduled for ${batch} on ${date}.`);
    setShowAddModal(false);
    setRefreshTick(t => t + 1);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            <span>Practical &amp; Laboratory Management</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Configure laboratory batches, assign lab instructors and technical assistants.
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
            <span>New Practical Session</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {practicals.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-xs text-gray-500">
          No practical sessions scheduled for this department yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {practicals.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-sky-50 text-sky-700 border border-sky-100">
                    {p.batch}
                  </span>
                  <h3 className="text-base font-bold text-gray-900 mt-1">{p.labName}</h3>
                  <p className="text-xs text-gray-500 font-medium">
                    {p.subjectCode} - {p.subjectName}
                  </p>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 bg-gray-100 text-gray-800 rounded-lg">
                  {p.className}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 pt-2 border-t border-gray-100">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gray-400" />
                  <span className="font-medium font-mono">{p.date}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                  <span>
                    {p.startTime} - {p.endTime}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 truncate">
                  <User className="w-3.5 h-3.5 text-gray-400" />
                  <span className="truncate">Faculty: {p.facultyStaffName}</span>
                </div>
                <div className="flex items-center gap-1.5 truncate">
                  <User className="w-3.5 h-3.5 text-gray-400" />
                  <span className="truncate">Assistant: {p.labAssistantStaffName || 'Lab Staff'}</span>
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
              <h3 className="text-sm font-bold text-gray-900">Schedule Practical Laboratory Session</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePractical} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Laboratory Facility Name</label>
                <input
                  type="text"
                  required
                  value={labName}
                  onChange={(e) => setLabName(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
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

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Laboratory Batch</label>
                  <input
                    type="text"
                    required
                    value={batch}
                    onChange={(e) => setBatch(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  />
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
                  <label className="block font-semibold text-gray-700 mb-1">Faculty In-charge</label>
                  <select
                    value={facultyStaffId}
                    onChange={(e) => setFacultyStaffId(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  >
                    {modalStaff.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.staffId})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Lab Technical Assistant</label>
                  <input
                    type="text"
                    required
                    value={labAssistantStaffName}
                    onChange={(e) => setLabAssistantStaffName(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  />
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
                  Schedule Lab Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

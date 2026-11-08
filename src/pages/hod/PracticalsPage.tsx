import React, { useState } from 'react';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Layers, Calendar, Clock, MapPin, User, CheckCircle2, Plus, X } from 'lucide-react';
import { PracticalSession } from '../../types';

export const PracticalsPage: React.FC = () => {
  const { user } = useAuth();
  const practicals = dbService.getPracticals();
  const classes = dbService.getClasses();
  const subjects = dbService.getSubjects().filter(s => s.type === 'PRACTICAL');
  const staff = dbService.getStaff();

  const [showAddModal, setShowAddModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form
  const [labName, setLabName] = useState('Artificial Intelligence & Ethics Lab');
  const [classId, setClassId] = useState(classes[0]?.id || '');
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || 'sub-ccs345');
  const [batch, setBatch] = useState('Batch 1 (Roll 1-30)');
  const [date, setDate] = useState('2026-11-10');
  const [startTime, setStartTime] = useState('13:00');
  const [endTime, setEndTime] = useState('14:40');
  const [facultyStaffId, setFacultyStaffId] = useState(staff[4]?.id || '');
  const [labAssistantStaffName, setLabAssistantStaffName] = useState('Mr. R. Rajesh');

  const handleCreatePractical = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const targetClass = dbService.getClassById(classId);
    const targetSubject = dbService.getSubjects().find(s => s.id === subjectId);
    const targetStaff = dbService.getStaffById(facultyStaffId);

    const newPrac = dbService.addPractical(
      {
        labName,
        subjectId,
        subjectCode: targetSubject?.code || 'CCS345',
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
        totalStudents: 30
      },
      { id: user.id, name: user.name, role: user.role }
    );

    setSuccessMsg(`Practical laboratory session scheduled for ${batch} on ${date}.`);
    setShowAddModal(false);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            <span>Practical & Laboratory Management</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Configure laboratory batches, assign lab instructors and technical assistants, and maintain separate practical records.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>New Practical Session</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* PRACTICALS LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {practicals.map((p) => (
          <div key={p.id} className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-5 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-sky-50 text-sky-700 border border-sky-100">
                  {p.batch}
                </span>
                <h3 className="text-base font-bold text-gray-900 mt-1">{p.labName}</h3>
                <p className="text-xs text-gray-500 font-medium">{p.subjectCode} - {p.subjectName}</p>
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
                <span>{p.startTime} - {p.endTime}</span>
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

      {/* CREATE PRACTICAL MODAL */}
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
                  placeholder="e.g. AI & Ethics Lab / Networks Lab"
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
                      <option key={c.id} value={c.id}>{c.name}</option>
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
                    placeholder="e.g. Batch 1 (Roll 1-30)"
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
                  {subjects.length > 0 ? (
                    subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
                    ))
                  ) : (
                    <option value="sub-ccs345">CCS345 - Ethics and AI Laboratory</option>
                  )}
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
                    {staff.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.staffId})</option>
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
                    placeholder="e.g. Mr. R. Rajesh"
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


import React, { useMemo, useState } from 'react';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, Plus, CheckCircle2, X } from 'lucide-react';
import { Subject } from '../../types';

export const SubjectsPage: React.FC = () => {
  const { user } = useAuth();
  const isPrincipal = user?.role === 'PRINCIPAL';
  const [refreshTick, setRefreshTick] = useState(0);

  const departments = useMemo(() => dbService.getDepartments(), [refreshTick]);
  const [selectedDeptId, setSelectedDeptId] = useState<string>(
    isPrincipal ? 'ALL' : user?.departmentId || 'dept-cse'
  );

  const deptIdScope = isPrincipal ? selectedDeptId : user?.departmentId || 'dept-cse';
  const subjects = useMemo(() => dbService.getSubjects(deptIdScope), [deptIdScope, refreshTick]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [formDeptId, setFormDeptId] = useState<string>(user?.departmentId || 'dept-cse');
  const [semester, setSemester] = useState(5);
  const [type, setType] = useState<Subject['type']>('THEORY');
  const [credits, setCredits] = useState(3);

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const targetDeptId = isPrincipal ? formDeptId : user.departmentId || 'dept-cse';
    dbService.addSubject(
      {
        code: code.toUpperCase(),
        name,
        departmentId: targetDeptId,
        semester,
        type,
        credits,
      },
      { id: user.id, name: user.name, role: user.role }
    );

    setSuccessMsg(`Subject ${code.toUpperCase()} - ${name} added.`);
    setShowAddModal(false);
    setCode('');
    setName('');
    setRefreshTick(t => t + 1);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            <span>Curriculum &amp; Subject Catalog</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {isPrincipal
              ? `Theory & practical courses across ${selectedDeptId === 'ALL' ? 'all departments' : departments.find(d => d.id === selectedDeptId)?.code}.`
              : `Theory courses, practical laboratory curricula, and credit allocations for ${user?.departmentCode}.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPrincipal && (
            <select
              value={selectedDeptId}
              onChange={(e) => setSelectedDeptId(e.target.value)}
              className="text-xs font-semibold border border-gray-300 rounded-xl px-3 py-2 bg-white"
            >
              <option value="ALL">All Departments ({departments.length})</option>
              {departments.map(d => (
                <option key={d.id} value={d.id}>
                  {d.code} — {d.name}
                </option>
              ))}
            </select>
          )}
          <button
            onClick={() => {
              setFormDeptId(
                isPrincipal
                  ? selectedDeptId !== 'ALL'
                    ? selectedDeptId
                    : departments[0]?.id || 'dept-cse'
                  : user?.departmentId || 'dept-cse'
              );
              setShowAddModal(true);
            }}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Course</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects.map((s) => {
          const deptCode = departments.find(d => d.id === s.departmentId)?.code;
          return (
            <div key={s.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                      {s.code}
                    </span>
                    {deptCode && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                        {deptCode}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 mt-2">{s.name}</h3>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    s.type === 'PRACTICAL'
                      ? 'bg-sky-50 text-sky-700 border border-sky-100'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {s.type}
                </span>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs text-gray-500 border-t border-gray-100">
                <span>Semester {s.semester}</span>
                <span className="font-bold text-gray-800">{s.credits} Credits</span>
              </div>
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-white rounded-2xl max-w-full sm:max-w-md w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900">Add Course</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubject} className="mt-4 space-y-3.5 text-xs">
              {isPrincipal && (
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Department</label>
                  <select
                    value={formDeptId}
                    onChange={(e) => setFormDeptId(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.code} — {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Subject Code</label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="e.g. CS3551"
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Course Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  >
                    <option value="THEORY">Theory</option>
                    <option value="PRACTICAL">Practical / Lab</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Course Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Distributed Computing"
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Semester</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    required
                    value={semester}
                    onChange={(e) => setSemester(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Credits</label>
                  <input
                    type="number"
                    min={1}
                    max={6}
                    required
                    value={credits}
                    onChange={(e) => setCredits(Number(e.target.value))}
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
                  Add Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

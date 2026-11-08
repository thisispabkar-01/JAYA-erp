import React, { useState } from 'react';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { School, Plus, CheckCircle2, UserCheck, X } from 'lucide-react';
import { ClassModel } from '../../types';

export const ClassesPage: React.FC = () => {
  const { user } = useAuth();
  const classes = dbService.getClasses();
  const staff = dbService.getStaff();
  const students = dbService.getStudents();

  const [showAddModal, setShowAddModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form
  const [name, setName] = useState('');
  const [year, setYear] = useState(3);
  const [section, setSection] = useState('A');
  const [semester, setSemester] = useState(5);
  const [permanentCcStaffId, setPermanentCcStaffId] = useState(staff[1]?.id || '');

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const permanentCc = dbService.getStaffById(permanentCcStaffId);

    dbService.addClass(
      {
        name,
        departmentId: 'dept-cse',
        departmentCode: 'CSE',
        year,
        section,
        semester,
        academicYearId: 'ay-2026-2027',
        academicYearName: '2026-2027',
        permanentCcStaffId,
        permanentCcStaffName: permanentCc?.name || 'Class Coordinator',
        studentCount: 0,
        isActive: true
      },
      { id: user.id, name: user.name, role: user.role }
    );

    setSuccessMsg(`Class "${name}" configured with Permanent CC ${permanentCc?.name}.`);
    setShowAddModal(false);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <School className="w-5 h-5 text-indigo-600" />
            <span>Classes, Sections & Permanent Class Coordinators</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Configure classes, sections, semesters, and assign permanent Class Coordinator authority.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Class</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {classes.map((c) => {
          const count = students.filter(s => s.classId === c.id).length;
          return (
            <div key={c.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-gray-900">{c.name}</h3>
                  <p className="text-xs text-gray-500">Year {c.year} • Semester {c.semester}</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                  Sec {c.section}
                </span>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1 text-xs">
                <span className="text-[10px] uppercase font-bold text-gray-400">Permanent CC</span>
                <p className="font-bold text-gray-800">{c.permanentCcStaffName}</p>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs text-gray-500 border-t border-gray-100">
                <span>Enrolled: <strong>{count} Students</strong></span>
                <span className="text-emerald-600 font-semibold">Active</span>
              </div>
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-white rounded-2xl max-w-full sm:max-w-md w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900">Configure Class & Section</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddClass} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Class Display Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. III CSE C"
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Year</label>
                  <select
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  >
                    <option value={1}>1st Year</option>
                    <option value={2}>2nd Year</option>
                    <option value={3}>3rd Year</option>
                    <option value={4}>4th Year</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Section</label>
                  <input
                    type="text"
                    required
                    value={section}
                    onChange={(e) => setSection(e.target.value.toUpperCase())}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  />
                </div>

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
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Permanent Class Coordinator</label>
                <select
                  value={permanentCcStaffId}
                  onChange={(e) => setPermanentCcStaffId(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                >
                  {staff.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.staffId})</option>
                  ))}
                </select>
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
                  Create Class
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};


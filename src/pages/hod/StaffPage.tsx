import React, { useMemo, useState } from 'react';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Users, Plus, CheckCircle2, Mail, Phone, School, X, Search, ShieldCheck } from 'lucide-react';

export const StaffPage: React.FC = () => {
  const { user } = useAuth();
  const isPrincipal = user?.role === 'PRINCIPAL';
  const [refreshTick, setRefreshTick] = useState(0);

  const departments = useMemo(() => dbService.getDepartments(), [refreshTick]);
  const [selectedDept, setSelectedDept] = useState<string>(
    isPrincipal ? 'ALL' : user?.departmentCode || 'CSE'
  );
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'HOD' | 'FACULTY'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const deptScope = isPrincipal ? selectedDept : user?.departmentCode || 'CSE';
  const staff = useMemo(() => dbService.getStaff(deptScope), [deptScope, refreshTick]);
  const classes = useMemo(() => dbService.getClasses(deptScope === 'ALL' ? undefined : deptScope), [deptScope, refreshTick]);

  const filteredStaff = useMemo(() => {
    return staff.filter(s => {
      if (roleFilter === 'HOD' && !s.isHOD) return false;
      if (roleFilter === 'FACULTY' && s.isHOD) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.staffId.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.departmentCode.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [staff, roleFilter, searchQuery]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form
  const [name, setName] = useState('');
  const [staffId, setStaffId] = useState('');
  const [email, setEmail] = useState('');
  const [formDeptCode, setFormDeptCode] = useState<string>(
    isPrincipal ? (selectedDept !== 'ALL' ? selectedDept : 'CSE') : user?.departmentCode || 'CSE'
  );
  const [designation, setDesignation] = useState('Assistant Professor');
  const [isHodRole, setIsHodRole] = useState(false);
  const [phone, setPhone] = useState('9840112233');

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const targetDeptCode = isPrincipal ? formDeptCode : user.departmentCode || 'CSE';
    const targetDept = departments.find(d => d.code === targetDeptCode);

    dbService.addStaff(
      {
        name,
        staffId: staffId.trim().toUpperCase(),
        email: email.trim(),
        departmentId: targetDept?.id || user.departmentId || 'dept-cse',
        departmentCode: targetDeptCode,
        designation: isHodRole ? 'Professor & Head of Department' : designation,
        phone,
        isHOD: isPrincipal ? isHodRole : false,
      },
      { id: user.id, name: user.name, role: user.role }
    );

    setSuccessMsg(`Faculty member ${name} (${staffId.toUpperCase()}) added to ${targetDeptCode}.`);
    setShowAddModal(false);
    setName('');
    setStaffId('');
    setEmail('');
    setIsHodRole(false);
    setRefreshTick(t => t + 1);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <span>
              {isPrincipal
                ? 'College Faculty & HOD Directory (All Departments)'
                : `${user?.departmentCode || 'Department'} Faculty Directory`}
            </span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {isPrincipal
              ? `Viewing ${filteredStaff.length} faculty & HOD profiles across ${selectedDept === 'ALL' ? `${departments.length} departments` : selectedDept}.`
              : `Strictly scoped to ${user?.departmentCode || 'your'} department (${filteredStaff.length} members).`}
          </p>
        </div>

        <button
          onClick={() => {
            setFormDeptCode(isPrincipal ? (selectedDept !== 'ALL' ? selectedDept : 'CSE') : user?.departmentCode || 'CSE');
            setShowAddModal(true);
          }}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Add Faculty Member</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Search & Department/Role Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search faculty name, staff ID, or email..."
            className="w-full text-xs border border-gray-300 rounded-xl pl-9 pr-3 py-2 bg-white"
          />
        </div>

        {isPrincipal && (
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="text-xs font-semibold border border-gray-300 rounded-xl px-3 py-2 bg-white"
          >
            <option value="ALL">All Departments ({departments.length})</option>
            {departments.map(d => (
              <option key={d.id} value={d.code}>
                {d.code} — {d.name}
              </option>
            ))}
          </select>
        )}

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as any)}
          className="text-xs font-semibold border border-gray-300 rounded-xl px-3 py-2 bg-white"
        >
          <option value="ALL">All Roles ({staff.length})</option>
          <option value="HOD">HOD Profiles Only</option>
          <option value="FACULTY">Teaching Faculty Only</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStaff.map((s) => {
          const ccClasses = classes.filter(c => c.permanentCcStaffId === s.id);
          return (
            <div key={s.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700">
                      {s.departmentCode}
                    </span>
                    {s.isHOD && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 inline-flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> HOD
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 mt-1.5">{s.name}</h3>
                  <p className="text-xs text-indigo-600 font-medium">{s.designation}</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-gray-100 text-gray-700 flex-shrink-0">
                  {s.staffId}
                </span>
              </div>

              {ccClasses.length > 0 && (
                <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs flex items-center gap-1.5 text-emerald-800">
                  <School className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                  <span>
                    Permanent CC: <strong>{ccClasses.map(c => c.name).join(', ')}</strong>
                  </span>
                </div>
              )}

              <div className="space-y-1.5 text-xs text-gray-500 pt-2 border-t border-gray-100">
                <div className="flex items-center gap-2 truncate">
                  <Mail className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                  <span className="font-mono text-[11px] truncate">{s.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                  <span className="font-mono text-[11px]">{s.phone || '9840123456'}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-white rounded-2xl max-w-full sm:max-w-md w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900">Add Faculty Member</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddStaff} className="mt-4 space-y-3.5 text-xs">
              {isPrincipal && (
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Department</label>
                  <select
                    value={formDeptCode}
                    onChange={(e) => setFormDeptCode(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  >
                    {departments.map(d => (
                      <option key={d.id} value={d.code}>
                        {d.code} — {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. M. Anand"
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Staff ID</label>
                  <input
                    type="text"
                    required
                    value={staffId}
                    onChange={(e) => setStaffId(e.target.value)}
                    placeholder="e.g. STAFF006"
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Designation</label>
                  <select
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                  >
                    <option value="Assistant Professor">Assistant Professor</option>
                    <option value="Associate Professor">Associate Professor</option>
                    <option value="Professor">Professor</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Institutional Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="faculty@college.edu"
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2 bg-white"
                />
              </div>

              {isPrincipal && (
                <label className="flex items-center gap-2 font-medium text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isHodRole}
                    onChange={(e) => setIsHodRole(e.target.checked)}
                    className="rounded text-indigo-600"
                  />
                  <span>Designate as Department HOD</span>
                </label>
              )}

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
                  Save Faculty Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

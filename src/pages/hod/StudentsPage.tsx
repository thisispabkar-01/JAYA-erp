import React, { useState } from 'react';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Users, Search, Download, Upload, Plus, CheckCircle2, AlertCircle, FileSpreadsheet } from 'lucide-react';
import { Student } from '../../types';
import * as XLSX from 'xlsx';

export const StudentsPage: React.FC = () => {
  const { user } = useAuth();
  const students = dbService.getStudents();
  const classes = dbService.getClasses();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('ALL');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filteredStudents = students.filter(st => {
    if (selectedClassId !== 'ALL' && st.classId !== selectedClassId) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return st.name.toLowerCase().includes(q) || st.regNo.toLowerCase().includes(q) || st.email.toLowerCase().includes(q);
    }
    return true;
  });

  // Export to Excel
  const handleExportExcel = () => {
    const data = filteredStudents.map((s, idx) => ({
      'S.No': idx + 1,
      'Registration Number': s.regNo,
      'Student Name': s.name,
      'Class': s.className,
      'Department': s.departmentCode,
      'Email': s.email,
      'Phone': s.phone || 'N/A'
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    XLSX.writeFile(wb, `JEC_CSE_Students_${Date.now()}.xlsx`);
  };

  // Import from Excel with duplicate register number detection
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setErrorMsg(null);
    setSuccessMsg(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const rows: any[] = XLSX.utils.sheet_to_json(ws);

        const newStudents: Omit<Student, 'id'>[] = [];
        rows.forEach(r => {
          const regNo = String(r['Registration Number'] || r['3. Registration Number'] || r['reg_no'] || r['regNo'] || '').trim();
          const name = String(r['Student Name'] || r['4. Name'] || r['name'] || '').trim();
          const email = String(r['Email'] || r['Email address'] || r['email'] || `${regNo}@college.edu`).trim();

          if (regNo && name) {
            newStudents.push({
              regNo,
              name,
              email,
              departmentId: 'dept-cse',
              departmentCode: 'CSE',
              classId: 'cls-3-cse-a',
              className: 'III CSE A',
              year: 3,
              section: 'A',
              phone: String(r['Student Phone number'] || r['phone'] || '9876543210')
            });
          }
        });

        if (newStudents.length === 0) {
          setErrorMsg('No valid student rows found. Expected columns: Registration Number, Student Name, Email.');
          return;
        }

        const res = dbService.importStudents(newStudents, { id: user.id, name: user.name, role: user.role });
        setSuccessMsg(`Import complete! ${res.imported} new student(s) imported. ${res.duplicates} duplicate(s) safely ignored.`);
      } catch (err: any) {
        setErrorMsg(`Failed to process Excel file: ${err.message}`);
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <span>Student Roster & Directory</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage student registrations, enforce unique register numbers, and import batch cohorts via Excel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <label className="flex-1 sm:flex-initial px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Import Excel</span>
            <input type="file" accept=".xlsx, .xls, .csv" onChange={handleFileUpload} className="hidden" />
          </label>
          <button
            onClick={handleExportExcel}
            className="flex-1 sm:flex-initial px-3 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Roster</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* SEARCH & FILTERS */}
      <div className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by student name, register number, or email..."
            className="w-full text-xs border border-gray-300 rounded-lg pl-9 pr-3 py-2 bg-gray-50 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-gray-500">Class:</label>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="text-xs font-semibold border border-gray-300 rounded-lg px-3 py-1.5 bg-gray-50"
          >
            <option value="ALL">All Classes ({students.length})</option>
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* STUDENTS TABLE */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900">Enrolled Students Roster</h3>
          <span className="text-xs font-semibold px-2.5 py-1 bg-gray-200/70 text-gray-700 rounded-lg">
            Showing {filteredStudents.length} of {students.length}
          </span>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-xs text-left min-w-[700px]">
            <thead className="bg-gray-50 text-gray-600 font-semibold uppercase tracking-wider border-b border-gray-200">
              <tr>
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Register Number</th>
                <th className="py-2.5 px-3">Student Name</th>
                <th className="py-2.5 px-3">Class & Sec</th>
                <th className="py-2.5 px-3">Institutional Email</th>
                <th className="py-2.5 px-3">Phone</th>
                <th className="py-2.5 px-3 text-right">Academic Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredStudents.slice(0, 40).map((st, idx) => (
                <tr key={st.id} className="hover:bg-gray-50/70 transition">
                  <td className="py-2.5 px-3 text-gray-400">{idx + 1}</td>
                  <td className="py-2.5 px-3 font-mono font-bold text-gray-900">{st.regNo}</td>
                  <td className="py-2.5 px-3 font-semibold text-gray-800">{st.name}</td>
                  <td className="py-2.5 px-3 text-gray-600">{st.className}</td>
                  <td className="py-2.5 px-3 text-gray-500 font-mono text-[11px]">{st.email}</td>
                  <td className="py-2.5 px-3 text-gray-600 font-mono">{st.phone || '-'}</td>
                  <td className="py-2.5 px-3 text-right">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      ACTIVE
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};


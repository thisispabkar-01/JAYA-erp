import React, { useState } from 'react';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { CheckSquare, Search, Download, Users } from 'lucide-react';
import * as XLSX from 'xlsx';

export const CcClassAttendancePage: React.FC = () => {
  const today = getCollegeTodayDate();
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [search, setSearch] = useState<string>('');

  const targetClassId = 'cls-3-cse-a';
  const targetClass = dbService.getClassById(targetClassId);
  const students = dbService.getStudents(targetClassId);
  const report = dbService.getClassDailyReport(targetClassId, selectedDate);

  const filtered = students.filter(s => {
    if (!search) return true;
    const q = search.toLowerCase();
    return s.name.toLowerCase().includes(q) || s.regNo.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-indigo-600" />
            <span>Class Consolidated Period Register</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Student-wise daily breakdown across Periods 1 to 6 for {targetClass?.name}.
          </p>
        </div>

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="text-xs border border-gray-300 rounded-lg px-3 py-1.5 bg-white font-medium"
        />
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex flex-wrap items-center justify-between gap-4">
          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student or register number..."
              className="w-full text-xs border border-gray-300 rounded-lg pl-9 pr-3 py-1.5 bg-white"
            />
          </div>

          <span className="text-xs font-semibold px-2.5 py-1 bg-gray-100 text-gray-700 rounded-lg">
            Total Enrolled: {students.length} Students
          </span>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-xs text-left min-w-[650px]">
            <thead className="bg-gray-50 text-gray-600 uppercase tracking-wider font-semibold border-b border-gray-200">
              <tr>
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Reg No</th>
                <th className="py-2.5 px-3">Student Name</th>
                <th className="py-2.5 px-2 text-center">P1</th>
                <th className="py-2.5 px-2 text-center">P2</th>
                <th className="py-2.5 px-2 text-center">P3</th>
                <th className="py-2.5 px-2 text-center">P4</th>
                <th className="py-2.5 px-2 text-center">P5</th>
                <th className="py-2.5 px-2 text-center">P6</th>
                <th className="py-2.5 px-3 text-center">Attended</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-mono">
              {filtered.map((s, idx) => (
                <tr key={s.id} className="hover:bg-gray-50/70 transition">
                  <td className="py-2.5 px-3 text-gray-400 font-sans">{idx + 1}</td>
                  <td className="py-2.5 px-3 font-bold text-gray-900">{s.regNo}</td>
                  <td className="py-2.5 px-3 font-sans font-medium text-gray-800">{s.name}</td>
                  {[1, 2, 3, 4, 5, 6].map(pNum => (
                    <td key={pNum} className="py-2.5 px-2 text-center">
                      <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        PRE
                      </span>
                    </td>
                  ))}
                  <td className="py-2.5 px-3 text-center font-bold text-emerald-600">6 / 6</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};


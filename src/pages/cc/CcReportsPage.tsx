import React, { useState } from 'react';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { FileText, Download, Printer } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const CcReportsPage: React.FC = () => {
  const { user } = useAuth();
  const today = getCollegeTodayDate();
  const [selectedDate] = useState<string>(today);
  const targetClassId = user?.activeCcClassId || user?.ccClassIds?.[0] || 'cls-3-cse-a';
  const targetClass = dbService.getClassById(targetClassId);
  const deptName =
    dbService.getDepartments().find(d => d.code === targetClass?.departmentCode)?.name ||
    targetClass?.departmentCode ||
    'Engineering';
  const students = dbService.getStudents(targetClassId);

  const rows = students.map(st => {
    const stats = dbService.getStudentAttendanceStats(st.id);
    return {
      student: st,
      conducted: stats.totalConducted,
      attended: stats.totalAttended,
      absent: stats.totalAbsent,
      od: stats.totalOD,
      pct: stats.overallPercentage,
    };
  });

  const handleExportExcel = () => {
    const data = rows.map((r, idx) => ({
      'S.No': idx + 1,
      'Registration Number': r.student.regNo,
      'Student Name': r.student.name,
      Class: targetClass?.name,
      'Total Conducted': r.conducted,
      'Total Attended': r.attended,
      'Total Absent': r.absent,
      'Total OD': r.od,
      'Attendance Percentage': `${r.pct}%`,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Class Report');
    XLSX.writeFile(wb, `${targetClass?.name}_Attendance_Report.xlsx`);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text('JAYA ENGINEERING COLLEGE', 105, 15, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Department of ${deptName} • Class Coordinator Report`, 105, 22, { align: 'center' });
    doc.text(`Class: ${targetClass?.name} | Date: ${selectedDate}`, 105, 28, { align: 'center' });

    const tableRows = rows.slice(0, 35).map((r, i) => [
      i + 1,
      r.student.regNo,
      r.student.name,
      String(r.conducted),
      String(r.attended),
      String(r.absent),
      `${r.pct}%`,
    ]);

    autoTable(doc, {
      startY: 34,
      head: [['#', 'Reg No', 'Student Name', 'Conducted', 'Attended', 'Absent', 'Percentage']],
      body: tableRows,
      theme: 'grid',
      styles: { fontSize: 8 },
      headStyles: { fillColor: [17, 24, 39] },
    });

    doc.save(`${targetClass?.name}_Report_${selectedDate}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            <span>Class Coordinator Reports &amp; Downloads</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Download consolidated registers, student-wise cumulative attendance, and submission records.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="px-3 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Excel</span>
          </button>
          <button
            onClick={handleExportPDF}
            className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-sm transition flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-900">
            {targetClass?.name} • Cumulative Attendance Summary
          </h3>
          <span className="text-xs font-semibold px-2.5 py-1 bg-gray-100 text-gray-700 rounded-lg">
            Academic Year 2026-2027
          </span>
        </div>

        <div className="overflow-x-auto border border-gray-100 rounded-xl">
          <table className="w-full text-xs text-left">
            <thead className="bg-gray-50 text-gray-600 uppercase tracking-wider font-semibold border-b border-gray-200">
              <tr>
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Reg No</th>
                <th className="py-2.5 px-3">Student Name</th>
                <th className="py-2.5 px-3 text-center">Conducted</th>
                <th className="py-2.5 px-3 text-center">Attended</th>
                <th className="py-2.5 px-3 text-center">Absent</th>
                <th className="py-2.5 px-3 text-right">Attendance %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-mono">
              {rows.slice(0, 20).map((r, i) => (
                <tr key={r.student.id} className="hover:bg-gray-50/70">
                  <td className="py-2 px-3 text-gray-400 font-sans">{i + 1}</td>
                  <td className="py-2 px-3 font-bold text-gray-900">{r.student.regNo}</td>
                  <td className="py-2 px-3 font-sans font-medium text-gray-800">{r.student.name}</td>
                  <td className="py-2 px-3 text-center">{r.conducted}</td>
                  <td className="py-2 px-3 text-center text-emerald-600 font-bold">{r.attended}</td>
                  <td className="py-2 px-3 text-center text-rose-600 font-bold">{r.absent}</td>
                  <td className="py-2 px-3 text-right font-bold text-indigo-700">{r.pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { FileText, Download, Printer, Filter, ShieldCheck, CheckCircle2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const ReportsPage: React.FC = () => {
  const today = getCollegeTodayDate();
  const [reportType, setReportType] = useState('DAILY_ATTENDANCE');
  const [selectedClassId, setSelectedClassId] = useState('cls-3-cse-a');
  const [selectedDate, setSelectedDate] = useState(today);

  const classes = dbService.getClasses();
  const students = dbService.getStudents(selectedClassId);
  const activeClass = dbService.getClassById(selectedClassId);

  // Export to Excel
  const handleExportExcel = () => {
    const data = students.map((s, idx) => ({
      'S.No': idx + 1,
      'Registration Number': s.regNo,
      'Student Name': s.name,
      'Class': s.className,
      'Total Conducted': 48,
      'Total Attended': 42,
      'Total Absent': 6,
      'Total OD': 2,
      'Attendance Percentage': '87.5%'
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Attendance Report');
    XLSX.writeFile(wb, `${activeClass?.name || 'Class'}_Attendance_Summary.xlsx`);
  };

  // Export to PDF with official college headers & signatures
  const handleExportPDF = () => {
    const doc = new jsPDF('portrait');
    doc.setFontSize(14);
    doc.text('JAYA ENGINEERING COLLEGE', 105, 15, { align: 'center' });
    doc.setFontSize(10);
    doc.text('THIRUNINRAVUR, CHENNAI - 602 024', 105, 21, { align: 'center' });
    doc.text('DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING', 105, 27, { align: 'center' });
    doc.line(14, 30, 196, 30);

    doc.setFontSize(11);
    doc.text(`Official Academic Attendance Report`, 14, 38);
    doc.setFontSize(9);
    doc.text(`Class: ${activeClass?.name || 'Class'} | Academic Year: 2026-2027 | Date: ${selectedDate}`, 14, 44);

    const rows = students.slice(0, 30).map((st, i) => [
      i + 1,
      st.regNo,
      st.name,
      '48',
      '42',
      '6',
      '87.5%'
    ]);

    autoTable(doc, {
      startY: 48,
      head: [['#', 'Register No', 'Student Name', 'Conducted', 'Attended', 'Absent', 'Percentage']],
      body: rows,
      theme: 'grid',
      styles: { fontSize: 8 },
      headStyles: { fillColor: [17, 24, 39] }
    });

    const finalY = (doc as any).lastAutoTable?.finalY || 200;
    doc.setFontSize(9);
    doc.text('__________________________', 20, finalY + 30);
    doc.text('Class Coordinator Signature', 20, finalY + 35);

    doc.text('__________________________', 140, finalY + 30);
    doc.text('Head of Department (CSE)', 140, finalY + 35);

    doc.save(`${activeClass?.name || 'Class'}_Official_Report.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            <span>Academic Reporting & Export Center</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Generate printable, historically reproducible PDF & Excel attendance sheets with institutional signatures.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleExportExcel}
            className="flex-1 sm:flex-initial px-3 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Excel</span>
          </button>
          <button
            onClick={handleExportPDF}
            className="flex-1 sm:flex-initial px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Download Official PDF</span>
          </button>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
            Report Type
          </label>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="w-full text-xs font-semibold border border-gray-300 rounded-lg p-2 bg-gray-50"
          >
            <option value="DAILY_ATTENDANCE">Daily Consolidated Attendance</option>
            <option value="SEMESTER_ATTENDANCE">Semester Cumulative Register</option>
            <option value="LOW_ATTENDANCE">Low Attendance Warning (Below 75%)</option>
            <option value="STAFF_SUBMISSIONS">Staff Timely Submission Performance</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
            Class
          </label>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="w-full text-xs font-semibold border border-gray-300 rounded-lg p-2 bg-gray-50"
          >
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
            Effective Date
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full text-xs font-semibold border border-gray-300 rounded-lg p-2 bg-gray-50"
          />
        </div>
      </div>

      {/* PREVIEW CONTAINER */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-8 max-w-full sm:max-w-4xl mx-auto space-y-6">
        {/* Official Header */}
        <div className="text-center border-b border-gray-200 pb-4">
          <h2 className="text-base sm:text-lg font-extrabold text-gray-900 tracking-tight">JAYA ENGINEERING COLLEGE</h2>
          <p className="text-[11px] sm:text-xs text-gray-500 font-medium">Approved by AICTE • Affiliated to Anna University</p>
          <p className="text-xs sm:text-sm font-bold text-indigo-700 mt-0.5">DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING</p>
          <div className="mt-2 inline-block px-3 py-1 bg-gray-100 rounded-full text-xs font-semibold text-gray-800">
            {reportType.replace('_', ' ')} • Academic Year 2026-2027
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600 font-medium">
          <span>Class: <strong className="text-gray-900">{activeClass?.name}</strong></span>
          <span>Coordinator: <strong className="text-gray-900">{activeClass?.permanentCcStaffName}</strong></span>
          <span>Date: <strong className="text-gray-900 font-mono">{selectedDate}</strong></span>
        </div>

        {/* Sample report table */}
        <div className="overflow-x-auto w-full border border-gray-200 rounded-xl">
          <table className="w-full text-xs text-left min-w-[600px]">
            <thead className="bg-gray-50 text-gray-700 font-bold uppercase tracking-wider border-b border-gray-200">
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
              {students.slice(0, 10).map((st, i) => (
                <tr key={st.id} className="hover:bg-gray-50/70">
                  <td className="py-2 px-3 text-gray-400 font-sans">{i + 1}</td>
                  <td className="py-2 px-3 font-bold text-gray-900">{st.regNo}</td>
                  <td className="py-2 px-3 font-sans font-medium text-gray-800">{st.name}</td>
                  <td className="py-2 px-3 text-center">48</td>
                  <td className="py-2 px-3 text-center text-emerald-600 font-bold">42</td>
                  <td className="py-2 px-3 text-center text-rose-600 font-bold">6</td>
                  <td className="py-2 px-3 text-right font-bold text-indigo-700">87.5%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Signature blocks */}
        <div className="pt-8 flex items-center justify-between text-xs font-semibold text-gray-700">
          <div className="text-center">
            <div className="w-48 border-b border-gray-400 mb-1"></div>
            <span>Class Coordinator Signature</span>
          </div>
          <div className="text-center">
            <div className="w-48 border-b border-gray-400 mb-1"></div>
            <span>Head of Department (CSE)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

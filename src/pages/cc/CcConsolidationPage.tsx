import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { 
  Award, AlertTriangle, CheckCircle2, ShieldCheck, Download, 
  FileText, ArrowRight, Clock, Users 
} from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const CcConsolidationPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = getCollegeTodayDate();

  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [selectedClassId, setSelectedClassId] = useState<string>('cls-3-cse-a');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const classes = dbService.getClasses();
  const activeClass = dbService.getClassById(selectedClassId);
  const consolidation = dbService.getDailyConsolidationStatus(selectedClassId, selectedDate);
  const students = dbService.getStudents(selectedClassId);
  const existingReport = dbService.getClassDailyReport(selectedClassId, selectedDate);

  const missingPeriods = consolidation.periodStatuses.filter(p => !p.isSubmitted);

  const handleSubmitToHOD = () => {
    if (!user) return;
    if (missingPeriods.length > 0) {
      const confirmIncomplete = window.confirm(
        `Warning: ${missingPeriods.length} period(s) have not been submitted by subject staff. Missing attendance will remain pending and cannot be counted as absent. Proceed with submitting to HOD?`
      );
      if (!confirmIncomplete) return;
    }

    const res = dbService.submitDailyReportToHOD(
      selectedClassId,
      selectedDate,
      { id: user.id, name: user.name, role: user.role }
    );

    if (res.success) {
      setSuccessMsg('Consolidated daily attendance report submitted to HOD successfully. Report snapshot locked.');
      setTimeout(() => setSuccessMsg(null), 5000);
    }
  };

  const handleExportExcel = () => {
    const data = students.map((s, idx) => ({
      'S.No': idx + 1,
      'Registration Number': s.regNo,
      'Student Name': s.name,
      'Class': activeClass?.name,
      'P1': 'PRESENT',
      'P2': 'PRESENT',
      'P3': 'PRESENT',
      'P4': 'PRESENT',
      'P5': 'PRESENT',
      'P6': 'PRESENT',
      'Daily Attendance': '100%'
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Consolidated Attendance');
    XLSX.writeFile(wb, `${activeClass?.name}_Consolidated_${selectedDate}.xlsx`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-600" />
            <span>Attendance Consolidation Engine</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Subject Staff → <strong>Class Coordinator Consolidation</strong> → HOD Approval
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-xs border border-gray-300 rounded-lg px-3 py-1.5 bg-white font-medium flex-1 sm:flex-initial"
          />
          <button
            onClick={handleExportExcel}
            className="px-3 py-1.5 border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-semibold text-xs rounded-lg transition flex items-center gap-1.5 shadow-xs flex-1 sm:flex-initial justify-center"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* MISSING SUBMISSION ALERT (IF ANY) */}
      {missingPeriods.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2">
          <div className="flex items-center gap-2 text-amber-800 font-bold">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>Missing Subject Staff Submissions Detected ({missingPeriods.length} Periods Pending)</span>
          </div>
          <p className="text-[11px] text-amber-700 leading-relaxed">
            As per college academic policy, missing submissions must NOT be silently marked absent. The following subject faculty members have not yet submitted their period records:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1">
            {missingPeriods.map(p => (
              <div key={p.periodNumber} className="p-2 rounded-lg bg-white border border-amber-200">
                <span className="font-bold text-gray-900 block">Period {p.periodNumber} ({p.subjectCode})</span>
                <span className="text-[11px] text-gray-600">Responsible Faculty: <strong>{p.staffName}</strong></span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONSOLIDATION SUMMARY CARD */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-gray-100 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-gray-900">{activeClass?.name} Daily Report</h2>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                existingReport?.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                existingReport?.status === 'SUBMITTED' ? 'bg-sky-50 text-sky-700 border border-sky-200' :
                existingReport?.status === 'RETURNED' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                'bg-gray-100 text-gray-700'
              }`}>
                {existingReport?.status || 'READY FOR CONSOLIDATION'}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Class Coordinator: <strong>{activeClass?.permanentCcStaffName}</strong> • Total Enrolled: <strong>{students.length} Students</strong>
            </p>
          </div>

          <button
            onClick={handleSubmitToHOD}
            disabled={existingReport?.status === 'APPROVED'}
            className="w-full md:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{existingReport?.status === 'RETURNED' ? 'Resubmit Corrected Report to HOD' : 'Submit Consolidated Report to HOD'}</span>
          </button>
        </div>

        {/* Periods breakdown grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 text-xs">
          {consolidation.periodStatuses.map(p => (
            <div 
              key={p.periodNumber}
              className={`p-3.5 rounded-xl border ${
                p.isSubmitted 
                  ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900' 
                  : 'bg-amber-50/60 border-amber-200 text-amber-900'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold">Period {p.periodNumber}</span>
                <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                  p.isSubmitted ? 'bg-emerald-200 text-emerald-800' : 'bg-amber-200 text-amber-800'
                }`}>
                  {p.isSubmitted ? 'SUBMITTED' : 'PENDING'}
                </span>
              </div>
              <p className="font-bold text-gray-900 truncate">{p.subjectCode}</p>
              <p className="text-[10px] text-gray-500 truncate">{p.staffName}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


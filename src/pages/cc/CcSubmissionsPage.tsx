import React from 'react';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, Clock, CheckCircle2, RotateCcw, AlertTriangle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const CcSubmissionsPage: React.FC = () => {
  const navigate = useNavigate();
  const today = getCollegeTodayDate();
  const targetClassId = 'cls-3-cse-a';
  const targetClass = dbService.getClassById(targetClassId);
  const reports = dbService.getAllDailyReports().filter(r => r.classId === targetClassId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-indigo-600" />
          <span>HOD Submission & Approval Tracker</span>
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Follow the lifecycle of your daily consolidated attendance submissions to the Head of Department.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900">Submission History for {targetClass?.name}</h3>
          <button
            onClick={() => navigate('/cc/consolidation')}
            className="px-3 py-1.5 bg-indigo-600 text-white font-semibold text-xs rounded-lg hover:bg-indigo-700 transition"
          >
            New Submission
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-gray-50 text-gray-600 uppercase tracking-wider font-semibold border-b border-gray-200">
              <tr>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4">Version</th>
                <th className="py-2.5 px-4">Periods Consolidated</th>
                <th className="py-2.5 px-4">HOD Remarks</th>
                <th className="py-2.5 px-4 text-right">Approval Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reports.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-400">
                    No submissions recorded yet. Open Consolidation to submit today's attendance.
                  </td>
                </tr>
              ) : (
                reports.map(r => (
                  <tr key={r.id} className="hover:bg-gray-50/70 transition">
                    <td className="py-3 px-4 font-mono font-bold text-gray-900">{r.date}</td>
                    <td className="py-3 px-4 font-mono text-gray-600">v{r.version}</td>
                    <td className="py-3 px-4 font-mono text-emerald-600 font-bold">{r.submittedPeriods} / 6 Periods</td>
                    <td className="py-3 px-4 text-gray-600 italic">{r.hodRemarks || 'Pending review'}</td>
                    <td className="py-3 px-4 text-right">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${
                        r.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        r.status === 'RETURNED' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                        'bg-sky-50 text-sky-700 border border-sky-200'
                      }`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};


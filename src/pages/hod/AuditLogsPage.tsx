import React, { useState } from 'react';
import { dbService } from '../../services/db';
import { ShieldCheck, Search, Filter, Clock, User, Eye, ChevronDown } from 'lucide-react';
import { AuditLog } from '../../types';

export const AuditLogsPage: React.FC = () => {
  const logs = dbService.getAuditLogs();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const filteredLogs = logs.filter(l => {
    if (roleFilter !== 'ALL' && l.userRole !== roleFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return l.action.toLowerCase().includes(q) || l.userName.toLowerCase().includes(q) || l.entityType.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            <span>Official Security & Audit Trail</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Immutable tracking of attendance submissions, approvals, timetable exceptions, and faculty leave modifications.
          </p>
        </div>
      </div>

      {/* SEARCH & FILTERS */}
      <div className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search audit actions, user names, entities..."
            className="w-full text-xs border border-gray-300 rounded-lg pl-9 pr-3 py-2 bg-gray-50 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-gray-500">Actor Role:</label>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="text-xs font-semibold border border-gray-300 rounded-lg px-3 py-1.5 bg-gray-50"
          >
            <option value="ALL">All Roles</option>
            <option value="HOD">HOD / Admin</option>
            <option value="STAFF">Faculty / CC</option>
            <option value="STUDENT">Student</option>
          </select>
        </div>
      </div>

      {/* AUDIT LOG TABLE */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900">Recorded Audit Events</h3>
          <span className="text-xs font-semibold px-2.5 py-1 bg-gray-200/70 text-gray-700 rounded-lg">
            {filteredLogs.length} Events Logged
          </span>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-xs text-left min-w-[650px]">
            <thead className="bg-gray-50 text-gray-600 font-semibold uppercase tracking-wider border-b border-gray-200">
              <tr>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">User</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Action</th>
                <th className="py-2.5 px-3">Entity Type</th>
                <th className="py-2.5 px-3">Reason / Details</th>
                <th className="py-2.5 px-3 text-right">Payload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-mono">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-400 font-sans">
                    No audit records matching filters.
                  </td>
                </tr>
              ) : (
                filteredLogs.map(l => (
                  <tr key={l.id} className="hover:bg-gray-50/70 transition">
                    <td className="py-2.5 px-3 text-gray-500 text-[11px]">
                      {new Date(l.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'medium' })}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-gray-900 font-sans">{l.userName}</td>
                    <td className="py-2.5 px-3 font-sans">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700">
                        {l.userRole}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-gray-800">{l.action}</td>
                    <td className="py-2.5 px-3 text-gray-600">{l.entityType}</td>
                    <td className="py-2.5 px-3 font-sans text-gray-500 max-w-xs truncate">{l.reason || '-'}</td>
                    <td className="py-2.5 px-3 text-right font-sans">
                      <button
                        onClick={() => setSelectedLog(l)}
                        className="px-2 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 text-[10px] font-semibold transition"
                      >
                        Inspect Diff
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* INSPECT LOG MODAL */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-white rounded-2xl max-w-full sm:max-w-lg w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-900">Audit Payload: {selectedLog.action}</h3>
              <button onClick={() => setSelectedLog(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <div className="text-xs space-y-2">
              <div>
                <span className="text-gray-500 block font-semibold mb-0.5">Entity ID:</span>
                <code className="p-1 rounded bg-gray-100 block font-mono text-[11px]">{selectedLog.entityId}</code>
              </div>

              <div>
                <span className="text-gray-500 block font-semibold mb-0.5">New / Updated State:</span>
                <pre className="p-3 rounded-xl bg-gray-900 text-gray-100 text-[11px] overflow-x-auto max-h-48 font-mono">
                  {JSON.stringify(selectedLog.newValue || selectedLog, null, 2)}
                </pre>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


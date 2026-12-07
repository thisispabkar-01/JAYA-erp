import React, { useState } from 'react';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Search, X } from 'lucide-react';
import { AuditLog } from '../../types';

export const AuditLogsPage: React.FC = () => {
  const { user } = useAuth();
  const isPrincipal = user?.role === 'PRINCIPAL';
  const logs = dbService.getAuditLogs(isPrincipal ? undefined : user?.departmentCode);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const filteredLogs = logs.filter(l => {
    if (roleFilter !== 'ALL' && l.userRole !== roleFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        l.action.toLowerCase().includes(q) ||
        l.userName.toLowerCase().includes(q) ||
        l.entityType.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B2A23]">
          Audit log &amp; security {isPrincipal ? '(College-Wide)' : `(${user?.departmentCode})`}
        </h1>
        <p className="text-xs text-[#647068] mt-1">
          Who did what, and when · {filteredLogs.length} recorded event(s)
        </p>
      </div>

      {/* Role Pill Filters + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'ALL', label: 'All roles' },
            ...(isPrincipal ? [{ id: 'PRINCIPAL', label: 'Principal' }] : []),
            { id: 'HOD', label: 'HOD' },
            { id: 'STAFF', label: 'Faculty / CC' },
            { id: 'STUDENT', label: 'Student' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setRoleFilter(tab.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition ${
                roleFilter === tab.id
                  ? 'bg-[#15362B] text-white border-[#15362B]'
                  : 'bg-white text-[#1B2A23] border-[#DCD4C1] hover:bg-[#EFE9DC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px] flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#7A847D]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search action, user, or entity..."
            className="w-full text-xs border border-[#DCD4C1] rounded-xl pl-9 pr-3 py-2 bg-white text-[#1B2A23]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="erp-card overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-xs text-left min-w-[680px]">
            <thead className="text-[11px] text-[#647068] uppercase tracking-wider border-b border-[#EFE9DC] bg-[#FCFBF8]">
              <tr>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4">Who</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Entity</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4 text-right">Payload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9DC]">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#647068]">
                    No audit records matching filters.
                  </td>
                </tr>
              ) : (
                filteredLogs.map(l => (
                  <tr key={l.id} className="hover:bg-[#FAF7F0] transition">
                    <td className="py-3 px-4 font-mono text-[11px] text-[#647068]">
                      {new Date(l.timestamp).toLocaleString([], {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#1B2A23]">{l.userName}</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FAF0D4] text-[#945F00]">
                        {l.userRole}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-[#1B2A23]">{l.action}</td>
                    <td className="py-3 px-4 text-[#536159]">{l.entityType}</td>
                    <td className="py-3 px-4 text-[#647068] max-w-xs truncate">{l.reason || '—'}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedLog(l)}
                        className="px-3 py-1 rounded-lg border border-[#DCD4C1] bg-white hover:bg-[#EFE9DC] text-[#1B2A23] font-semibold text-[11px]"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedLog && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-[#FAF7F0] border border-[#E5DFD0] rounded-2xl max-w-lg w-full p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#E5DFD0]">
              <h3 className="font-serif-display text-lg font-bold text-[#1B2A23]">
                Audit payload · {selectedLog.action}
              </h3>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-1 rounded-lg text-[#647068] hover:bg-[#EFE9DC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <pre className="p-3 rounded-xl bg-white border border-[#E5DFD0] text-[11px] font-mono overflow-auto max-h-80 text-[#1B2A23]">
              {JSON.stringify(
                {
                  actor: selectedLog.userName,
                  role: selectedLog.userRole,
                  department: selectedLog.departmentCode,
                  entity: selectedLog.entityType,
                  entityId: selectedLog.entityId,
                  previousValue: selectedLog.previousValue,
                  newValue: selectedLog.newValue,
                },
                null,
                2
              )}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};

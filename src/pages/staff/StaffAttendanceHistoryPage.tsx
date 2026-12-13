import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Plus, CheckCircle2, X, ChevronDown, ChevronRight } from 'lucide-react';
import { LeaveType, StaffLeave } from '../../types';

export const StaffAttendanceHistoryPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const today = getCollegeTodayDate();
  const staffId = user?.id || 'staff-01';

  const initialTab = searchParams.get('tab') === 'leaves' ? 'LEAVES' : 'HISTORY';
  const [activeTab, setActiveTab] = useState<'HISTORY' | 'LEAVES'>(initialTab);

  // History filters & drill-down
  const [filterDate, setFilterDate] = useState<string>('');
  const [filterClassId, setFilterClassId] = useState<string>('ALL');
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  // Leave form state
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [leaveType, setLeaveType] = useState<LeaveType>('CASUAL');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [duration, setDuration] = useState<StaffLeave['duration']>('FULL_DAY');
  const [reason, setReason] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [, setRefreshTick] = useState(0);

  const classes = dbService.getClasses(user?.departmentCode);
  const allSessions = dbService.getAttendanceSessions(filterDate || undefined);
  const mySessions = useMemo(
    () =>
      allSessions
        .filter(s => s.staffId === staffId || s.staffName === user?.name)
        .filter(s => filterClassId === 'ALL' || s.classId === filterClassId),
    [allSessions, staffId, user?.name, filterClassId]
  );

  const myLeaves = dbService.getStaffLeaves(staffId);

  const switchTab = (tab: 'HISTORY' | 'LEAVES') => {
    setActiveTab(tab);
    setSearchParams(tab === 'LEAVES' ? { tab: 'leaves' } : {});
  };

  const handleApplyLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    dbService.applyStaffLeave(
      {
        staffId,
        staffName: user.name,
        leaveType,
        startDate,
        endDate,
        duration,
        reason,
      },
      { id: user.id, name: user.name, role: user.role }
    );
    setSuccessMsg('Leave request submitted to HOD for approval.');
    setShowApplyModal(false);
    setReason('');
    setRefreshTick(t => t + 1);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B2A23]">
            History &amp; Leave
          </h1>
          <p className="text-xs text-[#647068] mt-1">
            Review submitted attendance sessions or manage your leave applications.
          </p>
        </div>

        {/* Simple 2-Tab Switch */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => switchTab('HISTORY')}
            className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
              activeTab === 'HISTORY'
                ? 'bg-[#15362B] text-white border-[#15362B]'
                : 'bg-white text-[#1B2A23] border-[#DCD4C1] hover:bg-[#EFE9DC]'
            }`}
          >
            Submitted History ({mySessions.length})
          </button>
          <button
            onClick={() => switchTab('LEAVES')}
            className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
              activeTab === 'LEAVES'
                ? 'bg-[#15362B] text-white border-[#15362B]'
                : 'bg-white text-[#1B2A23] border-[#DCD4C1] hover:bg-[#EFE9DC]'
            }`}
          >
            My Leaves ({myLeaves.length})
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-[#DCF0E6] border border-[#BBDCCB] text-[#1A5E48] text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span className="font-medium">{successMsg}</span>
        </div>
      )}

      {activeTab === 'HISTORY' ? (
        <div className="space-y-4">
          {/* Date & Class Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="text-xs font-semibold border border-[#DCD4C1] rounded-xl px-3 py-2 bg-white text-[#1B2A23]"
            />
            {filterDate && (
              <button
                onClick={() => setFilterDate('')}
                className="text-xs font-semibold text-[#1A5E48] hover:underline px-2"
              >
                All dates
              </button>
            )}
            <select
              value={filterClassId}
              onChange={(e) => setFilterClassId(e.target.value)}
              className="text-xs font-semibold border border-[#DCD4C1] rounded-xl px-3 py-2 bg-white text-[#1B2A23]"
            >
              <option value="ALL">All classes</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="erp-card overflow-hidden">
            {mySessions.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#647068]">
                No submitted attendance sessions found for the selected filter.
              </div>
            ) : (
              <div className="divide-y divide-[#EFE9DC]">
                {mySessions.map(s => {
                  const isOpen = expandedSessionId === s.id;
                  const records = isOpen ? dbService.getAttendanceRecordsForSession(s.id) : [];
                  const absentees = records.filter(r => r.status === 'ABSENT');
                  const odList = records.filter(r => r.status === 'ON_DUTY');

                  return (
                    <div key={s.id} className="p-4">
                      <button
                        type="button"
                        onClick={() => setExpandedSessionId(isOpen ? null : s.id)}
                        className="w-full text-left flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {isOpen ? (
                            <ChevronDown className="w-4 h-4 text-[#647068] flex-shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-[#647068] flex-shrink-0" />
                          )}
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-[#1B2A23] truncate">
                              {s.className} · Period {s.periodNumber} · {s.subjectCode}
                            </p>
                            <p className="text-[11px] text-[#647068]">
                              {s.date} · {s.subjectName}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs font-mono">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#DCF0E6] text-[#1A5E48] font-bold">
                            {s.presentCount} P
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#F9E4E2] text-[#9E2A2B] font-bold">
                            {s.absentCount} A
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FAF0D4] text-[#945F00] font-bold">
                            {s.odCount} OD
                          </span>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="mt-3 pt-3 border-t border-[#EFE9DC] pl-7 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div>
                            <p className="font-bold text-[#9E2A2B] mb-1">
                              Absent ({absentees.length})
                            </p>
                            {absentees.length === 0 ? (
                              <p className="text-[#647068]">None</p>
                            ) : (
                              <ul className="space-y-1 text-[#1B2A23]">
                                {absentees.map(a => (
                                  <li key={a.id} className="font-mono text-[11px]">
                                    {a.regNo} · <span className="font-sans font-semibold">{a.studentName}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-[#945F00] mb-1">
                              On Duty ({odList.length})
                            </p>
                            {odList.length === 0 ? (
                              <p className="text-[#647068]">None</p>
                            ) : (
                              <ul className="space-y-1 text-[#1B2A23]">
                                {odList.map(o => (
                                  <li key={o.id} className="font-mono text-[11px]">
                                    {o.regNo} · <span className="font-sans font-semibold">{o.studentName}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setShowApplyModal(true)}
              className="px-4 py-2 rounded-xl bg-[#1A5E48] hover:bg-[#134A38] text-white font-semibold text-xs transition inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Apply for leave</span>
            </button>
          </div>

          <div className="erp-card overflow-hidden">
            {myLeaves.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#647068]">
                No leave requests on record.
              </div>
            ) : (
              <div className="divide-y divide-[#EFE9DC]">
                {myLeaves.map(l => (
                  <div
                    key={l.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5">
                      <p className="font-bold text-[#1B2A23]">
                        {l.leaveType} · <span className="font-mono">{l.startDate}</span> to{' '}
                        <span className="font-mono">{l.endDate}</span>
                      </p>
                      <p className="text-[#536159]">{l.reason}</p>
                      {l.remarks && (
                        <p className="text-[11px] text-[#647068] italic">HOD: {l.remarks}</p>
                      )}
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold self-start sm:self-auto ${
                        l.status === 'APPROVED'
                          ? 'bg-[#DCF0E6] text-[#1A5E48]'
                          : l.status === 'REJECTED'
                          ? 'bg-[#F9E4E2] text-[#9E2A2B]'
                          : 'bg-[#FAF0D4] text-[#945F00]'
                      }`}
                    >
                      {l.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {showApplyModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-[#FAF7F0] border border-[#E5DFD0] rounded-2xl max-w-md w-full p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5DFD0]">
              <h3 className="font-serif-display text-lg font-bold text-[#1B2A23]">
                Apply for leave
              </h3>
              <button
                onClick={() => setShowApplyModal(false)}
                className="text-[#647068] hover:text-[#1B2A23]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApplyLeave} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#1B2A23] mb-1">Leave Type</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value as LeaveType)}
                  className="w-full border border-[#DCD4C1] rounded-xl p-2.5 bg-white"
                >
                  <option value="CASUAL">Casual Leave</option>
                  <option value="MEDICAL">Medical Leave</option>
                  <option value="ON_DUTY">On Duty (OD)</option>
                  <option value="OFFICIAL">Official</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-[#1B2A23] mb-1">From</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full border border-[#DCD4C1] rounded-xl p-2.5 bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1B2A23] mb-1">To</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full border border-[#DCD4C1] rounded-xl p-2.5 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#1B2A23] mb-1">Duration</label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value as StaffLeave['duration'])}
                  className="w-full border border-[#DCD4C1] rounded-xl p-2.5 bg-white"
                >
                  <option value="FULL_DAY">Full Day</option>
                  <option value="HALF_DAY_MORNING">Morning Half</option>
                  <option value="HALF_DAY_AFTERNOON">Afternoon Half</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#1B2A23] mb-1">Reason</label>
                <textarea
                  required
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Brief reason for leave..."
                  className="w-full border border-[#DCD4C1] rounded-xl p-2.5 bg-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#DCD4C1] bg-white font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1A5E48] hover:bg-[#134A38] text-white font-semibold"
                >
                  Submit request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

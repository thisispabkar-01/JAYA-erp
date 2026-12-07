import React, { useState } from 'react';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Settings, ShieldCheck, CheckCircle2, Clock } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const initial = dbService.getSystemSettings();
  const [minAttendance, setMinAttendance] = useState(String(initial.minAttendance));
  const [timezone] = useState(initial.timezone);
  const [periodsPerDay, setPeriodsPerDay] = useState(String(initial.periodsPerDay));
  const [autoLockHours, setAutoLockHours] = useState(String(initial.autoLockHours));
  const [enableODInPercentage, setEnableODInPercentage] = useState(initial.enableODInPercentage);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    dbService.saveSystemSettings(
      {
        minAttendance: Number(minAttendance) || 75,
        timezone,
        periodsPerDay: Number(periodsPerDay) || 6,
        autoLockHours: Number(autoLockHours) || 24,
        enableODInPercentage,
      },
      { id: user.id, name: user.name, role: user.role }
    );
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-600" />
          <span>ERP Policy &amp; Configuration</span>
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Academic attendance rules, institutional timezones, period timings, and lock policies.
        </p>
      </div>

      {saved && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>System configuration saved and persisted successfully.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2 pb-2 border-b border-gray-100">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <span>Academic Attendance Calculation Policy</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Mandatory Minimum Attendance Threshold (%)
              </label>
              <input
                type="number"
                min={50}
                max={100}
                value={minAttendance}
                onChange={(e) => setMinAttendance(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2 bg-gray-50 focus:bg-white"
              />
              <p className="text-[10px] text-gray-400 mt-1">
                Students below this percentage receive automated low-attendance warnings.
              </p>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Institutional Timezone
              </label>
              <input
                type="text"
                disabled
                value={timezone}
                className="w-full border border-gray-200 rounded-lg p-2 bg-gray-100 text-gray-600 font-mono"
              />
              <p className="text-[10px] text-gray-400 mt-1">
                Default college timezone for period timestamping &amp; reporting.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <label className="flex items-center gap-2 text-xs font-medium text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={enableODInPercentage}
                onChange={(e) => setEnableODInPercentage(e.target.checked)}
                className="rounded text-indigo-600"
              />
              <span>
                Count authorized On-Duty (OD) permissions as present in academic attendance calculations
              </span>
            </label>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2 pb-2 border-b border-gray-100">
            <Clock className="w-4 h-4 text-indigo-600" />
            <span>Workflow &amp; Lock Policies</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Standard Teaching Periods per Day
              </label>
              <select
                value={periodsPerDay}
                onChange={(e) => setPeriodsPerDay(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2 bg-gray-50 focus:bg-white"
              >
                <option value="6">6 Periods (08:30 AM to 02:40 PM)</option>
                <option value="7">7 Periods (Including Special Tutorial)</option>
                <option value="8">8 Periods</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                HOD Approved Report Lock Window (Hours)
              </label>
              <input
                type="number"
                value={autoLockHours}
                onChange={(e) => setAutoLockHours(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-2 bg-gray-50 focus:bg-white"
              />
              <p className="text-[10px] text-gray-400 mt-1">
                Prevents further edits after HOD approval.
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-sm transition"
          >
            Save Policy Settings
          </button>
        </div>
      </form>
    </div>
  );
};

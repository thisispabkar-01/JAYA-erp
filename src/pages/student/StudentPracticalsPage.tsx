import React from 'react';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Layers, Calendar, Clock, User, CheckCircle2 } from 'lucide-react';

export const StudentPracticalsPage: React.FC = () => {
  const { user } = useAuth();
  const student = dbService
    .getStudents()
    .find(s => s.id === user?.id || s.regNo === user?.identifier);
  const classId = student?.classId || 'cls-3-cse-a';
  const practicals = dbService.getPracticals(classId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-600" />
          <span>My Laboratory & Practical Sessions</span>
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Laboratory batches, viva schedules, coding experiments, and instructor allocations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {practicals.map((p) => (
          <div key={p.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-sky-50 text-sky-700 border border-sky-100">
                  {p.batch}
                </span>
                <h3 className="text-base font-bold text-gray-900 mt-1">{p.labName}</h3>
                <p className="text-xs text-gray-500 font-medium">{p.subjectCode} - {p.subjectName}</p>
              </div>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100">
                Confirmed
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 pt-2 border-t border-gray-100">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                <span className="font-medium font-mono">{p.date}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                <span>{p.startTime} - {p.endTime}</span>
              </div>
              <div className="flex items-center gap-1.5 truncate">
                <User className="w-3.5 h-3.5 text-gray-400" />
                <span className="truncate">Instructor: {p.facultyStaffName}</span>
              </div>
              <div className="flex items-center gap-1.5 truncate">
                <User className="w-3.5 h-3.5 text-gray-400" />
                <span className="truncate">Lab Staff: {p.labAssistantStaffName || 'Lab Assistant'}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


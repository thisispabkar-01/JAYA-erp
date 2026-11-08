import React from 'react';
import { useNavigate } from 'react-router-dom';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { School, CheckSquare, Users, BookOpen } from 'lucide-react';

export const StaffClassesPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const classes = dbService.getClasses();
  const students = dbService.getStudents();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <School className="w-5 h-5 text-indigo-600" />
          <span>My Authorized Classes</span>
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Classes for which you hold assigned theory or practical teaching responsibilities.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {classes.slice(0, 3).map((c) => {
          const count = students.filter(s => s.classId === c.id).length;
          return (
            <div key={c.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-gray-900">{c.name}</h3>
                  <p className="text-xs text-gray-500">Year {c.year} • Semester {c.semester}</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700">
                  CSE
                </span>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-xs space-y-1">
                <span className="text-gray-500 block">Class Coordinator:</span>
                <strong className="text-gray-900 block">{c.permanentCcStaffName}</strong>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <span className="text-xs text-gray-500">{count} Enrolled Students</span>
                <button
                  onClick={() => navigate('/staff/attendance')}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition flex items-center gap-1"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>Mark Attendance</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};


import React from 'react';
import { dbService } from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { GraduationCap, Calendar, Clock, MapPin, User } from 'lucide-react';

export const StudentExaminationsPage: React.FC = () => {
  const { user } = useAuth();
  const student = dbService
    .getStudents()
    .find(s => s.id === user?.id || s.regNo === user?.identifier);
  const classId = student?.classId || 'cls-3-cse-a';
  const exams = dbService.getExaminations(classId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-indigo-600" />
          <span>My Examination & Assessment Timetable</span>
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Schedule for Continuous Assessment Tests (CAT), Model Exams, and University Practical Evaluations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {exams.map((ex) => (
          <div key={ex.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-100">
                  {ex.examType.replace('_', ' ')}
                </span>
                <h3 className="text-base font-bold text-gray-900 mt-1">{ex.title}</h3>
                <p className="text-xs text-gray-500 font-medium">{ex.subjectCode} - {ex.subjectName}</p>
              </div>
              <span className="text-xs font-bold px-2 py-1 bg-gray-100 text-gray-700 rounded-lg">
                Hall Ticket OK
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 pt-2 border-t border-gray-100">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                <span className="font-medium font-mono">{ex.date}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                <span>{ex.startTime} - {ex.endTime}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                <span>{ex.venue}</span>
              </div>
              <div className="flex items-center gap-1.5 truncate">
                <User className="w-3.5 h-3.5 text-gray-400" />
                <span className="truncate">Invigilator: {ex.invigilatorStaffName}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


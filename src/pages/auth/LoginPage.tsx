import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { School, ShieldCheck, User, Lock, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, quickLoginAs, isLoading } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'STUDENT' | 'STAFF' | 'HOD'>('HOD');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!identifier) {
      setError('Please enter your Register Number or Staff ID.');
      return;
    }

    const res = await login(identifier, password);
    if (res.success) {
      if (identifier.toLowerCase().includes('hod')) {
        navigate('/hod/dashboard');
      } else if (identifier.toLowerCase().includes('staff') || identifier.includes('@college.edu')) {
        navigate('/staff/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    } else {
      setError(res.error || 'Authentication failed.');
    }
  };

  const handleQuickLogin = (role: 'HOD' | 'STAFF' | 'CC' | 'STUDENT') => {
    quickLoginAs(role);
    if (role === 'HOD') navigate('/hod/dashboard');
    else if (role === 'CC') navigate('/cc/dashboard');
    else if (role === 'STAFF') navigate('/staff/dashboard');
    else if (role === 'STUDENT') navigate('/student/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] flex flex-col justify-center py-6 sm:py-12 px-3 sm:px-6 lg:px-8 w-full max-w-full overflow-x-hidden">
      <div className="w-full max-w-md mx-auto">
        {/* College Seal Logo */}
        <div className="flex justify-center">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#111827] shadow-xl flex items-center justify-center border border-gray-800 text-white font-extrabold text-xl sm:text-2xl tracking-tighter">
            JEC
          </div>
        </div>
        <h2 className="mt-3 sm:mt-4 text-center text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
          Jaya Engineering College
        </h2>
        <p className="mt-1 text-center text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-indigo-600">
          Attendance & Academic Management System
        </p>
      </div>

      <div className="mt-6 sm:mt-8 w-full max-w-md mx-auto">
        <div className="bg-white py-6 sm:py-8 px-4 sm:px-10 shadow-xl rounded-2xl border border-gray-100">
          {/* Persona Tabs */}
          <div className="grid grid-cols-3 gap-1 bg-gray-100 p-1 rounded-xl mb-6 text-xs font-semibold text-gray-600">
            <button
              type="button"
              onClick={() => {
                setActiveTab('HOD');
                setIdentifier('HOD001');
              }}
              className={`py-2 rounded-lg text-center transition ${
                activeTab === 'HOD' ? 'bg-white text-indigo-600 shadow-sm' : 'hover:text-gray-900'
              }`}
            >
              HOD / Admin
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('STAFF');
                setIdentifier('STAFF001');
              }}
              className={`py-2 rounded-lg text-center transition ${
                activeTab === 'STAFF' ? 'bg-white text-indigo-600 shadow-sm' : 'hover:text-gray-900'
              }`}
            >
              Faculty / CC
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('STUDENT');
                setIdentifier('110824104031');
              }}
              className={`py-2 rounded-lg text-center transition ${
                activeTab === 'STUDENT' ? 'bg-white text-indigo-600 shadow-sm' : 'hover:text-gray-900'
              }`}
            >
              Student
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                {activeTab === 'STUDENT' ? 'Student Registration Number' : 'Staff ID / Institutional Email'}
              </label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    activeTab === 'STUDENT' ? 'e.g. 110824104031' :
                    activeTab === 'HOD' ? 'e.g. HOD001' : 'e.g. STAFF001'
                  }
                  className="block w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-gray-50 focus:bg-white transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-gray-700">Password</label>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); alert('Please contact HOD or Department Admin to reset your institutional credentials.'); }} className="text-[11px] text-indigo-600 hover:underline">
                  Forgot password?
                </a>
              </div>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="block w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 bg-gray-50 focus:bg-white transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition"
            >
              <span>{isLoading ? 'Verifying...' : 'Sign In to Portal'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Switcher Card */}
          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider text-center mb-3">
              One-Click Evaluation Logins
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleQuickLogin('HOD')}
                className="p-2 border border-gray-200 rounded-lg text-left hover:border-indigo-600 hover:bg-indigo-50/50 transition group"
              >
                <div className="font-semibold text-gray-800 group-hover:text-indigo-600">HOD Admin</div>
                <div className="text-[10px] text-gray-500">Dr. K. Ramesh</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('CC')}
                className="p-2 border border-gray-200 rounded-lg text-left hover:border-sky-600 hover:bg-sky-50/50 transition group"
              >
                <div className="font-semibold text-gray-800 group-hover:text-sky-600">Class Coord.</div>
                <div className="text-[10px] text-gray-500">Prof. Karthikeyan</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('STAFF')}
                className="p-2 border border-gray-200 rounded-lg text-left hover:border-emerald-600 hover:bg-emerald-50/50 transition group"
              >
                <div className="font-semibold text-gray-800 group-hover:text-emerald-600">Subject Staff</div>
                <div className="text-[10px] text-gray-500">Dr. P. Priya</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('STUDENT')}
                className="p-2 border border-gray-200 rounded-lg text-left hover:border-purple-600 hover:bg-purple-50/50 transition group"
              >
                <div className="font-semibold text-gray-800 group-hover:text-purple-600">Student Portal</div>
                <div className="text-[10px] text-gray-500">KARTHICK J (III A)</div>
              </button>
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-gray-400">
          College ERP Attendance & Academic Platform • Protected by Role Level Security
        </p>
      </div>
    </div>
  );
};


import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/db';
import { AlertCircle, CheckSquare, X, CheckCircle2, Users } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<'NONE' | 'FORGOT' | 'ACCESS' | 'DIRECTORY'>('NONE');
  const [modalSubmitted, setModalSubmitted] = useState(false);

  const hodAccounts = dbService.getStaff().filter(s => s.isHOD);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!identifier.trim()) {
      setError('Please enter your Principal ID, HOD ID, Staff ID, Register Number, or Email.');
      return;
    }

    const res = await login(identifier, password);
    if (res.success) {
      if (res.role === 'PRINCIPAL' || res.role === 'HOD') {
        navigate('/hod/dashboard');
      } else if (res.role === 'STAFF') {
        navigate('/staff/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    } else {
      setError(res.error || 'Authentication failed. Check your ID or password.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#1B2A23] grid grid-cols-1 lg:grid-cols-2 w-full">
      {/* LEFT CHALKBOARD PANEL */}
      <div className="bg-[#EFE9DC] p-6 sm:p-10 lg:p-14 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-[#E2DAC7]">
        <div className="w-full max-w-lg">
          <div className="bg-[#15362B] rounded-lg border-[10px] border-[#7C502B] shadow-xl relative overflow-hidden">
            <div className="p-7 sm:p-10 text-[#F4EFE4] space-y-6">
              <div>
                <h2 className="font-serif-display italic text-3xl sm:text-4xl font-semibold tracking-tight text-[#FAF6EC]">
                  Morning, staff room!
                </h2>
                <svg className="w-44 h-3 mt-1 text-[#E5A93C]" viewBox="0 0 180 12" fill="none">
                  <path
                    d="M2 7C20 2 38 11 58 6C78 1 96 10 116 5C136 1 154 9 178 4"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <p className="font-serif-display italic text-base sm:text-lg text-[#C9D6CE]">
                Today on the list:
              </p>

              <ul className="space-y-4 font-serif-display italic text-lg sm:text-xl text-[#F7F3E9]">
                <li className="flex items-start gap-3">
                  <CheckSquare className="w-5 h-5 mt-1 text-[#C9D6CE] flex-shrink-0" />
                  <span>Take today&apos;s attendance</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckSquare className="w-5 h-5 mt-1 text-[#C9D6CE] flex-shrink-0" />
                  <span>Consolidate period registers by class &amp; year</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckSquare className="w-5 h-5 mt-1 text-[#C9D6CE] flex-shrink-0" />
                  <span>Review HOD approvals &amp; timetables</span>
                </li>
              </ul>

              <div className="pt-8 sm:pt-12">
                <p className="font-serif-display italic text-sm sm:text-base text-[#C4D2CA]">
                  Sign in on the right to get started.
                </p>
              </div>
            </div>

            <div className="h-3 bg-[#653E1E] border-t border-[#8B5D36] px-6 flex items-center gap-3">
              <span className="w-7 h-1.5 rounded-full bg-[#F7F3E9] inline-block -mt-1.5" />
              <span className="w-9 h-1.5 rounded-full bg-[#C9BFA8] inline-block -mt-1.5" />
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIGN-IN PANEL */}
      <div className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-20 bg-[#FAF7F0]">
        <div className="w-full max-w-md mx-auto space-y-6">
          {/* Official Jaya Engineering College Crest & Title */}
          <div className="flex items-center gap-3.5">
            <img
              src="/jec-logo.jpg"
              alt="Jaya Engineering College"
              className="w-12 h-12 rounded-full object-contain bg-white border border-[#E5DFD0] p-0.5 flex-shrink-0"
            />
            <div>
              <span className="font-serif-display font-bold text-lg text-[#1B2A23] block leading-tight">
                Jaya Engineering College
              </span>
              <span className="text-xs text-[#647068]">
                Attendance &amp; Academic Portal
              </span>
            </div>
          </div>

          <div>
            <h1 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#1B2A23]">
              Welcome back.
            </h1>
            <p className="text-sm text-[#647068] mt-1">
              Sign in with your Staff ID, Student Register Number, or email.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#F9E4E2] border border-[#EBC0BC] text-[#9E2A2B] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1B2A23] mb-1.5">
                Staff ID, Register Number, or Email
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. PRIN001, HOD001, HOD_IT, STAFF001, or 110824104031"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD4C1] rounded-xl text-[#1B2A23] placeholder:text-[#98A19B] focus:outline-none focus:border-[#1A5E48]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1B2A23] mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD4C1] rounded-xl text-[#1B2A23] placeholder:text-[#98A19B] focus:outline-none focus:border-[#1A5E48]"
              />
              <p className="mt-2 text-xs text-[#647068]">
                Forgot password?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setModalSubmitted(false);
                    setModalMode('FORGOT');
                  }}
                  className="text-[#1A5E48] font-semibold underline underline-offset-2 hover:text-[#134A38]"
                >
                  Reset password
                </button>
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-xl bg-[#E5A93C] hover:bg-[#D69A2D] text-[#1B2A23] font-bold text-sm transition cursor-pointer disabled:opacity-60"
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#647068]">
            <span>
              New here?{' '}
              <button
                type="button"
                onClick={() => {
                  setModalSubmitted(false);
                  setModalMode('ACCESS');
                }}
                className="text-[#1A5E48] font-semibold underline underline-offset-2 hover:text-[#134A38]"
              >
                Ask for access
              </button>
            </span>

            <button
              type="button"
              onClick={() => setModalMode('DIRECTORY')}
              className="inline-flex items-center gap-1.5 text-[#1A5E48] font-semibold hover:text-[#134A38] underline underline-offset-2"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Principal &amp; HOD login IDs</span>
            </button>
          </div>
        </div>
      </div>

      {/* FORGOT PASSWORD / ASK FOR ACCESS / DIRECTORY MODAL */}
      {modalMode !== 'NONE' && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className={`bg-[#FAF7F0] border border-[#E5DFD0] rounded-2xl ${modalMode === 'DIRECTORY' ? 'max-w-2xl' : 'max-w-md'} w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl space-y-4`}>
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-xl font-bold text-[#1B2A23]">
                {modalMode === 'FORGOT'
                  ? 'Reset password'
                  : modalMode === 'DIRECTORY'
                  ? 'Principal & Department HOD Profiles'
                  : 'Ask for access'}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode('NONE')}
                className="p-1.5 rounded-lg text-[#647068] hover:bg-[#EFE9DC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalMode === 'DIRECTORY' ? (
              <div className="space-y-4 text-xs">
                <div className="p-3.5 rounded-xl bg-[#DCF0E6] border border-[#BBDCCB] flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#1A5E48]">
                      College Principal (All Departments Access)
                    </span>
                    <p className="font-bold text-sm text-[#1B2A23]">Dr. R. Natarajan</p>
                    <p className="font-mono text-[#536159]">ID: PRIN001 · principal@college.edu</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIdentifier('PRIN001');
                      setModalMode('NONE');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#1A5E48] text-white font-semibold hover:bg-[#134A38]"
                  >
                    Use ID
                  </button>
                </div>

                <div>
                  <p className="font-bold text-[#1B2A23] mb-2">
                    Department HOD Profiles ({hodAccounts.length} Departments — scoped to own dept)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
                    {hodAccounts.map(h => (
                      <div
                        key={h.id}
                        className="p-2.5 rounded-xl bg-white border border-[#E5DFD0] flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <span className="inline-block px-1.5 py-0.5 rounded bg-[#EFE9DC] text-[#15362B] font-bold text-[10px] mr-1.5">
                            {h.departmentCode}
                          </span>
                          <span className="font-bold text-[#1B2A23] truncate">{h.name}</span>
                          <p className="font-mono text-[11px] text-[#647068] truncate">
                            {h.staffId} · {h.email}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setIdentifier(h.staffId);
                            setModalMode('NONE');
                          }}
                          className="px-2.5 py-1 rounded-lg border border-[#DCD4C1] bg-[#FAF7F0] hover:bg-[#EFE9DC] font-semibold text-[#1B2A23] flex-shrink-0"
                        >
                          Select
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : modalSubmitted ? (
              <div className="p-4 rounded-xl bg-[#DCF0E6] border border-[#BBDCCB] text-[#1A5E48] text-xs flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-bold">Request submitted</p>
                  <p className="mt-0.5">
                    {modalMode === 'FORGOT'
                      ? 'Password reset instructions have been sent to your Department HOD.'
                      : 'Your access request has been queued for HOD approval.'}
                  </p>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setModalSubmitted(true);
                }}
                className="space-y-3 text-xs"
              >
                <p className="text-[#647068]">
                  {modalMode === 'FORGOT'
                    ? 'Enter your Staff ID, Register Number, or email.'
                    : 'Enter your details and your HOD will approve your Jaya Engineering College account.'}
                </p>
                <input
                  type="text"
                  required
                  placeholder={modalMode === 'FORGOT' ? 'Staff ID, Register No, or email' : 'Full Name & Staff / Register No'}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DCD4C1] rounded-xl text-sm"
                />
                {modalMode === 'ACCESS' && (
                  <input
                    type="email"
                    required
                    placeholder="Institutional email"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#DCD4C1] rounded-xl text-sm"
                  />
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalMode('NONE')}
                    className="px-4 py-2 rounded-xl border border-[#DCD4C1] bg-white text-[#1B2A23] font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#1A5E48] text-white font-semibold hover:bg-[#134A38]"
                  >
                    {modalMode === 'FORGOT' ? 'Send request' : 'Ask for access'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle, CheckSquare, X, CheckCircle2 } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, quickLoginAs, isLoading } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('HOD001');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'HOD' | 'STAFF' | 'STUDENT'>('HOD');
  const [modalMode, setModalMode] = useState<'NONE' | 'FORGOT' | 'ACCESS'>('NONE');
  const [modalSubmitted, setModalSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!identifier.trim()) {
      setError('Please enter your Employee ID, Register Number, or Email.');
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
      setError(res.error || 'Authentication failed. Check your ID or password.');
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
    <div className="min-h-screen bg-[#FAF7F0] text-[#1B2A23] grid grid-cols-1 lg:grid-cols-2 w-full">
      {/* LEFT CHALKBOARD PANEL (matches 26-Web-Login.png) */}
      <div className="bg-[#EFE9DC] p-6 sm:p-10 lg:p-14 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-[#E2DAC7]">
        <div className="w-full max-w-lg">
          <div className="bg-[#15362B] rounded-lg border-[10px] border-[#7C502B] shadow-xl relative overflow-hidden">
            <div className="p-7 sm:p-10 text-[#F4EFE4] space-y-6">
              <div>
                <h2 className="font-serif-display italic text-3xl sm:text-4xl font-semibold tracking-tight text-[#FAF6EC]">
                  Morning, staff room!
                </h2>
                {/* Golden chalk wave underline */}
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
                  <span>Consolidate period reports by class &amp; year</span>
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

            {/* Chalk tray & chalk sticks */}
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
          {/* Brand mark */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-[#E5A93C] inline-block" />
              <span className="font-serif-display font-bold text-lg text-[#1B2A23]">
                Campus ERP
              </span>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#EFE9DC] text-[#5B6860] border border-[#E2DAC7]">
              Jaya Engineering College
            </span>
          </div>

          <div>
            <h1 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#1B2A23]">
              Welcome back.
            </h1>
            <p className="text-sm text-[#647068] mt-1">
              Sign in to pick up where you left off.
            </p>
          </div>

          {/* Role selector pills */}
          <div className="flex items-center gap-2">
            {(
              [
                { id: 'HOD', label: 'HOD / Admin', sample: 'HOD001' },
                { id: 'STAFF', label: 'Faculty / CC', sample: 'STAFF001' },
                { id: 'STUDENT', label: 'Student', sample: '110824104031' },
              ] as const
            ).map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setIdentifier(tab.sample);
                  setError(null);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                  activeTab === tab.id
                    ? 'bg-[#15362B] text-white border-[#15362B]'
                    : 'bg-white text-[#536159] border-[#DDD5C4] hover:bg-[#EFE9DC]'
                }`}
              >
                {tab.label}
              </button>
            ))}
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
                {activeTab === 'STUDENT'
                  ? 'Register number or email'
                  : 'Employee ID or email'}
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={
                  activeTab === 'STUDENT'
                    ? 'e.g. 110824104031'
                    : activeTab === 'HOD'
                    ? 'e.g. HOD001'
                    : 'e.g. STAFF001'
                }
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
                Forgot it? It happens to everyone.{' '}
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

          <p className="text-xs text-[#647068]">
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
            </button>{' '}
            and your HOD will approve it.
          </p>

          {/* Evaluation Quick Logins */}
          <div className="pt-4 border-t border-[#E5DFD0]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A847D] mb-2.5">
              Quick Portal Switch (Demo Personas)
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleQuickLogin('HOD')}
                className="p-2.5 rounded-xl bg-white border border-[#E5DFD0] hover:border-[#1A5E48] hover:bg-[#EFE9DC]/50 text-left transition"
              >
                <div className="font-bold text-[#1B2A23]">HOD Admin</div>
                <div className="text-[11px] text-[#647068]">Dr. K. Ramesh</div>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('CC')}
                className="p-2.5 rounded-xl bg-white border border-[#E5DFD0] hover:border-[#1A5E48] hover:bg-[#EFE9DC]/50 text-left transition"
              >
                <div className="font-bold text-[#1B2A23]">Class Coordinator</div>
                <div className="text-[11px] text-[#647068]">Prof. Karthikeyan • III CSE A</div>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('STAFF')}
                className="p-2.5 rounded-xl bg-white border border-[#E5DFD0] hover:border-[#1A5E48] hover:bg-[#EFE9DC]/50 text-left transition"
              >
                <div className="font-bold text-[#1B2A23]">Subject Faculty</div>
                <div className="text-[11px] text-[#647068]">Dr. P. Priya</div>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('STUDENT')}
                className="p-2.5 rounded-xl bg-white border border-[#E5DFD0] hover:border-[#1A5E48] hover:bg-[#EFE9DC]/50 text-left transition"
              >
                <div className="font-bold text-[#1B2A23]">Student Portal</div>
                <div className="text-[11px] text-[#647068]">KARTHICK J • 110824104031</div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* FORGOT PASSWORD / ASK FOR ACCESS MODAL */}
      {modalMode !== 'NONE' && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-[#FAF7F0] border border-[#E5DFD0] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-xl font-bold text-[#1B2A23]">
                {modalMode === 'FORGOT' ? 'Reset password' : 'Ask for access'}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode('NONE')}
                className="p-1.5 rounded-lg text-[#647068] hover:bg-[#EFE9DC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalSubmitted ? (
              <div className="p-4 rounded-xl bg-[#DCF0E6] border border-[#BBDCCB] text-[#1A5E48] text-xs flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-bold">Request submitted</p>
                  <p className="mt-0.5">
                    {modalMode === 'FORGOT'
                      ? 'Password reset instructions have been routed to your Department HOD.'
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
                    ? 'Enter your Employee ID, Register Number, or institutional email.'
                    : 'Enter your details and your HOD will approve your Campus ERP account.'}
                </p>
                <input
                  type="text"
                  required
                  placeholder={modalMode === 'FORGOT' ? 'Employee ID or email' : 'Full Name & Employee / Register No'}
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

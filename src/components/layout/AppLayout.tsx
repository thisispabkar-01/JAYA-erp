import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dbService, getCollegeTodayDate } from '../../services/db';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Calendar,
  BookOpen,
  Clock,
  FileText,
  CheckSquare,
  Bell,
  LogOut,
  ChevronDown,
  ShieldCheck,
  Award,
  Settings,
  CheckCircle2,
  Layers,
  School,
  GraduationCap,
  Compass,
  Menu,
  X,
  Download,
  Building2,
} from 'lucide-react';

interface NavGroup {
  section: string;
  items: {
    label: string;
    path: string;
    icon: React.ComponentType<{ className?: string }>;
    highlight?: boolean;
  }[];
}

export const AppLayout: React.FC = () => {
  const { user, activeRole, switchActivePortal, logout, quickLoginAs } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);

  const notifications = user ? dbService.getNotifications(user.id) : [];
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkNotifRead = (id: string) => {
    dbService.markNotificationRead(id);
  };

  const handleMarkAllRead = () => {
    if (user) dbService.markAllNotificationsRead(user.id);
  };

  const hodGroups: NavGroup[] = [
    {
      section: 'Overview',
      items: [
        { label: 'Dashboard', path: '/hod/dashboard', icon: LayoutDashboard },
        { label: 'Live attendance', path: '/hod/attendance', icon: CheckSquare },
        { label: 'Attendance logs', path: '/hod/submissions', icon: Award, highlight: true },
      ],
    },
    {
      section: 'People and Places',
      items: [
        { label: 'Students & roster', path: '/hod/students', icon: Users },
        { label: 'Faculty directory', path: '/hod/staff', icon: UserCheck },
        { label: 'Classes & sections', path: '/hod/classes', icon: Building2 },
      ],
    },
    {
      section: 'Academics',
      items: [
        { label: 'Timetable & cover', path: '/hod/timetable', icon: Clock },
        { label: 'Subject catalog', path: '/hod/subjects', icon: BookOpen },
        { label: 'Holidays & calendar', path: '/hod/calendar', icon: Calendar },
        { label: 'Examinations', path: '/hod/examinations', icon: GraduationCap },
        { label: 'Practicals & labs', path: '/hod/practicals', icon: Layers },
      ],
    },
    {
      section: 'Operations',
      items: [
        { label: 'Class staff mapping', path: '/hod/class-staff', icon: School },
        { label: 'Staff leaves', path: '/hod/leaves', icon: Calendar },
        { label: 'Temp CC delegation', path: '/hod/cc-allocation', icon: UserCheck },
        { label: 'Reports & exports', path: '/hod/reports', icon: FileText },
      ],
    },
    {
      section: 'System',
      items: [
        { label: 'Audit log & security', path: '/hod/audit-logs', icon: ShieldCheck },
        { label: 'System settings', path: '/hod/settings', icon: Settings },
      ],
    },
  ];

  const staffGroups: NavGroup[] = [
    {
      section: 'Overview',
      items: [
        { label: 'Staff dashboard', path: '/staff/dashboard', icon: LayoutDashboard },
        { label: 'Take roll call', path: '/staff/attendance', icon: CheckSquare, highlight: true },
      ],
    },
    {
      section: 'Classes & History',
      items: [
        { label: 'My timetable', path: '/staff/timetable', icon: Clock },
        { label: 'Assigned classes', path: '/staff/classes', icon: School },
        { label: 'Attendance history', path: '/staff/history', icon: FileText },
        { label: 'Apply leave', path: '/staff/leaves', icon: Calendar },
      ],
    },
  ];

  const ccGroups: NavGroup[] = [
    {
      section: 'Overview',
      items: [
        { label: 'Class overview', path: '/cc/dashboard', icon: LayoutDashboard },
        { label: 'Consolidation desk', path: '/cc/consolidation', icon: Award, highlight: true },
      ],
    },
    {
      section: 'Records & HOD',
      items: [
        { label: 'Period register (P1–P6)', path: '/cc/class-attendance', icon: CheckSquare },
        { label: 'Submit to HOD', path: '/cc/submissions', icon: ShieldCheck },
        { label: 'Reports & exports', path: '/cc/reports', icon: FileText },
      ],
    },
  ];

  const studentGroups: NavGroup[] = [
    {
      section: 'Overview',
      items: [
        { label: 'Student portal', path: '/student/dashboard', icon: LayoutDashboard },
        { label: 'My attendance', path: '/student/attendance', icon: CheckSquare, highlight: true },
      ],
    },
    {
      section: 'Academics',
      items: [
        { label: 'Class timetable', path: '/student/timetable', icon: Clock },
        { label: 'Exam schedules', path: '/student/examinations', icon: GraduationCap },
        { label: 'Practical labs', path: '/student/practicals', icon: Layers },
        { label: 'Apply leave / OD', path: '/student/leaves', icon: Calendar },
      ],
    },
  ];

  const currentGroups =
    activeRole === 'HOD'
      ? hodGroups
      : activeRole === 'CC'
      ? ccGroups
      : activeRole === 'STAFF'
      ? staffGroups
      : studentGroups;

  const initials =
    user?.name
      ?.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w[0])
      .join('')
      .toUpperCase() || 'JE';

  const renderSidebarContent = (isMobile = false) => (
    <>
      {/* Brand Header */}
      <div className="px-5 pt-5 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <span className="w-2.5 h-2.5 rounded-full bg-[#E5A93C] flex-shrink-0" />
          <div className="overflow-hidden">
            <h1 className="font-serif-display text-base font-bold text-[#FAF7F0] tracking-tight truncate">
              Campus ERP
            </h1>
            <p className="text-[10px] text-[#8FA99E] truncate">Jaya Engineering College</p>
          </div>
        </div>
        {isMobile && (
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-1.5 text-[#A9BEB4] hover:text-white rounded-lg hover:bg-[#1E4336]"
            title="Close Menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Dual Duty Switcher for CC + Staff */}
      {user?.role === 'STAFF' && user?.isCC && (
        <div className="mx-3 mb-2 p-2.5 rounded-xl bg-[#102920] border border-[#234C3E]">
          <div className="text-[10px] font-bold text-[#8FA99E] uppercase tracking-wider mb-1.5 flex items-center justify-between">
            <span>Dual Duty</span>
            <span className="px-1.5 py-0.5 rounded bg-[#1E4739] text-[#E5A93C] font-mono text-[9px]">
              III CSE A
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1 bg-[#0B1E17] p-1 rounded-lg text-[11px]">
            <button
              onClick={() => {
                switchActivePortal('STAFF');
                navigate('/staff/dashboard');
                if (isMobile) setMobileMenuOpen(false);
              }}
              className={`py-1.5 px-2 rounded-md font-semibold transition ${
                activeRole === 'STAFF'
                  ? 'bg-[#244D3F] text-[#E5A93C]'
                  : 'text-[#9CB3A8] hover:text-white'
              }`}
            >
              Staff
            </button>
            <button
              onClick={() => {
                switchActivePortal('CC');
                navigate('/cc/dashboard');
                if (isMobile) setMobileMenuOpen(false);
              }}
              className={`py-1.5 px-2 rounded-md font-semibold transition ${
                activeRole === 'CC'
                  ? 'bg-[#244D3F] text-[#E5A93C]'
                  : 'text-[#9CB3A8] hover:text-white'
              }`}
            >
              Class Coord.
            </button>
          </div>
        </div>
      )}

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-5">
        {currentGroups.map(group => (
          <div key={group.section} className="space-y-1">
            <div className="px-3 text-[10px] font-bold text-[#7A968A] uppercase tracking-[0.12em]">
              {group.section}
            </div>
            {group.items.map(item => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.path);
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => {
                    if (isMobile) setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium transition-all relative ${
                    isActive
                      ? 'bg-[#244A3D] text-[#E5A93C] font-semibold'
                      : 'text-[#C8D6CE] hover:bg-[#1D4235] hover:text-white'
                  }`}
                >
                  {isActive && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#E5A93C]" />
                  )}
                  <Icon
                    className={`w-4 h-4 flex-shrink-0 ${
                      isActive ? 'text-[#E5A93C]' : 'text-[#8DA79B]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                  {item.highlight && !isActive && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#E5A93C]" />
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </div>

      {/* PWA Install Trigger */}
      <div className="px-3 pb-2 pt-2 border-t border-[#22473A]">
        <button
          onClick={() => {
            const event = (window as any).__pwaInstallPrompt;
            if (event) {
              event.prompt();
            } else {
              alert(
                'Campus ERP is PWA enabled! Use your browser Install icon or "Add to Home Screen".'
              );
            }
          }}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#102920] border border-[#234C3E] hover:border-[#E5A93C]/50 text-[#C8D6CE] hover:text-white transition text-xs"
        >
          <div className="flex items-center gap-2">
            <Download className="w-3.5 h-3.5 text-[#E5A93C]" />
            <span className="font-semibold text-[11px]">Install App</span>
          </div>
          <span className="px-1.5 py-0.5 rounded text-[9px] bg-[#1E4739] text-[#E5A93C] font-mono font-bold">
            PWA
          </span>
        </button>
      </div>

      {/* User Card & Sign Out */}
      <div className="p-3 border-t border-[#22473A] bg-[#112B22] flex items-center justify-between">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-8 h-8 rounded-full bg-[#244D3F] border border-[#356856] flex items-center justify-center font-bold text-xs text-[#FAF7F0] uppercase flex-shrink-0">
            {initials}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-[#FAF7F0] truncate">{user?.name}</p>
            <p className="text-[10px] text-[#8FA99E] font-mono truncate">{user?.identifier}</p>
          </div>
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/login');
            if (isMobile) setMobileMenuOpen(false);
          }}
          title="Sign Out"
          className="p-1.5 text-[#9CB3A8] hover:text-[#F4978E] hover:bg-[#1E4336] rounded-lg transition"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-[#FAF7F0] overflow-hidden w-full max-w-full">
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex md:w-64 bg-[#15362B] text-white flex-col flex-shrink-0 z-20 border-r border-[#22473A]">
        {renderSidebarContent(false)}
      </aside>

      {/* MOBILE DRAWER BACKDROP */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 backdrop-blur-xs md:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* MOBILE DRAWER */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-[#15362B] text-white flex flex-col shadow-2xl border-r border-[#22473A] transition-transform duration-300 ease-in-out md:hidden ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderSidebarContent(true)}
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0 w-full bg-[#FAF7F0]">
        {/* MINIMALIST CREAM TOPBAR */}
        <header className="h-14 sm:h-16 bg-[#FAF7F0] border-b border-[#E5DFD0] px-4 sm:px-8 flex items-center justify-between z-10 flex-shrink-0">
          <div className="flex items-center gap-3 overflow-hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 -ml-1 text-[#1B2A23] hover:bg-[#EFE9DC] rounded-lg md:hidden transition flex-shrink-0"
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="overflow-hidden">
              <div className="hidden sm:flex text-[11px] font-medium text-[#647068] items-center gap-2">
                <span>Asia/Kolkata (IST)</span>
                <span>•</span>
                <span className="font-semibold text-[#1A5E48]">{getCollegeTodayDate()}</span>
              </div>
              <p className="text-xs font-semibold text-[#1B2A23] truncate">
                <span className="sm:hidden font-bold text-[#15362B]">Campus ERP • JEC</span>
                <span className="hidden sm:inline">
                  Jaya Engineering College • Academic Year 2026–2027
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            {/* Persona Switcher */}
            <div className="relative">
              <button
                onClick={() => setShowRoleSwitcher(!showRoleSwitcher)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#DCD4C1] text-xs font-semibold text-[#1B2A23] bg-white hover:bg-[#EFE9DC] transition"
              >
                <Compass className="w-3.5 h-3.5 text-[#1A5E48] flex-shrink-0" />
                <span className="hidden sm:inline text-[#647068]">Role:</span>
                <span className="text-[#1A5E48]">{activeRole}</span>
                <ChevronDown className="w-3 h-3 text-[#647068]" />
              </button>

              {showRoleSwitcher && (
                <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-24px)] bg-white rounded-2xl shadow-xl border border-[#E5DFD0] py-2 z-50">
                  <div className="px-3.5 py-1.5 text-[10px] font-bold text-[#7A847D] uppercase tracking-wider">
                    Switch Active Persona
                  </div>
                  <button
                    onClick={() => {
                      quickLoginAs('HOD');
                      navigate('/hod/dashboard');
                      setShowRoleSwitcher(false);
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs hover:bg-[#FAF7F0] flex items-center justify-between text-[#1B2A23]"
                  >
                    <div>
                      <p className="font-semibold">Dr. K. Ramesh (HOD)</p>
                      <p className="text-[10px] text-[#647068]">Department Admin</p>
                    </div>
                    {activeRole === 'HOD' && <CheckCircle2 className="w-4 h-4 text-[#1A5E48]" />}
                  </button>
                  <button
                    onClick={() => {
                      quickLoginAs('CC');
                      navigate('/cc/dashboard');
                      setShowRoleSwitcher(false);
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs hover:bg-[#FAF7F0] flex items-center justify-between text-[#1B2A23]"
                  >
                    <div>
                      <p className="font-semibold">Prof. S. Karthikeyan (CC)</p>
                      <p className="text-[10px] text-[#647068]">Class Coordinator • III CSE A</p>
                    </div>
                    {activeRole === 'CC' && <CheckCircle2 className="w-4 h-4 text-[#1A5E48]" />}
                  </button>
                  <button
                    onClick={() => {
                      quickLoginAs('STAFF');
                      navigate('/staff/dashboard');
                      setShowRoleSwitcher(false);
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs hover:bg-[#FAF7F0] flex items-center justify-between text-[#1B2A23]"
                  >
                    <div>
                      <p className="font-semibold">Dr. P. Priya (Staff)</p>
                      <p className="text-[10px] text-[#647068]">Subject Faculty</p>
                    </div>
                    {activeRole === 'STAFF' && <CheckCircle2 className="w-4 h-4 text-[#1A5E48]" />}
                  </button>
                  <button
                    onClick={() => {
                      quickLoginAs('STUDENT');
                      navigate('/student/dashboard');
                      setShowRoleSwitcher(false);
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs hover:bg-[#FAF7F0] flex items-center justify-between text-[#1B2A23]"
                  >
                    <div>
                      <p className="font-semibold">KARTHICK J (Student)</p>
                      <p className="text-[10px] text-[#647068]">110824104031 • III CSE A</p>
                    </div>
                    {activeRole === 'STUDENT' && <CheckCircle2 className="w-4 h-4 text-[#1A5E48]" />}
                  </button>
                </div>
              )}
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="p-2 text-[#536159] hover:text-[#15362B] hover:bg-[#EFE9DC] rounded-full transition relative"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-[#9E2A2B] text-white rounded-full text-[9px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-72 sm:w-80 max-w-[calc(100vw-24px)] bg-white rounded-2xl shadow-xl border border-[#E5DFD0] z-50 overflow-hidden">
                  <div className="p-3 bg-[#FAF7F0] border-b border-[#E5DFD0] flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1B2A23]">
                      Notifications ({unreadCount} new)
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-[11px] text-[#1A5E48] hover:underline font-semibold"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#F0EBE0]">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-[#647068]">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.slice(0, 6).map(n => (
                        <div
                          key={n.id}
                          onClick={() => handleMarkNotifRead(n.id)}
                          className={`p-3 text-xs hover:bg-[#FAF7F0] cursor-pointer transition ${
                            !n.isRead ? 'bg-[#E6F2EC]/50' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold text-[#1B2A23]">{n.title}</span>
                            <span className="text-[10px] text-[#7A847D]">
                              {new Date(n.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <p className="text-[#536159] text-[11px] leading-relaxed">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Circular Green Initials Badge (matches 33-Super-admin-Dashboard.png) */}
            <div
              className="w-9 h-9 rounded-full bg-[#15362B] text-[#FAF7F0] flex items-center justify-center font-bold text-xs tracking-wide flex-shrink-0"
              title={`${user?.name} (${activeRole})`}
            >
              {initials}
            </div>
          </div>
        </header>

        {/* BODY OUTLET */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#FAF7F0] w-full max-w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

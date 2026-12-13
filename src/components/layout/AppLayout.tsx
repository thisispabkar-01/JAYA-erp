import React, { useEffect, useState } from 'react';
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
  ShieldCheck,
  Award,
  Settings,
  Layers,
  School,
  GraduationCap,
  Menu,
  X,
  Download,
  Building2,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  highlight?: boolean;
}

interface NavGroup {
  section: string;
  collapsible?: boolean;
  items: NavItem[];
}

function getCleanInitials(fullName?: string): string {
  if (!fullName) return 'JE';
  const salutations = new Set(['DR', 'PROF', 'MR', 'MRS', 'MS', 'SMT', 'SRI']);
  const tokens = fullName
    .replace(/\./g, ' ')
    .split(/\s+/)
    .map(t => t.trim())
    .filter(t => t.length > 0 && !salutations.has(t.toUpperCase()));

  if (tokens.length === 0) return 'JE';
  if (tokens.length === 1) return tokens[0].slice(0, 2).toUpperCase();
  return (tokens[0][0] + tokens[tokens.length - 1][0]).toUpperCase();
}

export const AppLayout: React.FC = () => {
  const { user, activeRole, switchActivePortal, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [, setNotifTick] = useState(0);

  const setupRoutes = [
    '/hod/staff',
    '/hod/classes',
    '/hod/class-staff',
    '/hod/cc-allocation',
    '/hod/subjects',
    '/hod/examinations',
    '/hod/practicals',
    '/hod/calendar',
    '/hod/reports',
    '/hod/audit-logs',
    '/hod/settings',
  ];
  const isOnSetupRoute = setupRoutes.some(r => location.pathname.startsWith(r));
  const [setupOpen, setSetupOpen] = useState(isOnSetupRoute);

  useEffect(() => {
    if (isOnSetupRoute) setSetupOpen(true);
  }, [isOnSetupRoute]);

  useEffect(() => {
    const onUpdate = () => setNotifTick(t => t + 1);
    window.addEventListener('erp-notifications-updated', onUpdate);
    return () => window.removeEventListener('erp-notifications-updated', onUpdate);
  }, []);

  const notifications = user ? dbService.getNotifications(user.id) : [];
  const unreadCount = notifications.length;

  const getNotificationTarget = (
    n: (typeof notifications)[number]
  ): { path: string; portal?: 'STAFF' | 'CC' } => {
    const titleLower = n.title.toLowerCase();
    const recId = n.relatedRecordId || '';

    if (user?.role === 'HOD' || user?.role === 'PRINCIPAL') {
      if (n.type === 'TIMETABLE') return { path: '/hod/timetable' };
      if (n.type === 'LEAVE') {
        const isStudentLeave = recId.startsWith('st-leave-') || titleLower.includes('student');
        return { path: isStudentLeave ? '/hod/leaves?tab=student' : '/hod/leaves' };
      }
      if (n.type === 'SUBMISSION' || n.type === 'APPROVAL') return { path: '/hod/submissions' };
      if (n.type === 'EXAM') return { path: '/hod/examinations' };
      if (titleLower.includes('temporary')) return { path: '/hod/cc-allocation' };
      if (titleLower.includes('coordinator')) return { path: '/hod/class-staff' };
      return { path: '/hod/dashboard' };
    }

    if (user?.role === 'STAFF') {
      if (n.type === 'TIMETABLE') return { path: '/staff/timetable', portal: 'STAFF' };
      if (n.type === 'LEAVE') {
        const isStudentLeave = recId.startsWith('st-leave-') || titleLower.includes('student');
        if (isStudentLeave && user.isCC) {
          return { path: '/cc/submissions', portal: 'CC' };
        }
        return { path: '/staff/history?tab=leaves', portal: 'STAFF' };
      }
      if (n.type === 'SUBMISSION') {
        return user.isCC
          ? { path: '/cc/consolidation', portal: 'CC' }
          : { path: '/staff/history', portal: 'STAFF' };
      }
      if (n.type === 'APPROVAL') {
        return user.isCC
          ? { path: '/cc/submissions', portal: 'CC' }
          : { path: '/staff/dashboard', portal: 'STAFF' };
      }
      if (n.type === 'SYSTEM' && (titleLower.includes('coordinator') || titleLower.includes('cc'))) {
        return user.isCC
          ? { path: '/cc/consolidation', portal: 'CC' }
          : { path: '/staff/dashboard', portal: 'STAFF' };
      }
      return { path: '/staff/dashboard', portal: 'STAFF' };
    }

    if (n.type === 'TIMETABLE') return { path: '/student/timetable' };
    if (n.type === 'LEAVE' || n.type === 'APPROVAL') return { path: '/student/leaves' };
    if (n.type === 'EXAM') return { path: '/student/examinations' };
    if (n.type === 'SUBMISSION') return { path: '/student/attendance' };
    return { path: '/student/dashboard' };
  };

  const handleNotificationClick = (n: (typeof notifications)[number]) => {
    dbService.dismissNotification(n.id);
    setNotifTick(t => t + 1);
    setShowNotifMenu(false);

    const target = getNotificationTarget(n);
    if (target.portal && user?.role === 'STAFF') {
      switchActivePortal(target.portal);
    }
    navigate(target.path);
  };

  const handleDismissNotification = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    dbService.dismissNotification(id);
    setNotifTick(t => t + 1);
  };

  const handleMarkAllRead = () => {
    if (user) {
      dbService.markAllNotificationsRead(user.id);
      setNotifTick(t => t + 1);
      setShowNotifMenu(false);
    }
  };

  // Simplified UCD Navigation Architecture
  const hodGroups: NavGroup[] = [
    {
      section: 'Daily Operations',
      items: [
        { label: 'Overview', path: '/hod/dashboard', icon: LayoutDashboard },
        { label: 'CC Approvals', path: '/hod/submissions', icon: Award, highlight: true },
        { label: 'Leave Requests', path: '/hod/leaves', icon: Calendar },
        { label: 'Live Attendance', path: '/hod/attendance', icon: CheckSquare },
        { label: 'Timetable & Cover', path: '/hod/timetable', icon: Clock },
        { label: 'Students & Roster', path: '/hod/students', icon: Users },
      ],
    },
    {
      section: 'Academic Setup',
      collapsible: true,
      items: [
        { label: user?.role === 'PRINCIPAL' ? 'Faculty & HOD' : 'Faculty Directory', path: '/hod/staff', icon: UserCheck },
        { label: user?.role === 'PRINCIPAL' ? 'Departments & Classes' : 'Classes & Sections', path: '/hod/classes', icon: Building2 },
        { label: 'Class Staff Mapping', path: '/hod/class-staff', icon: School },
        { label: 'Temp CC Delegation', path: '/hod/cc-allocation', icon: UserCheck },
        { label: 'Subject Catalog', path: '/hod/subjects', icon: BookOpen },
        { label: 'Examinations', path: '/hod/examinations', icon: GraduationCap },
        { label: 'Practicals & Labs', path: '/hod/practicals', icon: Layers },
        { label: 'Holidays & Calendar', path: '/hod/calendar', icon: Calendar },
        { label: 'Reports & Exports', path: '/hod/reports', icon: FileText },
        { label: 'Audit Logs', path: '/hod/audit-logs', icon: ShieldCheck },
        { label: 'Settings', path: '/hod/settings', icon: Settings },
      ],
    },
  ];

  const staffGroups: NavGroup[] = [
    {
      section: 'Faculty Workspace',
      items: [
        { label: 'Today', path: '/staff/dashboard', icon: LayoutDashboard },
        { label: 'Roll Call', path: '/staff/attendance', icon: CheckSquare, highlight: true },
        { label: 'History & Leave', path: '/staff/history', icon: FileText },
      ],
    },
  ];

  const ccGroups: NavGroup[] = [
    {
      section: 'Class Coordinator',
      items: [
        { label: 'Daily Class Desk', path: '/cc/consolidation', icon: Award, highlight: true },
        { label: 'Leaves & Exports', path: '/cc/submissions', icon: ShieldCheck },
      ],
    },
  ];

  const studentGroups: NavGroup[] = [
    {
      section: 'Student Portal',
      items: [
        { label: 'Overview', path: '/student/dashboard', icon: LayoutDashboard },
        { label: 'My Attendance', path: '/student/attendance', icon: CheckSquare, highlight: true },
        { label: 'Timetable', path: '/student/timetable', icon: Clock },
        { label: 'Exams & Labs', path: '/student/examinations', icon: GraduationCap },
        { label: 'Apply Leave / OD', path: '/student/leaves', icon: Calendar },
      ],
    },
  ];

  const currentGroups =
    activeRole === 'HOD' || activeRole === 'PRINCIPAL'
      ? hodGroups
      : activeRole === 'CC'
      ? ccGroups
      : activeRole === 'STAFF'
      ? staffGroups
      : studentGroups;

  const activeCcClass = user?.activeCcClassId ? dbService.getClassById(user.activeCcClassId) : undefined;
  const roleBadgeLabel =
    activeRole === 'PRINCIPAL'
      ? 'Principal · All Departments'
      : activeRole === 'HOD'
      ? `HOD · ${user?.departmentCode || 'DEPT'}`
      : activeRole === 'CC'
      ? `Class Coord · ${activeCcClass?.name || user?.departmentCode || ''}`
      : activeRole === 'STAFF'
      ? `Faculty · ${user?.departmentCode || ''}`
      : `Student · ${user?.departmentCode || ''}`;

  const initials = getCleanInitials(user?.name);

  const renderSidebarContent = (isMobile = false) => (
    <>
      <div className="px-4 pt-5 pb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 overflow-hidden">
          <img
            src="/jec-logo.jpg"
            alt="Jaya Engineering College"
            className="w-10 h-10 rounded-full object-contain bg-white p-0.5 flex-shrink-0 border border-[#2C5B4B]"
          />
          <div className="overflow-hidden">
            <h1 className="font-serif-display text-sm font-bold text-[#FAF7F0] tracking-tight leading-snug">
              Jaya Engineering College
            </h1>
            <p className="text-[10px] text-[#8FA99E] truncate">Academic ERP</p>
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

      {/* Dual Duty Switcher for Staff Members who are also Class Coordinators */}
      {user?.role === 'STAFF' && user?.isCC && (
        <div className="mx-3 mb-2 p-2.5 rounded-xl bg-[#102920] border border-[#234C3E]">
          <div className="text-[10px] font-bold text-[#8FA99E] uppercase tracking-wider mb-1.5 flex items-center justify-between">
            <span>Role Duty</span>
            <span className="px-1.5 py-0.5 rounded bg-[#1E4739] text-[#E5A93C] font-mono text-[9px]">
              {activeCcClass?.name || user.departmentCode}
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
                navigate('/cc/consolidation');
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
        {currentGroups.map(group => {
          const isCollapsed = group.collapsible && !setupOpen;
          return (
            <div key={group.section} className="space-y-1">
              {group.collapsible ? (
                <button
                  type="button"
                  onClick={() => setSetupOpen(o => !o)}
                  className="w-full px-3 py-1.5 flex items-center justify-between text-[10px] font-bold text-[#8FA99E] hover:text-[#FAF7F0] uppercase tracking-[0.12em] rounded-lg hover:bg-[#1D4235] transition"
                >
                  <span>{group.section}</span>
                  {setupOpen ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                </button>
              ) : (
                <div className="px-3 text-[10px] font-bold text-[#7A968A] uppercase tracking-[0.12em]">
                  {group.section}
                </div>
              )}

              {!isCollapsed &&
                group.items.map(item => {
                  const Icon = item.icon;
                  const isActive =
                    location.pathname === item.path ||
                    (item.path === '/cc/consolidation' &&
                      (location.pathname === '/cc/dashboard' ||
                        location.pathname === '/cc/class-attendance')) ||
                    (item.path === '/cc/submissions' && location.pathname === '/cc/reports') ||
                    (item.path === '/staff/history' && location.pathname === '/staff/leaves');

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
          );
        })}
      </div>

      {/* Install App */}
      <div className="px-3 pb-2 pt-2 border-t border-[#22473A]">
        <button
          onClick={() => {
            const event = (window as any).__pwaInstallPrompt;
            if (event) {
              event.prompt();
            } else {
              alert(
                'Use your browser Install icon or "Add to Home Screen" to install Jaya Engineering College ERP.'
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
            App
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
      {/* DESKTOP SIDEBAR (lg+ only so tablets get full content width) */}
      <aside className="hidden lg:flex lg:w-64 bg-[#15362B] text-white flex-col flex-shrink-0 z-20 border-r border-[#22473A]">
        {renderSidebarContent(false)}
      </aside>

      {/* MOBILE & TABLET DRAWER BACKDROP */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* MOBILE & TABLET DRAWER */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-[#15362B] text-white flex flex-col shadow-2xl border-r border-[#22473A] transition-transform duration-300 ease-in-out lg:hidden ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderSidebarContent(true)}
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0 w-full bg-[#FAF7F0]">
        {/* CLEAN CREAM TOPBAR */}
        <header className="h-14 sm:h-16 bg-[#FAF7F0] border-b border-[#E5DFD0] px-4 sm:px-6 flex items-center justify-between gap-3 z-10 flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 -ml-1 text-[#1B2A23] hover:bg-[#EFE9DC] rounded-lg lg:hidden transition flex-shrink-0"
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#1B2A23] truncate">
                Jaya Engineering College
                <span className="hidden sm:inline text-[#647068] font-normal">
                  {' '}
                  · {getCollegeTodayDate()} (IST)
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-shrink-0">
            {/* Single Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className={`p-2 rounded-full transition relative ${
                  unreadCount > 0
                    ? 'bg-[#FAF0D4] text-[#945F00] hover:bg-[#F4E3B2]'
                    : 'text-[#536159] hover:text-[#15362B] hover:bg-[#EFE9DC]'
                }`}
                title={unreadCount > 0 ? `${unreadCount} notification(s)` : 'Notifications'}
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#9E2A2B] text-white rounded-full text-[9px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-72 sm:w-80 max-w-[calc(100vw-24px)] bg-white rounded-2xl shadow-xl border border-[#E5DFD0] z-50 overflow-hidden">
                  <div className="p-3 bg-[#FAF7F0] border-b border-[#E5DFD0] flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1B2A23]">
                      Notifications ({unreadCount})
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-[11px] text-[#1A5E48] hover:underline font-semibold"
                      >
                        Dismiss all
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#F0EBE0]">
                    {notifications.length === 0 ? (
                      <div className="p-5 text-center text-xs text-[#647068]">
                        All caught up — no unopened notifications.
                      </div>
                    ) : (
                      notifications.slice(0, 10).map(n => (
                        <div
                          key={n.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => handleNotificationClick(n)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') handleNotificationClick(n);
                          }}
                          className="w-full text-left p-3 text-xs bg-[#E6F2EC]/45 border-l-4 border-[#1A5E48] hover:bg-[#DCF0E6]/70 cursor-pointer transition"
                        >
                          <div className="flex items-start justify-between mb-1 gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="w-2 h-2 rounded-full bg-[#9E2A2B] flex-shrink-0" />
                              <span className="font-semibold text-[#1B2A23] truncate">{n.title}</span>
                            </div>
                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              <span className="text-[10px] text-[#7A847D]">
                                {new Date(n.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => handleDismissNotification(e, n.id)}
                                className="p-0.5 rounded text-[#7A847D] hover:text-[#9E2A2B] hover:bg-white/70"
                                title="Dismiss notification"
                                aria-label="Dismiss notification"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <p className="text-[#536159] text-[11px] leading-relaxed">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Active User Badge */}
            <div className="hidden sm:block text-right">
              <p className="text-xs font-semibold text-[#1B2A23] leading-tight">{user?.name}</p>
              <p className="text-[10px] text-[#647068]">{roleBadgeLabel}</p>
            </div>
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

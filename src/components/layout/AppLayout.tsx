import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dbService, getCollegeTodayDate } from '../../services/db';
import { 
  LayoutDashboard, Users, UserCheck, Calendar, BookOpen, Clock, 
  FileText, CheckSquare, Bell, LogOut, ChevronDown, ChevronRight, 
  ShieldCheck, AlertCircle, Award, Settings, CheckCircle2, 
  Layers, School, GraduationCap, Compass, HelpCircle, Eye,
  Menu, X, Download
} from 'lucide-react';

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

  // Navigation Links based on Active Role
  const hodNavItems = [
    { label: 'Dashboard', path: '/hod/dashboard', icon: LayoutDashboard },
    { label: 'Attendance Monitor', path: '/hod/attendance', icon: CheckSquare },
    { label: 'CC Daily Submissions', path: '/hod/submissions', icon: Award, highlight: true },
    { label: 'Master Timetable', path: '/hod/timetable', icon: Clock },
    { label: 'Class Staff Allocation', path: '/hod/class-staff', icon: UserCheck, highlight: true },
    { label: 'Staff Leave Mgmt', path: '/hod/leaves', icon: Calendar },
    { label: 'Temporary CC Allocation', path: '/hod/cc-allocation', icon: UserCheck },
    { label: 'Examinations', path: '/hod/examinations', icon: GraduationCap },
    { label: 'Practicals & Labs', path: '/hod/practicals', icon: Layers },
    { label: 'Academic Calendar', path: '/hod/calendar', icon: Calendar },
    { label: 'Student Directory', path: '/hod/students', icon: Users },
    { label: 'Faculty Directory', path: '/hod/staff', icon: Users },
    { label: 'Classes & Sections', path: '/hod/classes', icon: School },
    { label: 'Subject Catalog', path: '/hod/subjects', icon: BookOpen },
    { label: 'Department Reports', path: '/hod/reports', icon: FileText },
    { label: 'Security & Audit Logs', path: '/hod/audit-logs', icon: ShieldCheck },
    { label: 'System Settings', path: '/hod/settings', icon: Settings },
  ];

  const staffNavItems = [
    { label: 'Staff Dashboard', path: '/staff/dashboard', icon: LayoutDashboard },
    { label: 'Mark Attendance', path: '/staff/attendance', icon: CheckSquare, highlight: true },
    { label: 'My Timetable', path: '/staff/timetable', icon: Clock },
    { label: 'Assigned Classes', path: '/staff/classes', icon: School },
    { label: 'Attendance History', path: '/staff/history', icon: FileText },
    { label: 'Apply Leave', path: '/staff/leaves', icon: Calendar },
  ];

  const ccNavItems = [
    { label: 'CC Dashboard', path: '/cc/dashboard', icon: LayoutDashboard },
    { label: 'Consolidation Status', path: '/cc/consolidation', icon: Award, highlight: true },
    { label: 'Period Register (P1-P6)', path: '/cc/class-attendance', icon: CheckSquare },
    { label: 'Submit to HOD', path: '/cc/submissions', icon: ShieldCheck },
    { label: 'Reports & Downloads', path: '/cc/reports', icon: FileText },
  ];

  const studentNavItems = [
    { label: 'Student Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { label: 'My Attendance', path: '/student/attendance', icon: CheckSquare, highlight: true },
    { label: 'Class Timetable', path: '/student/timetable', icon: Clock },
    { label: 'Exam Schedules', path: '/student/examinations', icon: GraduationCap },
    { label: 'Practical Labs', path: '/student/practicals', icon: Layers },
    { label: 'Apply Leave / OD', path: '/student/leaves', icon: Calendar },
  ];

  const currentNavItems = 
    activeRole === 'HOD' ? hodNavItems :
    activeRole === 'CC' ? ccNavItems :
    activeRole === 'STAFF' ? staffNavItems :
    studentNavItems;

  const renderSidebarContent = (isMobile = false) => (
    <>
      {/* College Logo / Header */}
      <div className="p-4 border-b border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center font-bold text-white shadow-md text-lg flex-shrink-0">
            JEC
          </div>
          <div className="overflow-hidden">
            <h1 className="text-sm font-bold tracking-tight text-white uppercase truncate">Jaya Engg College</h1>
            <p className="text-[11px] font-medium text-indigo-400 truncate">Dept of CSE • ERP</p>
          </div>
        </div>
        {isMobile && (
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800"
            title="Close Menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* CC Portal Toggle for Staff Members */}
      {user?.role === 'STAFF' && user?.isCC && (
        <div className="p-3 bg-gray-900/80 border-b border-gray-800">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
            <span>Dual Duty Assigned</span>
            <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-400 font-mono">III CSE A</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 bg-gray-950 p-1 rounded-lg border border-gray-800 text-xs">
            <button
              onClick={() => {
                switchActivePortal('STAFF');
                navigate('/staff/dashboard');
                if (isMobile) setMobileMenuOpen(false);
              }}
              className={`py-1.5 px-2 rounded font-medium text-center transition ${
                activeRole === 'STAFF' 
                  ? 'bg-indigo-600 text-white shadow' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Subject Staff
            </button>
            <button
              onClick={() => {
                switchActivePortal('CC');
                navigate('/cc/dashboard');
                if (isMobile) setMobileMenuOpen(false);
              }}
              className={`py-1.5 px-2 rounded font-medium text-center transition ${
                activeRole === 'CC' 
                  ? 'bg-sky-600 text-white shadow' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Class Coord.
            </button>
          </div>
        </div>
      )}

      {/* Navigation Items */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
          {activeRole === 'HOD' ? 'Department Administration' :
           activeRole === 'CC' ? 'Class Coordination Portal' :
           activeRole === 'STAFF' ? 'Subject Faculty Portal' : 'Student Academic Portal'}
        </div>

        {currentNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname.startsWith(item.path);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => {
                if (isMobile) setMobileMenuOpen(false);
              }}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-gray-300 hover:bg-gray-800/80 hover:text-white'
              } ${item.highlight && !isActive ? 'border-l-2 border-indigo-400' : ''}`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-gray-400'}`} />
              <span className="truncate">{item.label}</span>
              {item.highlight && (
                <span className="ml-auto w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* PWA App Install Button */}
      <div className="px-3 pb-2 pt-1 border-t border-gray-800">
        <button
          onClick={() => {
            const event = (window as any).__pwaInstallPrompt;
            if (event) {
              event.prompt();
            } else {
              alert('JEC ERP is PWA enabled! In your browser, tap the Install icon in the address bar or "Add to Home Screen" in your browser menu.');
            }
          }}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-gray-900 border border-gray-800 hover:border-indigo-500/50 text-gray-300 hover:text-white transition group text-xs shadow-xs"
        >
          <div className="flex items-center gap-2">
            <Download className="w-3.5 h-3.5 text-indigo-400 group-hover:animate-bounce" />
            <span className="font-semibold text-[11px]">Install Mobile App</span>
          </div>
          <span className="px-1.5 py-0.2 rounded text-[9px] bg-indigo-500/20 text-indigo-300 font-mono font-bold">PWA</span>
        </button>
      </div>

      {/* User Card & Logout */}
      <div className="p-3 border-t border-gray-800 bg-gray-900/60 flex items-center justify-between">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-xs text-white uppercase flex-shrink-0">
            {user?.name?.slice(0, 2) || 'US'}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
            <p className="text-[10px] text-gray-400 font-mono truncate">{user?.identifier}</p>
          </div>
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/login');
            if (isMobile) setMobileMenuOpen(false);
          }}
          title="Sign Out"
          className="p-1.5 text-gray-400 hover:text-rose-400 hover:bg-gray-800 rounded-lg transition"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-[#F7F8FC] overflow-hidden w-full max-w-full">
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex md:w-64 bg-[#111827] text-white flex-col flex-shrink-0 z-20 shadow-xl border-r border-gray-800">
        {renderSidebarContent(false)}
      </aside>

      {/* MOBILE DRAWER BACKDROP */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 backdrop-blur-xs md:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* MOBILE DRAWER */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-[#111827] text-white flex flex-col shadow-2xl border-r border-gray-800 transition-transform duration-300 ease-in-out md:hidden ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderSidebarContent(true)}
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0 w-full">
        {/* TOPBAR */}
        <header className="h-14 sm:h-16 bg-white border-b border-gray-200 px-3 sm:px-6 flex items-center justify-between z-10 flex-shrink-0">
          <div className="flex items-center gap-2 sm:gap-4 overflow-hidden">
            {/* Hamburger button for mobile */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 -ml-1 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg md:hidden transition flex-shrink-0"
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="overflow-hidden">
              <div className="hidden sm:flex text-xs font-medium text-gray-500 items-center gap-2">
                <span>Timezone: <strong className="text-gray-700">Asia/Kolkata (IST)</strong></span>
                <span>•</span>
                <span>Date: <strong className="text-indigo-600">{getCollegeTodayDate()}</strong></span>
              </div>
              <h2 className="text-xs sm:text-sm font-bold text-gray-800 truncate">
                <span className="sm:hidden font-extrabold text-indigo-700">JEC • Dept of CSE</span>
                <span className="hidden sm:inline">Department of Computer Science & Engineering</span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
            {/* Quick Persona Switcher for Evaluation */}
            <div className="relative">
              <button
                onClick={() => setShowRoleSwitcher(!showRoleSwitcher)}
                className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 transition shadow-xs"
              >
                <Compass className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
                <span className="hidden sm:inline">Switch: </span>
                <strong className="text-indigo-700">{activeRole}</strong>
                <ChevronDown className="w-3 h-3 text-gray-400" />
              </button>

              {showRoleSwitcher && (
                <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-24px)] bg-white rounded-xl shadow-2xl border border-gray-200 py-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Instant Persona Switch
                  </div>
                  <button
                    onClick={() => {
                      quickLoginAs('HOD');
                      navigate('/hod/dashboard');
                      setShowRoleSwitcher(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-indigo-50 flex items-center justify-between text-gray-700"
                  >
                    <div>
                      <p className="font-semibold text-gray-900">Dr. K. Ramesh (HOD)</p>
                      <p className="text-[10px] text-gray-500">Department Admin</p>
                    </div>
                    {activeRole === 'HOD' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                  </button>
                  <button
                    onClick={() => {
                      quickLoginAs('CC');
                      navigate('/cc/dashboard');
                      setShowRoleSwitcher(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-sky-50 flex items-center justify-between text-gray-700"
                  >
                    <div>
                      <p className="font-semibold text-gray-900">Prof. S. Karthikeyan (CC)</p>
                      <p className="text-[10px] text-gray-500">Class Coordinator (III CSE A)</p>
                    </div>
                    {activeRole === 'CC' && <CheckCircle2 className="w-4 h-4 text-sky-600" />}
                  </button>
                  <button
                    onClick={() => {
                      quickLoginAs('STAFF');
                      navigate('/staff/dashboard');
                      setShowRoleSwitcher(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-emerald-50 flex items-center justify-between text-gray-700"
                  >
                    <div>
                      <p className="font-semibold text-gray-900">Dr. P. Priya (Staff)</p>
                      <p className="text-[10px] text-gray-500">Subject Faculty (DBMS/Crypto)</p>
                    </div>
                    {activeRole === 'STAFF' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  </button>
                  <button
                    onClick={() => {
                      quickLoginAs('STUDENT');
                      navigate('/student/dashboard');
                      setShowRoleSwitcher(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-purple-50 flex items-center justify-between text-gray-700"
                  >
                    <div>
                      <p className="font-semibold text-gray-900">KARTHICK J (Student)</p>
                      <p className="text-[10px] text-gray-500">Reg: 110824104031 (III CSE A)</p>
                    </div>
                    {activeRole === 'STUDENT' && <CheckCircle2 className="w-4 h-4 text-purple-600" />}
                  </button>
                </div>
              )}
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-gray-100 rounded-lg transition relative"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-72 sm:w-80 max-w-[calc(100vw-24px)] bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden animate-in fade-in zoom-in-95">
                  <div className="p-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-800">Notifications ({unreadCount} new)</span>
                    {unreadCount > 0 && (
                      <button 
                        onClick={handleMarkAllRead} 
                        className="text-[11px] text-indigo-600 hover:underline font-medium"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-gray-100">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-gray-400">No notifications yet.</div>
                    ) : (
                      notifications.slice(0, 6).map(n => (
                        <div 
                          key={n.id} 
                          onClick={() => handleMarkNotifRead(n.id)}
                          className={`p-3 text-xs hover:bg-gray-50 cursor-pointer transition ${!n.isRead ? 'bg-indigo-50/40' : ''}`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold text-gray-800">{n.title}</span>
                            <span className="text-[10px] text-gray-400">
                              {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-gray-600 text-[11px] leading-relaxed">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Current Active User Pill (Hidden on tiny screens to save space) */}
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-gray-200">
              <div className="text-right">
                <p className="text-xs font-bold text-gray-900 leading-tight">{user?.name}</p>
                <span className="inline-block px-1.5 py-0.2 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                  {activeRole}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* BODY OUTLET WITH PROPER MOBILE PADDING */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6 bg-[#F7F8FC] w-full max-w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

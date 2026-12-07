import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppLayout } from './components/layout/AppLayout';

// Public Pages
import { LoginPage } from './pages/auth/LoginPage';

// HOD Pages
import { HodDashboardPage } from './pages/hod/HodDashboardPage';
import { SubmissionsReviewPage } from './pages/hod/SubmissionsReviewPage';
import { TimetableManagementPage } from './pages/hod/TimetableManagementPage';
import { ClassStaffAllocationPage } from './pages/hod/ClassStaffAllocationPage';
import { StaffLeaveManagementPage } from './pages/hod/StaffLeaveManagementPage';
import { TemporaryCCAllocationPage } from './pages/hod/TemporaryCCAllocationPage';
import { AttendanceMonitoringPage } from './pages/hod/AttendanceMonitoringPage';
import { ExaminationsPage } from './pages/hod/ExaminationsPage';
import { PracticalsPage } from './pages/hod/PracticalsPage';
import { AcademicCalendarPage } from './pages/hod/AcademicCalendarPage';
import { StudentsPage } from './pages/hod/StudentsPage';
import { StaffPage } from './pages/hod/StaffPage';
import { ClassesPage } from './pages/hod/ClassesPage';
import { SubjectsPage } from './pages/hod/SubjectsPage';
import { ReportsPage } from './pages/hod/ReportsPage';
import { AuditLogsPage } from './pages/hod/AuditLogsPage';
import { SettingsPage } from './pages/hod/SettingsPage';

// Staff Pages
import { StaffDashboardPage } from './pages/staff/StaffDashboardPage';
import { MarkAttendancePage } from './pages/staff/MarkAttendancePage';
import { StaffTimetablePage } from './pages/staff/StaffTimetablePage';
import { StaffClassesPage } from './pages/staff/StaffClassesPage';
import { StaffAttendanceHistoryPage } from './pages/staff/StaffAttendanceHistoryPage';
import { StaffLeavesPage } from './pages/staff/StaffLeavesPage';

// CC Pages
import { CcDashboardPage } from './pages/cc/CcDashboardPage';
import { CcConsolidationPage } from './pages/cc/CcConsolidationPage';
import { CcClassAttendancePage } from './pages/cc/CcClassAttendancePage';
import { CcSubmissionsPage } from './pages/cc/CcSubmissionsPage';
import { CcReportsPage } from './pages/cc/CcReportsPage';

// Student Pages
import { StudentDashboardPage } from './pages/student/StudentDashboardPage';
import { StudentAttendancePage } from './pages/student/StudentAttendancePage';
import { StudentTimetablePage } from './pages/student/StudentTimetablePage';
import { StudentExaminationsPage } from './pages/student/StudentExaminationsPage';
import { StudentPracticalsPage } from './pages/student/StudentPracticalsPage';
import { StudentLeavesPage } from './pages/student/StudentLeavesPage';
import { PwaInstallPrompt } from './components/common/PwaInstallPrompt';

// Protected Route Guard
const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({ children, allowedRoles }) => {
  const { isAuthenticated, activeRole } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(activeRole)) {
    // If active role is not in allowed, route to active dashboard
    if (activeRole === 'PRINCIPAL' || activeRole === 'HOD') return <Navigate to="/hod/dashboard" replace />;
    if (activeRole === 'CC') return <Navigate to="/cc/dashboard" replace />;
    if (activeRole === 'STAFF') return <Navigate to="/staff/dashboard" replace />;
    return <Navigate to="/student/dashboard" replace />;
  }

  return <>{children}</>;
};

// Root index redirect
const RootRedirect: React.FC = () => {
  const { isAuthenticated, activeRole } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (activeRole === 'PRINCIPAL' || activeRole === 'HOD') return <Navigate to="/hod/dashboard" replace />;
  if (activeRole === 'CC') return <Navigate to="/cc/dashboard" replace />;
  if (activeRole === 'STAFF') return <Navigate to="/staff/dashboard" replace />;
  return <Navigate to="/student/dashboard" replace />;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <PwaInstallPrompt />
        <Routes>
          {/* Public Auth */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<RootRedirect />} />

          {/* Principal & HOD Administration Routes */}
          <Route
            path="/hod"
            element={
              <ProtectedRoute allowedRoles={['HOD', 'PRINCIPAL']}>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/hod/dashboard" replace />} />
            <Route path="dashboard" element={<HodDashboardPage />} />
            <Route path="attendance" element={<AttendanceMonitoringPage />} />
            <Route path="submissions" element={<SubmissionsReviewPage />} />
            <Route path="timetable" element={<TimetableManagementPage />} />
            <Route path="class-staff" element={<ClassStaffAllocationPage />} />
            <Route path="leaves" element={<StaffLeaveManagementPage />} />
            <Route path="cc-allocation" element={<TemporaryCCAllocationPage />} />
            <Route path="examinations" element={<ExaminationsPage />} />
            <Route path="practicals" element={<PracticalsPage />} />
            <Route path="calendar" element={<AcademicCalendarPage />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="staff" element={<StaffPage />} />
            <Route path="classes" element={<ClassesPage />} />
            <Route path="departments" element={<ClassesPage />} />
            <Route path="subjects" element={<SubjectsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="audit-logs" element={<AuditLogsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* Staff Routes */}
          <Route
            path="/staff"
            element={
              <ProtectedRoute allowedRoles={['STAFF', 'CC']}>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/staff/dashboard" replace />} />
            <Route path="dashboard" element={<StaffDashboardPage />} />
            <Route path="attendance" element={<MarkAttendancePage />} />
            <Route path="timetable" element={<StaffTimetablePage />} />
            <Route path="classes" element={<StaffClassesPage />} />
            <Route path="history" element={<StaffAttendanceHistoryPage />} />
            <Route path="leaves" element={<StaffLeavesPage />} />
          </Route>

          {/* Class Coordinator Routes */}
          <Route
            path="/cc"
            element={
              <ProtectedRoute allowedRoles={['CC', 'STAFF']}>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/cc/dashboard" replace />} />
            <Route path="dashboard" element={<CcDashboardPage />} />
            <Route path="consolidation" element={<CcConsolidationPage />} />
            <Route path="class-attendance" element={<CcClassAttendancePage />} />
            <Route path="submissions" element={<CcSubmissionsPage />} />
            <Route path="reports" element={<CcReportsPage />} />
          </Route>

          {/* Student Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/student/dashboard" replace />} />
            <Route path="dashboard" element={<StudentDashboardPage />} />
            <Route path="attendance" element={<StudentAttendancePage />} />
            <Route path="timetable" element={<StudentTimetablePage />} />
            <Route path="examinations" element={<StudentExaminationsPage />} />
            <Route path="practicals" element={<StudentPracticalsPage />} />
            <Route path="leaves" element={<StudentLeavesPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;


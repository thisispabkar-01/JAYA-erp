import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';
import { dbService, getCollegeTodayDate } from '../services/db';
import { PRINCIPAL_PROFILE } from '../data/seedData';

interface AuthContextType {
  user: UserProfile | null;
  activeRole: UserRole | 'CC';
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (identifierOrEmail: string, password?: string) => Promise<{ success: boolean; error?: string; role?: UserRole }>;
  quickLoginAs: (role: 'PRINCIPAL' | 'HOD' | 'STAFF' | 'CC' | 'STUDENT') => void;
  switchActivePortal: (portal: UserRole | 'CC') => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'erp_current_user';
const ACTIVE_PORTAL_KEY = 'erp_active_portal';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [activeRole, setActiveRole] = useState<UserRole | 'CC'>(() => {
    try {
      const stored = localStorage.getItem(ACTIVE_PORTAL_KEY);
      if (stored) return stored as any;
    } catch {}
    return 'HOD';
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem(ACTIVE_PORTAL_KEY, activeRole);
  }, [activeRole]);

  const login = async (identifierOrEmail: string, password?: string): Promise<{ success: boolean; error?: string; role?: UserRole }> => {
    setIsLoading(true);
    const cleaned = identifierOrEmail.trim().toLowerCase();

    // 1. Check Principal
    if (cleaned === 'prin001' || cleaned === 'principal' || cleaned === 'principal@college.edu') {
      setUser(PRINCIPAL_PROFILE);
      setActiveRole('PRINCIPAL');
      setIsLoading(false);
      return { success: true, role: 'PRINCIPAL' };
    }

    // 2. Check HOD / Staff / CC
    const staffList = dbService.getStaff();
    const matchedStaff = staffList.find(s => {
      const sid = s.staffId.toLowerCase();
      const mail = s.email.toLowerCase();
      if (sid === cleaned || mail === cleaned) return true;
      // Allow flexible aliases like "hod_cse", "hod-it", "hod_it", "hod-me-cse"
      if (s.isHOD) {
        const deptSlug = s.departmentCode.toLowerCase();
        if (
          cleaned === `hod_${deptSlug}` ||
          cleaned === `hod-${deptSlug}` ||
          cleaned === `hod_${deptSlug.replace(/-/g, '_')}`
        ) {
          return true;
        }
      }
      return false;
    });

    if (matchedStaff) {
      if (matchedStaff.isHOD) {
        const profile: UserProfile = {
          id: matchedStaff.id,
          email: matchedStaff.email,
          name: matchedStaff.name,
          role: 'HOD',
          identifier: matchedStaff.staffId,
          departmentId: matchedStaff.departmentId,
          departmentCode: matchedStaff.departmentCode,
          phone: matchedStaff.phone
        };
        setUser(profile);
        setActiveRole('HOD');
        setIsLoading(false);
        return { success: true, role: 'HOD' };
      }

      const today = getCollegeTodayDate();
      const classes = dbService.getClasses();
      const permCcClasses = classes.filter(c => c.permanentCcStaffId === matchedStaff.id);
      const tempCcAssignments = dbService
        .getTemporaryCCAssignments()
        .filter(t => t.temporaryCcStaffId === matchedStaff.id && t.isActive && t.startDate <= today && t.endDate >= today);
      const tempCcClasses = tempCcAssignments
        .map(t => classes.find(c => c.id === t.classId))
        .filter((c): c is NonNullable<typeof c> => Boolean(c));

      const ccClassMap = new Map<string, (typeof classes)[number]>();
      [...permCcClasses, ...tempCcClasses].forEach(c => ccClassMap.set(c.id, c));
      const ccClasses = Array.from(ccClassMap.values());
      const isCC = ccClasses.length > 0;

      const profile: UserProfile = {
        id: matchedStaff.id,
        email: matchedStaff.email,
        name: matchedStaff.name,
        role: 'STAFF',
        identifier: matchedStaff.staffId,
        departmentId: matchedStaff.departmentId,
        departmentCode: matchedStaff.departmentCode,
        phone: matchedStaff.phone,
        isCC,
        ccClassIds: ccClasses.map(c => c.id),
        activeCcClassId: ccClasses[0]?.id
      };
      setUser(profile);
      setActiveRole('STAFF');
      setIsLoading(false);
      return { success: true, role: 'STAFF' };
    }

    // 3. Check Student
    const students = dbService.getStudents();
    const matchedStudent = students.find(st => 
      st.regNo.toLowerCase() === cleaned || 
      st.email.toLowerCase() === cleaned
    );

    if (matchedStudent) {
      const profile: UserProfile = {
        id: matchedStudent.id,
        email: matchedStudent.email,
        name: matchedStudent.name,
        role: 'STUDENT',
        identifier: matchedStudent.regNo,
        departmentId: matchedStudent.departmentId,
        departmentCode: matchedStudent.departmentCode,
        phone: matchedStudent.phone
      };
      setUser(profile);
      setActiveRole('STUDENT');
      setIsLoading(false);
      return { success: true, role: 'STUDENT' };
    }

    setIsLoading(false);
    return { 
      success: false, 
      error: 'Invalid credentials. Please enter a valid Principal ID (PRIN001), HOD ID, Staff ID, Student Register Number, or Institutional Email.' 
    };
  };

  const quickLoginAs = (role: 'PRINCIPAL' | 'HOD' | 'STAFF' | 'CC' | 'STUDENT') => {
    if (role === 'PRINCIPAL') {
      login('prin001');
    } else if (role === 'HOD') {
      login('hod001');
    } else if (role === 'STAFF') {
      login('staff002');
      setActiveRole('STAFF');
    } else if (role === 'CC') {
      login('staff001');
      setActiveRole('CC');
    } else if (role === 'STUDENT') {
      login('110824104031');
      setActiveRole('STUDENT');
    }
  };

  const switchActivePortal = (portal: UserRole | 'CC') => {
    setActiveRole(portal);
  };

  const logout = () => {
    setUser(null);
    setActiveRole('HOD');
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(ACTIVE_PORTAL_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        activeRole,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        quickLoginAs,
        switchActivePortal,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};


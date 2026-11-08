import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';
import { dbService } from '../services/db';

interface AuthContextType {
  user: UserProfile | null;
  activeRole: UserRole | 'CC';
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (identifierOrEmail: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  quickLoginAs: (role: 'HOD' | 'STAFF' | 'CC' | 'STUDENT') => void;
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

  const login = async (identifierOrEmail: string, password?: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    const cleaned = identifierOrEmail.trim().toLowerCase();

    // 1. Check HOD
    if (cleaned === 'hod001' || cleaned.includes('hod') || cleaned === 'hod_cse@college.edu') {
      const profile: UserProfile = {
        id: 'staff-hod-01',
        email: 'hod_cse@college.edu',
        name: 'Dr. K. Ramesh',
        role: 'HOD',
        identifier: 'HOD001',
        departmentId: 'dept-cse',
        departmentCode: 'CSE',
        phone: '9840123456'
      };
      setUser(profile);
      setActiveRole('HOD');
      setIsLoading(false);
      return { success: true };
    }

    // 2. Check Staff / CC
    const staffList = dbService.getStaff();
    const matchedStaff = staffList.find(s => 
      s.staffId.toLowerCase() === cleaned || 
      s.email.toLowerCase() === cleaned
    );

    if (matchedStaff) {
      const classes = dbService.getClasses();
      const ccClasses = classes.filter(c => c.permanentCcStaffId === matchedStaff.id);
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
      return { success: true };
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
      return { success: true };
    }

    setIsLoading(false);
    return { 
      success: false, 
      error: 'Invalid credentials. Please enter a valid Staff ID, Student Register Number, or Institutional Email.' 
    };
  };

  const quickLoginAs = (role: 'HOD' | 'STAFF' | 'CC' | 'STUDENT') => {
    if (role === 'HOD') {
      login('hod001');
    } else if (role === 'STAFF') {
      login('staff002'); // Dr. P. Priya (Subject Staff)
      setActiveRole('STAFF');
    } else if (role === 'CC') {
      login('staff001'); // Prof. S. Karthikeyan (CC of III CSE A)
      setActiveRole('CC');
    } else if (role === 'STUDENT') {
      login('110824104031'); // Karthick J (Student)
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


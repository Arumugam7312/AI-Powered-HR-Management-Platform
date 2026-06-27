/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, Employee, DatabaseState, Attendance } from '../types';
import { db } from '../services/db';

interface AppContextProps {
  currentUser: User | null;
  currentEmployee: Employee | null;
  activeRole: UserRole | null;
  currentScreen: string;
  dbState: DatabaseState;
  theme: 'light' | 'dark';
  searchQuery: string;
  isClockedIn: boolean;
  activeClockRecord: Attendance | null;
  login: (email: string) => boolean;
  logout: () => void;
  setScreen: (screen: string) => void;
  setActiveRole: (role: UserRole) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setSearchQuery: (query: string) => void;
  refreshDbState: () => void;
  triggerClockIn: (time: string) => void;
  triggerClockOut: (time: string) => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentEmployee, setCurrentEmployee] = useState<Employee | null>(null);
  const [activeRole, setActiveRoleState] = useState<UserRole | null>(null);
  const [currentScreen, setCurrentScreen] = useState<string>('dashboard');
  const [dbState, setDbState] = useState<DatabaseState>(db.getState());
  const [theme, setThemeState] = useState<'light' | 'dark'>('light');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Real-time active clock tracking
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [activeClockRecord, setActiveClockRecord] = useState<Attendance | null>(null);

  // Auto load active session on startup if any
  useEffect(() => {
    const savedUser = localStorage.getItem('peopledesk_session_user');
    if (savedUser) {
      try {
        const u = JSON.parse(savedUser) as User;
        setCurrentUser(u);
        setActiveRoleState(u.role);
        
        if (u.employeeId) {
          const emp = db.employees.getById(u.employeeId);
          if (emp) {
            setCurrentEmployee(emp);
          }
        }
      } catch (e) {
        console.error('Session restore failed', e);
      }
    }

    // Auto load theme
    const savedTheme = localStorage.getItem('peopledesk_theme');
    if (savedTheme === 'dark') {
      setThemeState('dark');
      document.documentElement.classList.add('dark');
    } else {
      setThemeState('light');
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // Update Clock States whenever employee or dbState changes
  useEffect(() => {
    if (currentEmployee) {
      const todayStr = new Date().toISOString().split('T')[0];
      const todayClocks = dbState.attendance.filter(
        a => a.employeeId === currentEmployee.id && a.date === todayStr
      );
      if (todayClocks.length > 0) {
        const last = todayClocks[todayClocks.length - 1];
        setActiveClockRecord(last);
        setIsClockedIn(!!last.clockIn && !last.clockOut);
      } else {
        setActiveClockRecord(null);
        setIsClockedIn(false);
      }
    } else {
      setActiveClockRecord(null);
      setIsClockedIn(false);
    }
  }, [currentEmployee, dbState]);

  const login = (email: string): boolean => {
    let role: UserRole = 'Employee';
    let employeeId = 'emp_regular'; // Ada Lovelace

    const cleanEmail = email.trim().toLowerCase();
    
    if (cleanEmail === 'admin@peopledesk.com') {
      role = 'Super Admin';
      employeeId = 'emp_admin'; // Sarah Connor
    } else if (cleanEmail === 'hr@peopledesk.com') {
      role = 'HR Manager';
      employeeId = 'emp_hr'; // Michael Scott
    } else if (cleanEmail === 'manager@peopledesk.com') {
      role = 'Department Manager';
      employeeId = 'emp_manager'; // Linus Torvalds
    } else {
      // Find matches in mock database
      const found = db.employees.getAll().find(e => e.email.toLowerCase() === cleanEmail);
      if (found) {
        employeeId = found.id;
        // Check if manager or simple employee
        const isManagerOfAny = db.departments.getAll().some(d => d.managerId === found.id);
        role = isManagerOfAny ? 'Department Manager' : 'Employee';
      } else {
        // Fallback for demo login with any corporate email
        if (cleanEmail.includes('@peopledesk.com')) {
          role = 'Employee';
          employeeId = 'emp_regular';
        } else {
          return false;
        }
      }
    }

    const u: User = {
      id: `usr_${Date.now()}`,
      email: cleanEmail,
      role,
      employeeId
    };

    setCurrentUser(u);
    setActiveRoleState(role);
    localStorage.setItem('peopledesk_session_user', JSON.stringify(u));
    
    const emp = db.employees.getById(employeeId);
    if (emp) {
      setCurrentEmployee(emp);
    }
    
    setCurrentScreen('dashboard');
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
    setCurrentEmployee(null);
    setActiveRoleState(null);
    localStorage.removeItem('peopledesk_session_user');
    setCurrentScreen('dashboard');
  };

  const setScreen = (screen: string) => {
    setCurrentScreen(screen);
  };

  const setActiveRole = (role: UserRole) => {
    setActiveRoleState(role);
    // Sync current employee record with simulated role
    let employeeId = 'emp_regular';
    if (role === 'Super Admin') {
      employeeId = 'emp_admin';
    } else if (role === 'HR Manager') {
      employeeId = 'emp_hr';
    } else if (role === 'Department Manager') {
      employeeId = 'emp_manager';
    } else {
      employeeId = 'emp_regular';
    }
    const emp = db.employees.getById(employeeId);
    if (emp) {
      setCurrentEmployee(emp);
    }
  };

  const setTheme = (t: 'light' | 'dark') => {
    setThemeState(t);
    localStorage.setItem('peopledesk_theme', t);
    if (t === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const refreshDbState = () => {
    const state = db.getState();
    setDbState({
      ...state,
      attendance: [...state.attendance],
      attendanceRequests: [...state.attendanceRequests],
      employees: [...state.employees],
      leaveRequests: [...state.leaveRequests],
      leaveBalances: [...state.leaveBalances],
      departments: [...state.departments],
      branches: [...state.branches],
      shifts: [...state.shifts],
      payroll: [...state.payroll],
      performanceReviews: [...state.performanceReviews],
      assets: [...state.assets],
      employeeAssets: [...state.employeeAssets],
      announcements: [...state.announcements],
      polls: [...state.polls],
      holidays: [...state.holidays],
      auditLogs: [...state.auditLogs],
      kpis: [...state.kpis]
    });
  };

  const triggerClockIn = (time: string) => {
    if (!currentEmployee) return;
    const todayStr = new Date().toISOString().split('T')[0];
    db.attendance.clockIn(currentEmployee.id, time, todayStr);
    refreshDbState();
  };

  const triggerClockOut = (time: string) => {
    if (!currentEmployee) return;
    const todayStr = new Date().toISOString().split('T')[0];
    db.attendance.clockOut(currentEmployee.id, time, todayStr);
    refreshDbState();
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      currentEmployee,
      activeRole,
      currentScreen,
      dbState,
      theme,
      searchQuery,
      isClockedIn,
      activeClockRecord,
      login,
      logout,
      setScreen,
      setActiveRole,
      setTheme,
      setSearchQuery,
      refreshDbState,
      triggerClockIn,
      triggerClockOut
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

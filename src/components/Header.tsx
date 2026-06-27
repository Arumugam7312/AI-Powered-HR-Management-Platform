/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Sun, Moon, Bell, Search, Clock, Shield, LogOut, ChevronDown, 
  User as UserIcon, Calendar, CheckSquare, Award
} from 'lucide-react';
import { UserRole } from '../types';
import ThemeToggle from './ThemeToggle';

export default function Header({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { 
    currentUser, 
    currentEmployee, 
    activeRole, 
    setActiveRole, 
    theme, 
    setTheme, 
    logout,
    isClockedIn,
    activeClockRecord,
    triggerClockIn,
    triggerClockOut,
    dbState
  } = useApp();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Keep digital clock updating
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleRoleChange = (role: UserRole) => {
    setActiveRole(role);
  };

  const handleClockToggle = () => {
    const timeStr = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    if (isClockedIn) {
      triggerClockOut(timeStr);
    } else {
      triggerClockIn(timeStr);
    }
  };

  // Build notifications feed
  const alerts = [
    { id: '1', title: 'New Leave Request', desc: 'Ada Lovelace requested 5 days off', time: '10m ago', icon: Calendar, color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20' },
    { id: '2', title: 'Interview Reminder', desc: 'Candidate Emily Blunt scheduled for 2 PM', time: '1h ago', icon: Clock, color: 'text-amber-500 bg-amber-50 dark:bg-amber-900/20' },
    { id: '3', title: 'Payroll Ready', desc: 'June payroll drafts generated', time: 'Yesterday', icon: CheckSquare, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' }
  ];

  if (!currentUser) return null;

  return (
    <header id="app_header" className="sticky top-0 z-40 w-full border-b border-gray-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-6 py-3 flex items-center justify-between">
      {/* Left side: Search trigger & time */}
      <div className="flex items-center space-x-4 flex-1">
        <button 
          id="btn_search_palette"
          onClick={onOpenPalette}
          className="flex items-center space-x-2 w-full max-w-xs px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-400 dark:text-slate-500 hover:bg-gray-100 dark:hover:bg-slate-700/80 smooth-transition text-sm text-left"
          aria-label="Open Command Palette"
        >
          <Search className="h-4 w-4 shrink-0" />
          <span className="flex-1">Search anything... (⌘K)</span>
          <kbd className="hidden sm:inline-flex items-center h-5 select-none pointer-events-none px-1.5 text-[10px] font-mono text-gray-400 dark:text-slate-500 border border-gray-200 dark:border-slate-700 rounded bg-white dark:bg-slate-900">
            ⌘K
          </kbd>
        </button>

        <div className="hidden lg:flex items-center space-x-2 text-xs font-mono text-gray-500 dark:text-slate-400 border-l border-gray-200 dark:border-slate-700 pl-4">
          <Clock className="h-3.5 w-3.5 text-slate-400 animate-active-pulse" />
          <span>{currentTime.toLocaleDateString()} {currentTime.toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Right side: Actions, Timer, Profile */}
      <div className="flex items-center space-x-4">
        {/* Clock In / Out widget for Self-Service */}
        {currentEmployee && (
          <div className="flex items-center bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg p-1.5 space-x-2">
            <div className="px-2">
              <p className="text-[10px] font-mono text-gray-400 uppercase leading-none">Attendance</p>
              <p className="text-xs font-semibold text-gray-700 dark:text-slate-300">
                {isClockedIn ? `In since ${activeClockRecord?.clockIn}` : 'Clocked Out'}
              </p>
            </div>
            <button
              id="btn_clock_toggle"
              onClick={handleClockToggle}
              className={`px-3 py-1 text-xs font-medium rounded-md smooth-transition shadow-sm flex items-center space-x-1 ${
                isClockedIn 
                  ? 'bg-rose-500 hover:bg-rose-600 text-white' 
                  : 'bg-emerald-500 hover:bg-emerald-600 text-white'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{isClockedIn ? 'Clock Out' : 'Clock In'}</span>
            </button>
          </div>
        )}

        {/* Role Switcher Simulator for testing dashboards */}
        <div className="relative">
          <div className="flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 space-x-1">
            <Shield className="h-3.5 w-3.5 text-blue-500" />
            <select
              id="role_simulator_select"
              value={activeRole || 'Employee'}
              onChange={(e) => handleRoleChange(e.target.value as UserRole)}
              className="text-xs font-medium bg-transparent border-none text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-0 cursor-pointer pr-1"
              title="Switch user view role (Simulation)"
            >
              <option value="Super Admin" className="dark:bg-slate-900">CEO / Super Admin</option>
              <option value="HR Manager" className="dark:bg-slate-900">HR Manager</option>
              <option value="Department Manager" className="dark:bg-slate-900">Dept Manager</option>
              <option value="Employee" className="dark:bg-slate-900">Regular Employee</option>
            </select>
          </div>
        </div>

        {/* Dark Mode toggle */}
        <ThemeToggle />

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            id="btn_notifications_toggle"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="p-2 rounded-lg text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 smooth-transition relative"
            aria-expanded={notificationsOpen}
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-blue-500 ring-2 ring-white dark:ring-slate-900 animate-active-pulse" />
          </button>

          {notificationsOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setNotificationsOpen(false)} />
              <div id="notifications_dropdown" className="absolute right-0 mt-2 w-80 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl z-40 p-2 overflow-hidden">
                <div className="px-3 py-2 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center">
                  <span className="text-sm font-semibold text-gray-800 dark:text-slate-200">Alerts & Notices</span>
                  <span className="text-[10px] font-medium text-blue-500 bg-blue-50 dark:bg-blue-900/20 px-1.5 py-0.5 rounded">3 New</span>
                </div>
                <div className="py-1 max-h-72 overflow-y-auto">
                  {alerts.map(a => {
                    const Icon = a.icon;
                    return (
                      <div key={a.id} className="flex items-start space-x-3 p-3 hover:bg-gray-50 dark:hover:bg-slate-800/50 rounded-lg smooth-transition cursor-pointer">
                        <div className={`p-2 rounded-lg shrink-0 ${a.color}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-gray-800 dark:text-slate-200 leading-tight">{a.title}</p>
                          <p className="text-[11px] text-gray-500 dark:text-slate-400 truncate mt-0.5">{a.desc}</p>
                          <p className="text-[10px] text-gray-400 dark:text-slate-500 mt-1 font-mono">{a.time}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            id="btn_profile_toggle"
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center space-x-2 focus:outline-none focus:ring-0"
            aria-expanded={profileOpen}
          >
            <div className="h-8 w-8 rounded-full border border-gray-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0">
              {currentEmployee?.photoUrl ? (
                <img referrerPolicy="no-referrer" src={currentEmployee.photoUrl} alt={currentEmployee.firstName} className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-xs font-bold text-slate-500">
                  {currentEmployee ? `${currentEmployee.firstName[0]}${currentEmployee.lastName[0]}` : 'PD'}
                </div>
              )}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-gray-700 dark:text-slate-300 leading-none">
                {currentEmployee ? `${currentEmployee.firstName} ${currentEmployee.lastName}` : currentUser.email}
              </p>
              <p className="text-[10px] text-gray-400 font-medium mt-0.5 leading-none">
                {activeRole}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
          </button>

          {profileOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)} />
              <div id="profile_dropdown" className="absolute right-0 mt-2 w-52 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl z-40 p-1.5">
                <div className="px-3 py-2 border-b border-gray-100 dark:border-slate-800 mb-1">
                  <p className="text-xs text-gray-400 font-mono">Signed in as</p>
                  <p className="text-xs font-semibold text-gray-700 dark:text-slate-300 truncate">{currentUser.email}</p>
                </div>
                <button
                  onClick={() => { setProfileOpen(false); logout(); }}
                  className="flex items-center space-x-2 w-full text-left px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg smooth-transition"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

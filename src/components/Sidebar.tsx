/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Users, Briefcase, Clock, CalendarRange, CreditCard, Award, 
  Monitor, MessageSquare, BarChart3, Settings, ShieldAlert,
  Bot, HelpCircle, Heart, FolderOpen, LogOut, ChevronLeft, LayoutDashboard
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onChangeTab: (tab: string) => void;
}

export default function Sidebar({ currentTab, onChangeTab }: SidebarProps) {
  const { activeRole, logout, currentEmployee } = useApp();

  // Navigation Items with role guards
  const allNavItems = [
    { 
      id: 'dashboard', 
      label: 'Overview', 
      icon: LayoutDashboard, 
      roles: ['Super Admin', 'HR Manager', 'Department Manager', 'Employee'] 
    },
    { 
      id: 'employees', 
      label: activeRole === 'Employee' ? 'My Profile' : activeRole === 'Department Manager' ? 'Team Directory' : 'Employees', 
      icon: Users, 
      roles: ['Super Admin', 'HR Manager', 'Department Manager', 'Employee'] 
    },
    { 
      id: 'recruitment', 
      label: activeRole === 'Department Manager' ? 'Interviews' : activeRole === 'Employee' ? 'Careers Page' : 'Recruitment ATS', 
      icon: Briefcase, 
      roles: ['Super Admin', 'HR Manager', 'Department Manager', 'Employee'] 
    },
    { 
      id: 'attendance', 
      label: activeRole === 'Employee' ? 'Clock Card' : 'Attendance', 
      icon: Clock, 
      roles: ['Super Admin', 'HR Manager', 'Department Manager', 'Employee'] 
    },
    { 
      id: 'leaves', 
      label: activeRole === 'Employee' ? 'Time Off' : 'Leave Requests', 
      icon: CalendarRange, 
      roles: ['Super Admin', 'HR Manager', 'Department Manager', 'Employee'] 
    },
    { 
      id: 'payroll', 
      label: activeRole === 'Employee' ? 'My Salary' : 'Payroll Management', 
      icon: CreditCard, 
      roles: ['Super Admin', 'HR Manager', 'Employee'] 
    },
    { 
      id: 'performance', 
      label: activeRole === 'Employee' ? 'My Performance' : 'Performance Audit', 
      icon: Award, 
      roles: ['Super Admin', 'HR Manager', 'Department Manager', 'Employee'] 
    },
    { 
      id: 'assets', 
      label: activeRole === 'Employee' ? 'My Assets' : 'Corporate Assets', 
      icon: Monitor, 
      roles: ['Super Admin', 'Employee'] 
    },
    { 
      id: 'comms', 
      label: activeRole === 'Employee' ? 'Company News' : 'Communications', 
      icon: MessageSquare, 
      roles: ['Super Admin', 'HR Manager', 'Department Manager', 'Employee'] 
    },
    { 
      id: 'ai-assistant', 
      label: 'AI HR Assistant', 
      icon: Bot, 
      roles: ['Super Admin', 'HR Manager', 'Department Manager', 'Employee'] 
    },
    { 
      id: 'reports', 
      label: 'Reports Center', 
      icon: BarChart3, 
      roles: ['Super Admin', 'HR Manager'] 
    },
    { 
      id: 'audit-logs', 
      label: 'Audit Settings', 
      icon: ShieldAlert, 
      roles: ['Super Admin'] 
    }
  ];

  // Filter based on active role simulation
  const visibleNavItems = allNavItems.filter(item => 
    item.roles.includes(activeRole || 'Employee')
  );

  return (
    <aside id="app_sidebar" className="w-64 border-r border-gray-200 dark:border-slate-800 bg-slate-900 text-slate-300 h-screen sticky top-0 flex flex-col justify-between shrink-0">
      {/* Upper Logo block */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 rounded-xl bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Bot className="h-5 w-5 text-white animate-active-pulse" />
          </div>
          <div>
            <h1 className="text-base font-bold font-display text-white tracking-tight">PeopleDesk AI</h1>
            <p className="text-[10px] text-slate-400 font-mono tracking-wider uppercase leading-none mt-1">HR Enterprise v1.0</p>
          </div>
        </div>
      </div>

      {/* Middle Scroll Navigation links */}
      <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
        {visibleNavItems.map(item => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              id={`sidebar_tab_${item.id}`}
              onClick={() => onChangeTab(item.id)}
              className={`flex items-center space-x-3 w-full px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-150 ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/15' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Profile and Exit button */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <div className="h-7 w-7 rounded-full bg-slate-800 flex items-center justify-center overflow-hidden">
              {currentEmployee?.photoUrl ? (
                <img referrerPolicy="no-referrer" src={currentEmployee.photoUrl} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <Bot className="h-4 w-4 text-blue-400" />
              )}
            </div>
            <div className="text-left min-w-0 max-w-[120px]">
              <p className="text-[11px] font-bold text-white truncate leading-none">
                {currentEmployee ? `${currentEmployee.firstName} ${currentEmployee.lastName}` : 'Administrator'}
              </p>
              <p className="text-[9px] text-slate-500 font-mono truncate leading-none mt-1">
                {activeRole}
              </p>
            </div>
          </div>

          <button
            id="sidebar_logout_btn"
            onClick={logout}
            className="p-1.5 rounded-md hover:bg-slate-800 text-slate-500 hover:text-rose-400 transition-colors"
            title="Sign Out"
            aria-label="Sign Out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

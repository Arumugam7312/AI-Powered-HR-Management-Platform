/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import CommandPalette from './components/CommandPalette';
import AuthPage from './pages/AuthPage';

// Import All Page Modules
import DashboardPage from './pages/DashboardPage';
import EmployeeDirectory from './pages/EmployeeDirectory';
import RecruitmentPage from './pages/RecruitmentPage';
import AttendancePage from './pages/AttendancePage';
import LeavePage from './pages/LeavePage';
import PayrollPage from './pages/PayrollPage';
import PerformancePage from './pages/PerformancePage';
import AssetPage from './pages/AssetPage';
import CommunicationsPage from './pages/CommunicationsPage';
import AssistantPage from './pages/AssistantPage';
import ReportsPage from './pages/ReportsPage';
import AuditLogsPage from './pages/AuditLogsPage';

function AppContent() {
  const { currentUser, currentScreen, theme, setScreen } = useApp();
  const isAuthenticated = !!currentUser;
  const activeView = currentScreen;
  const [paletteOpen, setPaletteOpen] = React.useState(false);

  // Route switcher based on activeView state (matching Sidebar ids)
  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardPage />;
      case 'employees':
        return <EmployeeDirectory />;
      case 'recruitment':
        return <RecruitmentPage />;
      case 'attendance':
        return <AttendancePage />;
      case 'leaves':
        return <LeavePage />;
      case 'payroll':
        return <PayrollPage />;
      case 'performance':
        return <PerformancePage />;
      case 'assets':
        return <AssetPage />;
      case 'comms':
        return <CommunicationsPage />;
      case 'ai-assistant':
        return <AssistantPage />;
      case 'reports':
        return <ReportsPage />;
      case 'audit-logs':
        return <AuditLogsPage />;
      default:
        return <DashboardPage />;
    }
  };

  // Auth Guard
  if (!isAuthenticated) {
    return <AuthPage />;
  }

  return (
    <div className={`min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 ${theme === 'dark' ? 'dark' : ''}`}>
      {/* 1. Collapsible left navigational sidebar */}
      <Sidebar currentTab={activeView} onChangeTab={setScreen} />

      {/* 2. Main content block wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky top-bar layout header */}
        <Header onOpenPalette={() => setPaletteOpen(true)} />

        {/* Scrollable workspace viewport canvas */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-6 animate-fade-in">
          <div className="max-w-7xl mx-auto w-full">
            {renderView()}
          </div>
        </main>
      </div>

      {/* 3. Global Spotlight Command Palette */}
      <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

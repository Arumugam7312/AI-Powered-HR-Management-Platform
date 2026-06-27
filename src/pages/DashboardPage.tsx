/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Users, Building, MapPin, CheckCircle, FileText, Briefcase, 
  Wallet, Calendar, Bot, ArrowRight, TrendingUp, TrendingDown,
  Percent, Award, UserPlus, Gift, Cake
} from 'lucide-react';
import { 
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

export default function DashboardPage() {
  const { activeRole, dbState, currentEmployee, setScreen } = useApp();

  // Compute stats dynamically
  const stats = useMemo(() => {
    const employees = dbState.employees;
    const totalEmployees = employees.length;
    const activeEmployees = employees.filter(e => e.employmentStatus === 'Active').length;
    const totalDepts = dbState.departments.length;
    const totalBranches = dbState.branches.length;

    // Attendance today
    const todayStr = '2026-06-27';
    const todayAtt = dbState.attendance.filter(a => a.date === todayStr);
    const presentToday = todayAtt.filter(a => a.status === 'Present' || a.status === 'Late').length;
    const absentToday = todayAtt.filter(a => a.status === 'Absent').length;
    const onLeaveToday = todayAtt.filter(a => a.status === 'On Leave').length;
    const attendanceRate = totalEmployees > 0 ? Math.round((presentToday / totalEmployees) * 100) : 0;

    // Leave
    const pendingLeaves = dbState.leaveRequests.filter(r => r.status === 'Pending').length;

    // Payroll
    const currentMonth = '2026-06';
    const thisMonthPay = dbState.payroll.filter(p => p.month === currentMonth);
    const totalPayrollPaid = thisMonthPay.reduce((acc, curr) => acc + curr.netSalary, 0);

    // Recruitment
    const activeJobs = dbState.jobs.filter(j => j.status === 'Active').length;
    const totalCandidates = dbState.candidates.length;

    // Gender breakdown
    const maleCount = employees.filter(e => e.gender === 'Male').length;
    const femaleCount = employees.filter(e => e.gender === 'Female').length;
    const otherCount = totalEmployees - maleCount - femaleCount;

    // Department employee count distribution for charts
    const deptDistribution = dbState.departments.map(d => {
      const count = employees.filter(e => e.departmentId === d.id).length;
      return { name: d.code, value: count };
    }).filter(d => d.value > 0).slice(0, 8);

    // Attendance trends (past 5 working days)
    const attendanceTrend = [
      { day: 'Mon', Present: 285, Absent: 10, Leave: 5 },
      { day: 'Tue', Present: 288, Absent: 8, Leave: 4 },
      { day: 'Wed', Present: 290, Absent: 6, Leave: 4 },
      { day: 'Thu', Present: 282, Absent: 12, Leave: 6 },
      { day: 'Fri', Present: presentToday || 286, Absent: absentToday || 9, Leave: onLeaveToday || 5 }
    ];

    // Recruitment pipeline counts
    const candidatePipeline = [
      { name: 'Applied', count: dbState.candidates.filter(c => c.status === 'Applied').length },
      { name: 'Screened', count: dbState.candidates.filter(c => c.status === 'Screened').length },
      { name: 'Interviews', count: dbState.candidates.filter(c => c.status === 'Interview Scheduled').length },
      { name: 'Shortlisted', count: dbState.candidates.filter(c => c.status === 'Shortlisted').length },
      { name: 'Offered', count: dbState.candidates.filter(c => c.status === 'Offered').length }
    ];

    // Employee Growth over 2026 (accumulated)
    const companyGrowth = [
      { month: 'Jan', Employees: 280 },
      { month: 'Feb', Employees: 284 },
      { month: 'Mar', Employees: 291 },
      { month: 'Apr', Employees: 295 },
      { month: 'May', Employees: 298 },
      { month: 'Jun', Employees: totalEmployees }
    ];

    return {
      totalEmployees,
      activeEmployees,
      totalDepts,
      totalBranches,
      presentToday,
      onLeaveToday,
      attendanceRate,
      pendingLeaves,
      totalPayrollPaid,
      activeJobs,
      totalCandidates,
      genderData: [
        { name: 'Male', value: maleCount },
        { name: 'Female', value: femaleCount },
        { name: 'Other', value: otherCount }
      ],
      deptDistribution,
      attendanceTrend,
      candidatePipeline,
      companyGrowth
    };
  }, [dbState]);

  // Color arrays for charts
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

  // Render Admin Dashboard
  const renderAdminDashboard = () => (
    <div className="space-y-6">
      {/* 4 Cards Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Total Headcount</p>
              <h4 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.totalEmployees}</h4>
            </div>
            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-blue-600">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <p className="text-xs text-emerald-600 font-semibold flex items-center mt-3">
            <TrendingUp className="h-3.5 w-3.5 mr-1" />
            <span>+3.4% from last month</span>
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Today's Attendance</p>
              <h4 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.attendanceRate}%</h4>
            </div>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg text-emerald-600">
              <CheckCircle className="h-5 w-5" />
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 font-mono">
            {stats.presentToday} present • {stats.onLeaveToday} on leave
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Leave Operations</p>
              <h4 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.pendingLeaves}</h4>
            </div>
            <div className="p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-amber-600">
              <Calendar className="h-5 w-5" />
            </div>
          </div>
          <button 
            id="btn_view_leaves_dash"
            onClick={() => setScreen('leaves')}
            className="text-xs font-semibold text-blue-500 hover:underline flex items-center mt-3"
          >
            <span>Review pending requests</span>
            <ArrowRight className="h-3 w-3 ml-1" />
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Active Vacancies</p>
              <h4 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.activeJobs}</h4>
            </div>
            <div className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-purple-600">
              <Briefcase className="h-5 w-5" />
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 font-mono">
            {stats.totalCandidates} candidates in hiring pipeline
          </p>
        </div>
      </div>

      {/* Analytics Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Attendance trends area chart */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm lg:col-span-2">
          <h5 className="text-sm font-bold text-gray-800 dark:text-slate-200 tracking-tight mb-4">Organizational Attendance Trends</h5>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.attendanceTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(156, 163, 175, 0.15)" />
                <XAxis dataKey="day" stroke="#9ca3af" fontSize={11} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                <Area type="monotone" dataKey="Present" stroke="#3b82f6" fill="rgba(59, 130, 246, 0.1)" strokeWidth={2} />
                <Area type="monotone" dataKey="Absent" stroke="#ef4444" fill="rgba(239, 68, 68, 0.05)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gender pie chart */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <h5 className="text-sm font-bold text-gray-800 dark:text-slate-200 tracking-tight mb-4">Diversity Statistics</h5>
          <div className="h-56 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.genderData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.genderData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center space-x-4 mt-2">
            {stats.genderData.map((item, idx) => (
              <div key={item.name} className="flex items-center space-x-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                <span className="text-[11px] font-semibold text-gray-600 dark:text-slate-400">{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Growth and Dept Dist lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <h5 className="text-sm font-bold text-gray-800 dark:text-slate-200 tracking-tight mb-4">Talent Growth Curve (2026)</h5>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.companyGrowth} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="month" stroke="#9ca3af" fontSize={10} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} domain={['dataMin - 10', 'auto']} />
                <Tooltip />
                <Area type="monotone" dataKey="Employees" stroke="#10b981" fill="rgba(16, 185, 129, 0.1)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <h5 className="text-sm font-bold text-gray-800 dark:text-slate-200 tracking-tight mb-4">Department Density</h5>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.deptDistribution} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={10} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                  {stats.deptDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick action corporate rails */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <h5 className="text-sm font-bold text-gray-800 dark:text-slate-200 tracking-tight mb-4">Direct Administrative Shortcuts</h5>
          <div className="space-y-2">
            <button 
              id="dash_rail_add_emp"
              onClick={() => setScreen('employees')}
              className="flex items-center justify-between w-full p-3 bg-gray-50 dark:bg-slate-800/50 hover:bg-gray-100 dark:hover:bg-slate-800 border border-gray-100 dark:border-slate-800 rounded-lg smooth-transition text-left text-xs font-semibold text-gray-700 dark:text-slate-300"
            >
              <span>Onboard New Employee Profile</span>
              <ArrowRight className="h-4 w-4 text-gray-400" />
            </button>
            <button 
              id="dash_rail_post_job"
              onClick={() => setScreen('recruitment')}
              className="flex items-center justify-between w-full p-3 bg-gray-50 dark:bg-slate-800/50 hover:bg-gray-100 dark:hover:bg-slate-800 border border-gray-100 dark:border-slate-800 rounded-lg smooth-transition text-left text-xs font-semibold text-gray-700 dark:text-slate-300"
            >
              <span>Generate Recruitment JD with AI</span>
              <ArrowRight className="h-4 w-4 text-gray-400" />
            </button>
            <button 
              id="dash_rail_view_audit"
              onClick={() => setScreen('audit-logs')}
              className="flex items-center justify-between w-full p-3 bg-gray-50 dark:bg-slate-800/50 hover:bg-gray-100 dark:hover:bg-slate-800 border border-gray-100 dark:border-slate-800 rounded-lg smooth-transition text-left text-xs font-semibold text-gray-700 dark:text-slate-300"
            >
              <span>Inspect Security Audit Logs</span>
              <ArrowRight className="h-4 w-4 text-gray-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Render HR Dashboard
  const renderHRDashboard = () => (
    <div className="space-y-6">
      {/* Dynamic welcome summary */}
      <div className="bg-blue-600 text-white rounded-2xl p-6 shadow-lg flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
        <div>
          <h4 className="text-lg font-bold font-display">Welcome back, HR Director!</h4>
          <p className="text-xs text-blue-100 mt-1 max-w-xl leading-relaxed">
            There are {stats.pendingLeaves} pending leave requests requiring attention, and {stats.totalCandidates} candidates in the pipeline. AI Resume Screening is ready.
          </p>
        </div>
        <button 
          id="btn_ai_screening_banner"
          onClick={() => setScreen('recruitment')}
          className="px-4 py-2 bg-white text-blue-600 hover:bg-blue-50 text-xs font-semibold rounded-lg shadow-sm shrink-0 smooth-transition"
        >
          Screen Applicants with AI
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* ATS candidates pipeline stat */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm md:col-span-2">
          <h5 className="text-sm font-bold text-gray-800 dark:text-slate-200 tracking-tight mb-4">ATS Recruitment Pipeline Overview</h5>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.candidatePipeline} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(156, 163, 175, 0.15)" />
                <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Birthdays and Anniversaries panel */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col">
          <h5 className="text-sm font-bold text-gray-800 dark:text-slate-200 tracking-tight mb-4">Celebrations & Anniversaries</h5>
          <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-60">
            <div className="flex items-center space-x-3 p-2.5 bg-rose-50/50 dark:bg-rose-950/10 border border-rose-100/50 dark:border-rose-900/30 rounded-lg">
              <Cake className="h-5 w-5 text-rose-500 shrink-0" />
              <div>
                <p className="text-xs font-bold text-gray-800 dark:text-slate-200 leading-tight">Sarah Connor</p>
                <p className="text-[10px] text-gray-500 dark:text-slate-400 mt-0.5">Birthday (June 28 • Tomorrow)</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-2.5 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100/50 dark:border-blue-900/30 rounded-lg">
              <Gift className="h-5 w-5 text-blue-500 shrink-0" />
              <div>
                <p className="text-xs font-bold text-gray-800 dark:text-slate-200 leading-tight">Michael Scott</p>
                <p className="text-[10px] text-gray-500 dark:text-slate-400 mt-0.5">5 Year Anniversary (July 15)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Render Department Manager Dashboard
  const renderManagerDashboard = () => {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <h4 className="text-sm font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wider mb-4">Department Team Analytics</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-gray-50 dark:bg-slate-800/40 p-4 rounded-xl border border-gray-100 dark:border-slate-800">
              <p className="text-xs text-gray-500 dark:text-slate-400">My Team Headcount</p>
              <h5 className="text-xl font-bold text-gray-900 dark:text-white mt-1">24 Employees</h5>
              <p className="text-[10px] text-gray-400 mt-2">Active engineering department scope</p>
            </div>
            <div className="bg-gray-50 dark:bg-slate-800/40 p-4 rounded-xl border border-gray-100 dark:border-slate-800">
              <p className="text-xs text-gray-500 dark:text-slate-400">Team Attendance Today</p>
              <h5 className="text-xl font-bold text-gray-900 dark:text-white mt-1">96% Status</h5>
              <p className="text-[10px] text-emerald-500 mt-2">● 23 Present today</p>
            </div>
            <div className="bg-gray-50 dark:bg-slate-800/40 p-4 rounded-xl border border-gray-100 dark:border-slate-800">
              <p className="text-xs text-gray-500 dark:text-slate-400">Pending Actions</p>
              <h5 className="text-xl font-bold text-gray-900 dark:text-white mt-1">2 Requests</h5>
              <p className="text-[10px] text-amber-500 mt-2">Requires signature approval</p>
            </div>
          </div>
        </div>

        {/* Team list preview card */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <h5 className="text-sm font-bold text-gray-800 dark:text-slate-200 tracking-tight mb-4">Core Team Assignments</h5>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border border-gray-100 dark:border-slate-800 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800/35 smooth-transition">
              <div className="flex items-center space-x-3">
                <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden font-bold text-xs text-slate-500 shrink-0">AL</div>
                <div>
                  <p className="text-xs font-bold text-gray-800 dark:text-slate-200">Ada Lovelace</p>
                  <p className="text-[10px] text-gray-400">Software Engineer • Joining Date: 2023-09-01</p>
                </div>
              </div>
              <button 
                id="btn_review_ada_perf"
                onClick={() => setScreen('performance')}
                className="text-xs font-semibold text-blue-500 hover:underline"
              >
                Audit Performance
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render Employee Self Service Dashboard
  const renderEmployeeDashboard = () => {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Working hours overview */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
            <h5 className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-3">Time and Attendance</h5>
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold text-gray-900 dark:text-white">40.5</span>
              <span className="text-xs text-gray-500 dark:text-slate-400">hours worked this week</span>
            </div>
            <div className="h-1.5 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden mt-4">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: '85%' }} />
            </div>
            <p className="text-[10px] text-gray-400 mt-2">Target: 40 hours • On Track</p>
          </div>

          {/* Leave balance quick-grid */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
            <h5 className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-3">Leave Balances</h5>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-gray-50 dark:bg-slate-800/40 p-2 rounded-lg">
                <p className="text-[10px] text-gray-400">Casual</p>
                <p className="text-base font-bold text-gray-900 dark:text-white mt-1">11d</p>
              </div>
              <div className="bg-gray-50 dark:bg-slate-800/40 p-2 rounded-lg">
                <p className="text-[10px] text-gray-400">Sick</p>
                <p className="text-base font-bold text-gray-900 dark:text-white mt-1">8d</p>
              </div>
              <div className="bg-gray-50 dark:bg-slate-800/40 p-2 rounded-lg">
                <p className="text-[10px] text-gray-400">WFH</p>
                <p className="text-base font-bold text-gray-900 dark:text-white mt-1">22d</p>
              </div>
            </div>
            <button 
              id="btn_apply_leave_dash"
              onClick={() => setScreen('leaves')}
              className="w-full text-center py-1.5 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 text-[11px] font-semibold text-gray-700 dark:text-slate-300 rounded-lg smooth-transition mt-3"
            >
              Request Time Off
            </button>
          </div>

          {/* Quick AI chatbot entry portal */}
          <div className="bg-slate-900 text-white rounded-xl p-5 shadow-lg relative overflow-hidden flex flex-col justify-between">
            <div className="absolute right-0 top-0 opacity-10 transform translate-x-4 -translate-y-4">
              <Bot className="h-40 w-40" />
            </div>
            <div>
              <div className="flex items-center space-x-2 bg-blue-600/30 text-blue-400 px-2.5 py-0.5 rounded-full w-fit">
                <Bot className="h-3.5 w-3.5" />
                <span className="text-[10px] font-bold uppercase tracking-wider">AI HR ASSISTANT</span>
              </div>
              <h5 className="text-sm font-bold font-display mt-3 text-white">Have HR questions?</h5>
              <p className="text-[11px] text-slate-300 mt-1">Ask me about leave remaining, next holiday schedules, payslip releases, or guidelines.</p>
            </div>
            <button 
              id="btn_open_ai_assistant_dash"
              onClick={() => setScreen('ai-assistant')}
              className="w-full text-center py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg smooth-transition mt-3 flex items-center justify-center space-x-2"
            >
              <span>Launch Conversational Bot</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Corporate News announcements list */}
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <h5 className="text-sm font-bold text-gray-800 dark:text-slate-200 tracking-tight mb-4">Company Bulletins & Updates</h5>
          <div className="space-y-4">
            {dbState.announcements.slice(0, 2).map(ann => (
              <div key={ann.id} className="border-b border-gray-100 dark:border-slate-800 last:border-none pb-4 last:pb-0">
                <div className="flex items-center space-x-2">
                  <span className="text-[9px] font-bold text-blue-500 bg-blue-50 dark:bg-blue-900/20 px-1.5 py-0.5 rounded uppercase">{ann.category}</span>
                  <span className="text-[10px] text-gray-400 font-mono">{ann.createdDate}</span>
                </div>
                <h6 className="text-xs font-bold text-gray-800 dark:text-slate-200 mt-1.5">{ann.title}</h6>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1 leading-relaxed">{ann.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div id="dashboard_page_view" className="space-y-6">
      {/* Upper greetings header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold font-display text-gray-900 dark:text-white tracking-tight">
            {activeRole === 'Employee' ? 'My Workplace Hub' : 'Enterprise Analytics Overview'}
          </h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
            {activeRole === 'Employee' 
              ? 'Check leave balances, time logs, assigned assets, and corporate notices.' 
              : `Consolidated real-time operational indicators for the ${activeRole} scope.`}
          </p>
        </div>
      </div>

      {/* Render matching dashboard layout */}
      {activeRole === 'Super Admin' && renderAdminDashboard()}
      {activeRole === 'HR Manager' && renderHRDashboard()}
      {activeRole === 'Department Manager' && renderManagerDashboard()}
      {activeRole === 'Employee' && renderEmployeeDashboard()}
    </div>
  );
}

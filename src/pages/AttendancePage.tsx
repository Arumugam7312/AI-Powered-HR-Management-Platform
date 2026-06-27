/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { db } from '../services/db';
import { 
  Clock, Calendar, UserCheck, CheckCircle2, ChevronLeft, ChevronRight, 
  MapPin, ClipboardSignature, Plus, X, Search, FileText
} from 'lucide-react';

export default function AttendancePage() {
  const { 
    dbState, 
    currentEmployee, 
    currentUser,
    activeRole, 
    isClockedIn, 
    activeClockRecord, 
    triggerClockIn, 
    triggerClockOut, 
    refreshDbState 
  } = useApp();

  // Sub-tabs: 'punch-card', 'logs', 'shifts', 'adjustments'
  const [activeSubTab, setActiveSubTab] = useState<'punch-card' | 'logs' | 'shifts' | 'adjustments'>('punch-card');

  // Logs filters
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Manual Adjustment states
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [adjustData, setAdjustData] = useState({
    date: new Date().toISOString().split('T')[0],
    clockIn: '09:00',
    clockOut: '18:00',
    reason: ''
  });

  const filteredLogs = useMemo(() => {
    return dbState.attendance.filter(log => {
      const emp = dbState.employees.find(e => e.id === log.employeeId);
      const empName = emp ? `${emp.firstName} ${emp.lastName}` : '';
      const matchesSearch = 
        empName.toLowerCase().includes(search.toLowerCase()) ||
        log.date.includes(search);
      
      // If employee role, only show their own logs
      if (activeRole === 'Employee' && currentEmployee) {
        return matchesSearch && log.employeeId === currentEmployee.id;
      }
      return matchesSearch;
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [dbState.attendance, search, activeRole, currentEmployee]);

  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredLogs.slice(start, start + itemsPerPage);
  }, [filteredLogs, currentPage]);

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage) || 1;

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handlePunchToggle = () => {
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    if (isClockedIn) {
      triggerClockOut(nowStr);
    } else {
      triggerClockIn(nowStr);
    }
  };

  const handleCreateAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEmployee) return;
    db.attendance.manualRequest({
      employeeId: currentEmployee.id,
      date: adjustData.date,
      clockIn: adjustData.clockIn,
      clockOut: adjustData.clockOut,
      reason: adjustData.reason
    }, currentUser?.id || 'sys', currentUser?.email || 'admin');
    setShowAdjustModal(false);
    setAdjustData({ date: new Date().toISOString().split('T')[0], clockIn: '09:00', clockOut: '18:00', reason: '' });
    refreshDbState();
  };

  const handleApproveAdjustment = (adjId: string) => {
    db.attendance.resolveRequest(adjId, 'Approved', currentUser?.id || 'sys', currentUser?.email || 'admin');
    refreshDbState();
  };

  const handleRejectAdjustment = (adjId: string) => {
    db.attendance.resolveRequest(adjId, 'Rejected', currentUser?.id || 'sys', currentUser?.email || 'admin');
    refreshDbState();
  };

  const isHRorAdmin = activeRole === 'Super Admin' || activeRole === 'HR Manager' || activeRole === 'Department Manager';

  return (
    <div id="attendance_module" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold font-display text-gray-900 dark:text-white tracking-tight">Attendance and Time Clock</h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
            Punch work logs, review corporate records, configure rosters, and approve manual missing-clock requests.
          </p>
        </div>
      </div>

      {/* Navigation Sub-Tabs bar */}
      <div className="flex border-b border-gray-200 dark:border-slate-800 space-x-6 text-xs font-semibold">
        <button
          onClick={() => setActiveSubTab('punch-card')}
          className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'punch-card' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          Work Punch Card
        </button>
        <button
          onClick={() => setActiveSubTab('logs')}
          className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'logs' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          {activeRole === 'Employee' ? 'My Time Cards' : 'All Roster Logs'} ({filteredLogs.length})
        </button>
        <button
          onClick={() => setActiveSubTab('shifts')}
          className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'shifts' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          Active Rosters & Shifts
        </button>
        <button
          onClick={() => setActiveSubTab('adjustments')}
          className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'adjustments' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'} flex items-center space-x-1`}
        >
          <span>Adjustment Approvals</span>
          {isHRorAdmin && dbState.attendanceRequests.filter(r => r.status === 'Pending').length > 0 && (
            <span className="h-2 w-2 rounded-full bg-blue-500" />
          )}
        </button>
      </div>

      {/* Sub Tab: Work Punch Card */}
      {activeSubTab === 'punch-card' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
          {/* Main punch visual panel */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-8 shadow-sm flex flex-col items-center justify-center space-y-6">
            <div className="text-center">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                isClockedIn 
                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 animate-pulse' 
                  : 'bg-rose-50 text-rose-600 dark:bg-rose-950/20'
              }`}>
                ● {isClockedIn ? 'CLOCK IN ACTIVE' : 'CLOCKED OUT'}
              </span>
              <p className="text-[11px] text-gray-400 mt-2">Active date: {new Date().toLocaleDateString()}</p>
            </div>

            {/* Simulated circular button dial */}
            <button
              id="attendance_dial_trigger"
              onClick={handlePunchToggle}
              className={`h-40 w-40 rounded-full border-8 shadow-xl flex flex-col items-center justify-center smooth-transition ${
                isClockedIn 
                  ? 'border-rose-100 dark:border-rose-950/30 bg-rose-500 text-white hover:bg-rose-600' 
                  : 'border-emerald-100 dark:border-emerald-950/30 bg-emerald-500 text-white hover:bg-emerald-600'
              }`}
            >
              <Clock className="h-10 w-10 text-white animate-active-pulse" />
              <span className="text-sm font-bold mt-2 uppercase tracking-wider">{isClockedIn ? 'Clock Out' : 'Clock In'}</span>
            </button>

            <div className="text-center text-gray-500 max-w-sm leading-relaxed">
              {isClockedIn ? (
                <p>You clocked in at <strong className="text-gray-800 dark:text-slate-300 font-mono">{activeClockRecord?.clockIn}</strong>. Don't forget to punch out when leaving the workstation area.</p>
              ) : (
                <p>Welcome back! Press the button above to log your shift initiation. Current location auto-assigned to Central Headquarters.</p>
              )}
            </div>
          </div>

          {/* Quick instructions and calendar alerts */}
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
              <h4 className="text-xs font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wider mb-3">Today's Shift Specification</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-800/55">
                  <span className="text-gray-400">Roster Shift</span>
                  <span className="font-bold text-gray-800 dark:text-slate-200">Standard Office (s1)</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-800/55">
                  <span className="text-gray-400">Working Window</span>
                  <span className="font-bold text-gray-800 dark:text-slate-200 font-mono">09:00 - 18:00</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-800/55">
                  <span className="text-gray-400">Grace Limit</span>
                  <span className="font-bold text-gray-800 dark:text-slate-200">15 Minutes late grace</span>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
              <h4 className="text-xs font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wider mb-3">Self-Service Actions</h4>
              <button
                id="btn_request_adjustment_trigger"
                onClick={() => setShowAdjustModal(true)}
                className="w-full text-center py-2 border border-blue-100 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-800 text-blue-600 dark:text-blue-400 text-xs font-semibold rounded-lg smooth-transition"
              >
                Request Manual Clock Adjustment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sub Tab: Historic Logs table */}
      {activeSubTab === 'logs' && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
          {/* Simple search bar inside logs tab */}
          <div className="p-4 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                id="attendance_search_logs"
                type="text"
                placeholder="Search date, employee name..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-gray-800 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
            <span className="text-xs font-mono text-gray-400">{filteredLogs.length} Records</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-slate-800/50 text-gray-500 dark:text-slate-400 uppercase font-mono tracking-wider border-b border-gray-100 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-3.5">Employee</th>
                  <th className="px-6 py-3.5">Date Logged</th>
                  <th className="px-6 py-3.5">Clock In</th>
                  <th className="px-6 py-3.5">Clock Out</th>
                  <th className="px-6 py-3.5">Worked Duration</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60 font-medium">
                {paginatedLogs.map((log, idx) => {
                  const emp = dbState.employees.find(e => e.id === log.employeeId);
                  return (
                    <tr key={`${log.id}-${idx}`} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/20 smooth-transition">
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900 dark:text-white">{emp ? `${emp.firstName} ${emp.lastName}` : 'Personnel'}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5 leading-none">{emp?.employeeId || 'ID'}</p>
                      </td>
                      <td className="px-6 py-4 font-mono font-bold text-gray-800 dark:text-slate-200">{log.date}</td>
                      <td className="px-6 py-4 font-mono">{log.clockIn || '--'}</td>
                      <td className="px-6 py-4 font-mono">{log.clockOut || '--'}</td>
                      <td className="px-6 py-4 font-mono">
                        {log.clockIn && log.clockOut ? '8.0 Hours' : isClockedIn && log.employeeId === currentEmployee?.id ? 'In Progress' : '--'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                          log.status === 'Present' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400' :
                          log.status === 'Late' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400' :
                          log.status === 'On Leave' ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400' : 'bg-rose-50 text-rose-600 dark:bg-rose-950/20'
                        }`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="bg-gray-50 dark:bg-slate-950/40 border-t border-gray-100 dark:border-slate-800 px-6 py-4.5 flex items-center justify-between text-xs font-mono text-gray-500 dark:text-slate-400">
              <span>Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredLogs.length)} of {filteredLogs.length} logs</span>
              <div className="flex items-center space-x-2">
                <button
                  id="btn_logs_prev"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-1 rounded bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span>Page {currentPage} of {totalPages}</span>
                <button
                  id="btn_logs_next"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-1 rounded bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 disabled:opacity-50"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sub Tab: Rosters shifts listing */}
      {activeSubTab === 'shifts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
          {dbState.shifts.map(sh => (
            <div key={sh.id} className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-3">
              <div className="pb-2 border-b border-gray-100 dark:border-slate-800/60">
                <p className="text-[10px] text-blue-500 font-bold uppercase">Shift configuration</p>
                <h4 className="text-sm font-bold text-gray-800 dark:text-slate-200 mt-1">{sh.name}</h4>
              </div>
              <div className="space-y-1.5 font-mono text-[11px] text-gray-500 dark:text-slate-400">
                <p>Timing window: <strong className="text-gray-800 dark:text-slate-300">{sh.startTime} - {sh.endTime}</strong></p>
                <p>Grace Period: <strong className="text-gray-800 dark:text-slate-300">15 minutes</strong></p>
                <p>Weekly Scheme: <strong className="text-gray-800 dark:text-slate-300">Mon - Fri</strong></p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sub Tab: Adjustments Requests */}
      {activeSubTab === 'adjustments' && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm text-xs">
          <div className="p-4 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50/50">
            <span className="font-bold text-gray-800 dark:text-slate-200">Pending Missing-Clock Signatures</span>
            <span className="text-[10px] font-mono text-gray-400">{dbState.attendanceRequests.length} Requests Total</span>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-slate-800/60 font-medium text-gray-700 dark:text-slate-300">
            {dbState.attendanceRequests.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <ClipboardSignature className="h-8 w-8 text-gray-300 dark:text-slate-700 mx-auto mb-2" />
                <p className="text-xs font-semibold">No active manual adjustment requests logged</p>
              </div>
            ) : (
              dbState.attendanceRequests.map(req => {
                const emp = dbState.employees.find(e => e.id === req.employeeId);
                return (
                  <div key={req.id} className="p-5 hover:bg-gray-50/40 dark:hover:bg-slate-800/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <strong className="text-gray-900 dark:text-white font-bold">{emp ? `${emp.firstName} ${emp.lastName}` : 'Employee'}</strong>
                        <span className="text-[10px] font-mono font-medium text-blue-500 bg-blue-50 dark:bg-blue-900/20 px-1.5 py-0.5 rounded">ID: {emp?.employeeId}</span>
                      </div>
                      <p className="text-gray-500 dark:text-slate-400">Requested Adjustment Date: <strong className="text-gray-800 dark:text-slate-300 font-mono">{req.date}</strong></p>
                      <p className="text-gray-500 dark:text-slate-400">Clock Hours: <strong className="text-gray-800 dark:text-slate-300 font-mono">{req.clockIn} - {req.clockOut}</strong></p>
                      <p className="text-gray-400 italic">"Reason: {req.reason || 'Not specified'}"</p>
                    </div>

                    <div className="flex items-center space-x-2">
                      {req.status === 'Pending' ? (
                        isHRorAdmin ? (
                          <>
                            <button
                              onClick={() => handleApproveAdjustment(req.id)}
                              className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded smooth-transition"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleRejectAdjustment(req.id)}
                              className="px-3 py-1.5 bg-rose-500 hover:bg-rose-600 text-white font-semibold rounded smooth-transition"
                            >
                              Reject
                            </button>
                          </>
                        ) : (
                          <span className="px-2.5 py-1 bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 rounded-lg font-bold">Pending Approval</span>
                        )
                      ) : (
                        <span className={`px-2.5 py-1 rounded-lg font-bold ${req.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                          {req.status}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Request Adjustment Modal Form */}
      {showAdjustModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden text-xs">
            <div className="p-5 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50 dark:bg-slate-950/20">
              <h4 className="font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wider">Adjustment Request Form</h4>
              <button onClick={() => setShowAdjustModal(false)} className="text-gray-500 hover:text-gray-800"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleCreateAdjustment} className="p-6 space-y-4">
              <div>
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Target Date</label>
                <input 
                  type="date" 
                  required 
                  value={adjustData.date}
                  onChange={(e) => setAdjustData({...adjustData, date: e.target.value})}
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Clock In Time</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="09:00"
                    value={adjustData.clockIn}
                    onChange={(e) => setAdjustData({...adjustData, clockIn: e.target.value})}
                    className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Clock Out Time</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="18:00"
                    value={adjustData.clockOut}
                    onChange={(e) => setAdjustData({...adjustData, clockOut: e.target.value})}
                    className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Reason for request</label>
                <textarea 
                  required 
                  rows={3}
                  placeholder="e.g. Forgot to clock out due to offsite customer call."
                  value={adjustData.reason}
                  onChange={(e) => setAdjustData({...adjustData, reason: e.target.value})}
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2" 
                />
              </div>

              <div className="border-t border-gray-100 dark:border-slate-800 pt-4 flex justify-end space-x-2">
                <button type="button" onClick={() => setShowAdjustModal(false)} className="px-4 py-2 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 rounded font-semibold">Cancel</button>
                <button type="submit" id="btn_submit_adjustment" className="px-5 py-2 bg-blue-600 text-white font-semibold rounded shadow-md">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

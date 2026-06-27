/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { db } from '../services/db';
import { CalendarRange, Calendar, CheckSquare, Plus, X, Search, FileText, Check, Ban } from 'lucide-react';

export default function LeavePage() {
  const { dbState, currentEmployee, currentUser, activeRole, refreshDbState } = useApp();

  // Sub-tabs: 'my-leaves', 'approvals'
  const [activeSubTab, setActiveSubTab] = useState<'my-leaves' | 'approvals'>('my-leaves');

  // Form states
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    leaveType: 'Casual Leave',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    reason: ''
  });

  const handleApplyLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEmployee) return;

    db.leaves.apply({
      employeeId: currentEmployee.id,
      leaveType: leaveForm.leaveType as any,
      startDate: leaveForm.startDate,
      endDate: leaveForm.endDate,
      totalDays: Math.ceil((new Date(leaveForm.endDate).getTime() - new Date(leaveForm.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1,
      reason: leaveForm.reason
    }, currentUser?.id || 'sys', currentUser?.email || 'admin');

    setShowApplyModal(false);
    setLeaveForm({
      leaveType: 'Casual Leave',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      reason: ''
    });
    refreshDbState();
  };

  const handleApprove = (id: string) => {
    db.leaves.approveReject(id, 'Approved', currentEmployee?.id || 'sys', 'Approved via manager dashboard', currentUser?.id || 'sys', currentUser?.email || 'admin');
    refreshDbState();
  };

  const handleReject = (id: string) => {
    db.leaves.approveReject(id, 'Rejected', currentEmployee?.id || 'sys', 'Rejected via manager dashboard', currentUser?.id || 'sys', currentUser?.email || 'admin');
    refreshDbState();
  };

  const myLeavesList = useMemo(() => {
    if (!currentEmployee) return [];
    return dbState.leaveRequests.filter(req => req.employeeId === currentEmployee.id);
  }, [dbState.leaveRequests, currentEmployee]);

  const pendingApprovalsList = useMemo(() => {
    return dbState.leaveRequests.filter(req => {
      if (activeRole === 'Department Manager' && currentEmployee) {
        const reqEmp = dbState.employees.find(e => e.id === req.employeeId);
        return reqEmp?.departmentId === currentEmployee.departmentId && req.status === 'Pending';
      }
      return req.status === 'Pending';
    });
  }, [dbState.leaveRequests, activeRole, currentEmployee, dbState.employees]);

  const isHRorAdmin = activeRole === 'Super Admin' || activeRole === 'HR Manager' || activeRole === 'Department Manager';

  return (
    <div id="leave_module" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold font-display text-gray-900 dark:text-white tracking-tight">Time Off and Leave Requests</h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
            Request vacation days, monitor casual/sick balances, and handle team signature authorizations.
          </p>
        </div>
        
        {currentEmployee && (
          <button
            id="btn_apply_leave_trigger"
            onClick={() => setShowApplyModal(true)}
            className="flex items-center space-x-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-md smooth-transition"
          >
            <Plus className="h-4 w-4" />
            <span>Apply for Leave</span>
          </button>
        )}
      </div>

      {/* Roster Leave balances (Cards grid for self) */}
      {currentEmployee && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 text-xs">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Annual Vacation</p>
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mt-1">15 / 15 Days</h4>
            <div className="h-1.5 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-blue-500" style={{ width: '100%' }} />
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Casual Leave</p>
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mt-1">11 / 12 Days</h4>
            <div className="h-1.5 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-emerald-500" style={{ width: '91%' }} />
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Sick / Medical</p>
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mt-1">8 / 10 Days</h4>
            <div className="h-1.5 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-amber-500" style={{ width: '80%' }} />
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">WFH Allocations</p>
            <h4 className="text-xl font-bold text-gray-900 dark:text-white mt-1">22 / 24 Days</h4>
            <div className="h-1.5 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden mt-3">
              <div className="h-full bg-purple-500" style={{ width: '91%' }} />
            </div>
          </div>
        </div>
      )}

      {/* Sub tabs selectors */}
      <div className="flex border-b border-gray-200 dark:border-slate-800 space-x-6 text-xs font-semibold">
        <button
          onClick={() => setActiveSubTab('my-leaves')}
          className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'my-leaves' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          {activeRole === 'Employee' ? 'My Leave Request History' : 'All Organization Leaves'}
        </button>
        {isHRorAdmin && (
          <button
            onClick={() => setActiveSubTab('approvals')}
            className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'approvals' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'} flex items-center space-x-1`}
          >
            <span>Team Pending Approvals</span>
            {pendingApprovalsList.length > 0 && (
              <span className="h-5 w-5 bg-blue-500 text-white rounded-full flex items-center justify-center text-[9px] font-mono font-bold animate-pulse">
                {pendingApprovalsList.length}
              </span>
            )}
          </button>
        )}
      </div>

      {/* Sub Tab: Request History / All Leaves */}
      {activeSubTab === 'my-leaves' && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-slate-800/50 text-gray-500 dark:text-slate-400 uppercase font-mono tracking-wider border-b border-gray-100 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-3.5">Employee</th>
                  <th className="px-6 py-3.5">Leave Type</th>
                  <th className="px-6 py-3.5">Duration Days</th>
                  <th className="px-6 py-3.5">Dates Window</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60 font-medium text-gray-700 dark:text-slate-300">
                {(activeRole === 'Employee' ? myLeavesList : dbState.leaveRequests).length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-10 text-gray-400">
                      <CalendarRange className="h-8 w-8 text-gray-300 dark:text-slate-700 mx-auto mb-2" />
                      <p className="text-xs">No leave records cataloged in database history</p>
                    </td>
                  </tr>
                ) : (
                  (activeRole === 'Employee' ? myLeavesList : dbState.leaveRequests).map((req, idx) => {
                    const emp = dbState.employees.find(e => e.id === req.employeeId);
                    return (
                      <tr key={`${req.id}-${idx}`} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/20 smooth-transition">
                        <td className="px-6 py-4">
                          <p className="font-bold text-gray-900 dark:text-white">{emp ? `${emp.firstName} ${emp.lastName}` : 'Unassigned'}</p>
                          <p className="text-[10px] text-gray-400 mt-0.5 font-mono">{emp?.employeeId || 'ID'}</p>
                        </td>
                        <td className="px-6 py-4 font-semibold text-gray-800 dark:text-slate-200">{req.leaveType}</td>
                        <td className="px-6 py-4">3 Days</td>
                        <td className="px-6 py-4 font-mono font-bold text-gray-800 dark:text-slate-200">{req.startDate} to {req.endDate}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                            req.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' :
                            req.status === 'Pending' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20' : 'bg-rose-50 text-rose-600 dark:bg-rose-950/20'
                          }`}>
                            {req.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub Tab: Approvals */}
      {activeSubTab === 'approvals' && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm text-xs">
          <div className="p-4 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50/50">
            <span className="font-bold text-gray-800 dark:text-slate-200">Pending Leave Authorizations</span>
            <span className="text-[10px] font-mono text-gray-400">{pendingApprovalsList.length} Requests Pending</span>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-slate-800/60 font-medium text-gray-700 dark:text-slate-300">
            {pendingApprovalsList.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <CheckSquare className="h-8 w-8 text-gray-300 dark:text-slate-700 mx-auto mb-2" />
                <p className="text-xs font-semibold">Zero pending leave requests pending signature</p>
              </div>
            ) : (
              pendingApprovalsList.map(req => {
                const emp = dbState.employees.find(e => e.id === req.employeeId);
                return (
                  <div key={req.id} className="p-5 hover:bg-gray-50/40 dark:hover:bg-slate-800/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <strong className="text-gray-900 dark:text-white font-bold">{emp ? `${emp.firstName} ${emp.lastName}` : 'Employee'}</strong>
                        <span className="text-[10px] font-mono font-medium text-blue-500 bg-blue-50 dark:bg-blue-900/20 px-1.5 py-0.5 rounded">ID: {emp?.employeeId}</span>
                      </div>
                      <p className="text-gray-500 dark:text-slate-400">Leave Scope: <strong className="text-gray-800 dark:text-slate-300">{req.leaveType}</strong></p>
                      <p className="text-gray-500 dark:text-slate-400">Time window: <strong className="text-gray-800 dark:text-slate-300 font-mono">{req.startDate} to {req.endDate}</strong></p>
                      <p className="text-gray-400 italic">"Reason: {req.reason || 'Not specified'}"</p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleApprove(req.id)}
                        className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded smooth-transition flex items-center space-x-1"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => handleReject(req.id)}
                        className="px-3 py-1.5 bg-rose-500 hover:bg-rose-600 text-white font-semibold rounded smooth-transition flex items-center space-x-1"
                      >
                        <Ban className="h-3.5 w-3.5" />
                        <span>Decline</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Apply Leave Modal Form */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden text-xs">
            <div className="p-5 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50 dark:bg-slate-950/20">
              <h4 className="font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wider font-display">Apply For Leave</h4>
              <button onClick={() => setShowApplyModal(false)} className="text-gray-500 hover:text-gray-800"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleApplyLeave} className="p-6 space-y-4">
              <div>
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Leave Category</label>
                <select 
                  value={leaveForm.leaveType}
                  onChange={(e) => setLeaveForm({...leaveForm, leaveType: e.target.value})}
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none"
                >
                  <option>Casual Leave</option>
                  <option>Sick Leave</option>
                  <option>Maternity Leave</option>
                  <option>WFH Allocation</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Start Date</label>
                  <input 
                    type="date" 
                    required 
                    value={leaveForm.startDate}
                    onChange={(e) => setLeaveForm({...leaveForm, startDate: e.target.value})}
                    className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2" 
                  />
                </div>
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">End Date</label>
                  <input 
                    type="date" 
                    required 
                    value={leaveForm.endDate}
                    onChange={(e) => setLeaveForm({...leaveForm, endDate: e.target.value})}
                    className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Reason for request</label>
                <textarea 
                  required 
                  rows={3}
                  placeholder="e.g. Traveling to attend annual family summit operations."
                  value={leaveForm.reason}
                  onChange={(e) => setLeaveForm({...leaveForm, reason: e.target.value})}
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2" 
                />
              </div>

              <div className="border-t border-gray-100 dark:border-slate-800 pt-4 flex justify-end space-x-2">
                <button type="button" onClick={() => setShowApplyModal(false)} className="px-4 py-2 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 rounded font-semibold">Cancel</button>
                <button type="submit" id="btn_submit_leave" className="px-5 py-2 bg-blue-600 text-white font-semibold rounded shadow-md">Apply Leave</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

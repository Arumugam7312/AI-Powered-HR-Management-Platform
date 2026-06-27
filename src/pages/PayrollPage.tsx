/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { db } from '../services/db';
import { 
  CreditCard, Wallet, Calendar, Download, Eye, CheckCircle2, 
  ChevronLeft, ChevronRight, Search, Plus, X, Printer, FileText
} from 'lucide-react';
import { SalaryComponent } from '../types';

export default function PayrollPage() {
  const { dbState, currentEmployee, currentUser, activeRole, refreshDbState } = useApp();
  
  // States
  const [selectedMonth, setSelectedMonth] = useState('2026-06');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Payslip viewer modal
  const [viewingSlip, setViewingSlip] = useState<SalaryComponent | null>(null);

  // Computed payroll lists
  const filteredPayroll = useMemo(() => {
    return dbState.payroll.filter(p => {
      const emp = dbState.employees.find(e => e.id === p.employeeId);
      const name = emp ? `${emp.firstName} ${emp.lastName}` : '';
      const matchesSearch = name.toLowerCase().includes(search.toLowerCase());
      const matchesMonth = p.month === selectedMonth;

      if (activeRole === 'Employee' && currentEmployee) {
        return matchesSearch && matchesMonth && p.employeeId === currentEmployee.id;
      }
      return matchesSearch && matchesMonth;
    });
  }, [dbState.payroll, selectedMonth, search, activeRole, currentEmployee]);

  const paginatedPayroll = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPayroll.slice(start, start + itemsPerPage);
  }, [filteredPayroll, currentPage]);

  const totalPages = Math.ceil(filteredPayroll.length / itemsPerPage) || 1;

  // Monthly totals
  const monthlyTotalExpenditure = useMemo(() => {
    return filteredPayroll.reduce((acc, curr) => acc + curr.netSalary, 0);
  }, [filteredPayroll]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleReleasePayroll = () => {
    if (confirm(`Are you sure you want to approve and pay all ${filteredPayroll.length} salaries for the month of ${selectedMonth}? This logs bank transfers.`)) {
      db.payroll.bulkStatusUpdate(selectedMonth, 'Paid', currentUser?.id || 'sys', currentUser?.email || 'admin');
      refreshDbState();
    }
  };

  const handlePrintSlip = () => {
    window.print();
  };

  const isHRorAdmin = activeRole === 'Super Admin' || activeRole === 'HR Manager';

  return (
    <div id="payroll_module" className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-gray-900 dark:text-white tracking-tight">Compensation and Payroll</h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
            Review monthly salary structures, generate downloadable payslips, and authorize bank transaction ledgers.
          </p>
        </div>

        {isHRorAdmin && (
          <button
            id="btn_release_payroll"
            onClick={handleReleasePayroll}
            className="flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-md smooth-transition"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Process Monthly Payments</span>
          </button>
        )}
      </div>

      {/* Roster Salaries expenditure summary */}
      {isHRorAdmin && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex items-center justify-between flex-wrap gap-4 text-xs">
          <div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Payroll Outflow ({selectedMonth})</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">${monthlyTotalExpenditure.toLocaleString()} USD</h3>
            <p className="text-[10px] text-emerald-500 mt-1 font-semibold">● Roster matches {filteredPayroll.length} total employees</p>
          </div>

          <div className="flex space-x-2">
            <select
              id="payroll_month_select"
              value={selectedMonth}
              onChange={(e) => { setSelectedMonth(e.target.value); setCurrentPage(1); }}
              className="px-3 py-1.5 border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-gray-700 dark:text-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="2026-06">June 2026</option>
              <option value="2026-05">May 2026</option>
              <option value="2026-04">April 2026</option>
            </select>
          </div>
        </div>
      )}

      {/* Payroll listing table */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm text-xs">
        {isHRorAdmin && (
          <div className="p-4 border-b border-gray-100 dark:border-slate-800">
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                id="payroll_search_bar"
                type="text"
                placeholder="Search employee name..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-slate-800/50 text-gray-500 dark:text-slate-400 uppercase font-mono tracking-wider border-b border-gray-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-3.5">Employee</th>
                <th className="px-6 py-3.5">Basic Salary</th>
                <th className="px-6 py-3.5">Allowances</th>
                <th className="px-6 py-3.5">Deductions</th>
                <th className="px-6 py-3.5">Net Payout</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Dossier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60 font-medium text-gray-700 dark:text-slate-300">
              {paginatedPayroll.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-400">
                    <CreditCard className="h-8 w-8 text-gray-300 dark:text-slate-700 mx-auto mb-2" />
                    <p className="text-xs font-semibold">No payroll records match the criteria</p>
                  </td>
                </tr>
              ) : (
                paginatedPayroll.map(p => {
                  const emp = dbState.employees.find(e => e.id === p.employeeId);
                  return (
                    <tr key={p.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/20 smooth-transition">
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900 dark:text-white">{emp ? `${emp.firstName} ${emp.lastName}` : 'Unassigned'}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5 font-mono">{emp?.employeeId || 'ID'}</p>
                      </td>
                      <td className="px-6 py-4 font-mono">${p.basicSalary.toLocaleString()}</td>
                      <td className="px-6 py-4 font-mono text-emerald-600">+${p.allowances.toLocaleString()}</td>
                      <td className="px-6 py-4 font-mono text-rose-500">-${p.deductions.toLocaleString()}</td>
                      <td className="px-6 py-4 font-mono font-bold text-gray-900 dark:text-white">${p.netSalary.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                          p.status === 'Paid' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' :
                          p.status === 'Approved' ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20' : 'bg-gray-100 text-gray-600 dark:bg-slate-800'
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          id={`btn_view_slip_${p.id}`}
                          onClick={() => setViewingSlip(p)}
                          className="flex items-center space-x-1 text-blue-500 hover:underline ml-auto"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View Slip</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="bg-gray-50 dark:bg-slate-950/40 border-t border-gray-100 dark:border-slate-800 px-6 py-4.5 flex items-center justify-between text-xs font-mono text-gray-500 dark:text-slate-400">
            <span>Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredPayroll.length)} of {filteredPayroll.length} payrolls</span>
            <div className="flex items-center space-x-2">
              <button
                id="btn_payroll_prev"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1 rounded bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span>Page {currentPage} of {totalPages}</span>
              <button
                id="btn_payroll_next"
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

      {/* Printable Payslip Viewer Modal */}
      {viewingSlip && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-xl w-full flex flex-col max-h-[90vh] overflow-hidden text-xs">
            <div className="p-5 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50 dark:bg-slate-950/20 shrink-0">
              <h4 className="font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wider">Salary Payslip Receipt</h4>
              <div className="flex space-x-2">
                <button 
                  id="btn_print_payslip"
                  onClick={handlePrintSlip} 
                  className="p-1 rounded hover:bg-gray-200 dark:hover:bg-slate-800 text-gray-500"
                  title="Print Slip"
                >
                  <Printer className="h-5 w-5" />
                </button>
                <button onClick={() => setViewingSlip(null)} className="p-1 rounded hover:bg-gray-200 dark:hover:bg-slate-800 text-gray-500">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Slip Printable Container */}
            <div id="print_payslip_area" className="p-8 space-y-6 overflow-y-auto bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-200">
              <div className="flex justify-between items-start border-b border-gray-200 dark:border-slate-800 pb-4">
                <div>
                  <h3 className="text-sm font-bold tracking-tight text-gray-900 dark:text-white font-display">PeopleDesk Corporate HR</h3>
                  <p className="text-[10px] text-gray-400 mt-1">Central Headquarters Office, Sector 11</p>
                </div>
                <div className="text-right">
                  <h4 className="text-xs font-bold font-mono">PAYSLIP RECEIVED</h4>
                  <p className="text-[10px] text-gray-400 mt-1">Month Cycle: {viewingSlip.month}</p>
                </div>
              </div>

              {/* Employee specs */}
              {(() => {
                const emp = dbState.employees.find(e => e.id === viewingSlip.employeeId);
                return (
                  <div className="grid grid-cols-2 gap-4 pb-4 border-b border-gray-100 dark:border-slate-800/60 text-[11px]">
                    <div>
                      <p className="text-gray-400 font-bold uppercase text-[9px] tracking-wide">Employee Information</p>
                      <p className="font-bold text-gray-900 dark:text-white mt-1">{emp ? `${emp.firstName} ${emp.lastName}` : 'Employee'}</p>
                      <p className="text-gray-500 dark:text-slate-400 mt-0.5">{emp?.designation || 'Staff'}</p>
                      <p className="text-gray-400 mt-0.5 font-mono">ID: {emp?.employeeId}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 font-bold uppercase text-[9px] tracking-wide">Banking details</p>
                      <p className="font-bold text-gray-900 dark:text-white mt-1">{emp?.bankName || 'Enterprise Bank'}</p>
                      <p className="text-gray-500 dark:text-slate-400 mt-0.5">Account Number: {emp?.bankAccount || '••••4321'}</p>
                      <p className="text-gray-400 mt-0.5 font-mono">Routing IFS: {emp?.bankIfsc || 'ENTB0008899'}</p>
                    </div>
                  </div>
                );
              })()}

              {/* Earnings Table breakdown */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-wide border-b border-gray-100 dark:border-slate-800/60 pb-1">
                  <span>Component Category</span>
                  <span>Amount Payout</span>
                </div>
                <div className="space-y-1.5 text-[11px] font-medium text-gray-600 dark:text-slate-400">
                  <div className="flex justify-between items-center">
                    <span>Basic Salary Monthly (Base)</span>
                    <span className="font-mono text-gray-800 dark:text-slate-300">${viewingSlip.basicSalary.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-emerald-600">
                    <span>Performance Allowances / Housing Benefits</span>
                    <span className="font-mono">+${viewingSlip.allowances.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-rose-500">
                    <span>Income Tax Withholding / Deductions</span>
                    <span className="font-mono">-${viewingSlip.deductions.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Total payout receipt block */}
              <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex justify-between items-center shrink-0">
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Net Payout Amount</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Disbursed via automated ACH corporate transfer</p>
                </div>
                <h3 className="text-lg font-mono font-extrabold text-gray-900 dark:text-white">${viewingSlip.netSalary.toLocaleString()} USD</h3>
              </div>

              <p className="text-[10px] text-center text-gray-400 leading-normal max-w-sm mx-auto pt-4">
                This is a digitally compiled payslip generated by PeopleDesk custom enterprise HRMS platform. No physical signature is required.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

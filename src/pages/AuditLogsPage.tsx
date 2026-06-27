/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Shield, Search, ChevronLeft, ChevronRight, FileText, Download } from 'lucide-react';

export default function AuditLogsPage() {
  const { dbState } = useApp();

  // Search & Pagination State
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const filteredLogs = useMemo(() => {
    return dbState.auditLogs.filter(log => {
      const matchesSearch = 
        log.action.toLowerCase().includes(search.toLowerCase()) ||
        log.userName.toLowerCase().includes(search.toLowerCase()) ||
        log.module.toLowerCase().includes(search.toLowerCase());
      return matchesSearch;
    }).sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [dbState.auditLogs, search]);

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

  const handleExportCSV = () => {
    const headers = ['Timestamp', 'System Actor', 'Action Logged', 'Scope Target'];
    const rows = filteredLogs.map(log => [
      log.timestamp,
      `"${log.userName}"`,
      `"${log.action}"`,
      `"${log.module}"`
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "peopledesk_hrms_audit_trail.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="audit_module" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold font-display text-gray-900 dark:text-white tracking-tight">System Security and Audit Logs</h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
            Browse corporate system changes, track administrator activity trail registers, and download secure CSV logs.
          </p>
        </div>

        <button
          id="btn_export_audit_trail"
          onClick={handleExportCSV}
          className="flex items-center space-x-1.5 px-4 py-2 border border-gray-200 dark:border-slate-800 hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-700 dark:text-slate-300 rounded-lg text-xs font-semibold shadow-sm smooth-transition"
        >
          <Download className="h-4 w-4" />
          <span>Export Audit Trail</span>
        </button>
      </div>

      {/* Main logs display table */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm text-xs">
        <div className="p-4 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50/50">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              id="audit_logs_search"
              type="text"
              placeholder="Search action, actor, target..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg focus:outline-none focus:border-blue-500 text-gray-850 dark:text-slate-200"
            />
          </div>
          <span className="text-xs font-mono text-gray-400">{filteredLogs.length} Security Event Logs</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-slate-800/50 text-gray-500 dark:text-slate-400 uppercase font-mono tracking-wider border-b border-gray-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-3.5">Timestamp</th>
                <th className="px-6 py-3.5">System Actor</th>
                <th className="px-6 py-3.5">Action Logged</th>
                <th className="px-6 py-3.5">Scope Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60 font-medium text-gray-700 dark:text-slate-300">
              {paginatedLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-12 text-gray-400">
                    <Shield className="h-8 w-8 text-gray-300 dark:text-slate-700 mx-auto mb-2" />
                    <p className="text-xs">No administrative actions matched criteria</p>
                  </td>
                </tr>
              ) : (
                paginatedLogs.map(log => (
                  <tr key={log.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/20 smooth-transition font-mono text-[11px]">
                    <td className="px-6 py-4 text-gray-400">{log.timestamp}</td>
                    <td className="px-6 py-4 font-semibold text-gray-950 dark:text-white truncate max-w-[150px]">{log.userName}</td>
                    <td className="px-6 py-4 text-blue-600 dark:text-blue-400">{log.action}</td>
                    <td className="px-6 py-4 truncate max-w-[120px]">{log.module}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="bg-gray-50 dark:bg-slate-950/40 border-t border-gray-100 dark:border-slate-800 px-6 py-4.5 flex items-center justify-between font-mono text-gray-500 dark:text-slate-400">
            <span>Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredLogs.length)} of {filteredLogs.length} logs</span>
            <div className="flex items-center space-x-2">
              <button
                id="btn_audit_prev"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1 rounded bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span>Page {currentPage} of {totalPages}</span>
              <button
                id="btn_audit_next"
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
    </div>
  );
}

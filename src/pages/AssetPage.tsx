/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { db } from '../services/db';
import { Laptop, ClipboardList, Plus, Search, ChevronLeft, ChevronRight, X, AlertCircle } from 'lucide-react';

export default function AssetPage() {
  const { dbState, currentEmployee, currentUser, activeRole, refreshDbState } = useApp();

  // Tabs: 'all-assets', 'my-assets'
  const [activeSubTab, setActiveSubTab] = useState<'all-assets' | 'my-assets'>('all-assets');

  // Search & Filters
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Form states
  const [showAddAsset, setShowAddAsset] = useState(false);
  const [assetForm, setAssetForm] = useState({
    name: '',
    type: 'Laptop',
    serialNumber: '',
    condition: 'New'
  });

  const filteredAssets = useMemo(() => {
    return dbState.assets.filter(ast => {
      const empId = dbState.employeeAssets.find(ea => ea.assetId === ast.id && ea.status === 'Active')?.employeeId;
      const emp = empId ? dbState.employees.find(e => e.id === empId) : null;
      const holderName = emp ? `${emp.firstName} ${emp.lastName}` : '';
      const matchesSearch = 
        ast.name.toLowerCase().includes(search.toLowerCase()) ||
        ast.serialNumber.toLowerCase().includes(search.toLowerCase()) ||
        holderName.toLowerCase().includes(search.toLowerCase());

      if (activeSubTab === 'my-assets' && currentEmployee) {
        return matchesSearch && empId === currentEmployee.id;
      }
      return matchesSearch;
    });
  }, [dbState.assets, dbState.employeeAssets, search, activeSubTab, currentEmployee, dbState.employees]);

  const paginatedAssets = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAssets.slice(start, start + itemsPerPage);
  }, [filteredAssets, currentPage]);

  const totalPages = Math.ceil(filteredAssets.length / itemsPerPage) || 1;

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleCreateAsset = (e: React.FormEvent) => {
    e.preventDefault();
    db.assets.create({
      name: assetForm.name,
      category: assetForm.type as any,
      serialNumber: assetForm.serialNumber,
      status: 'Available',
      condition: assetForm.condition as any
    }, currentUser?.id || 'sys', currentUser?.email || 'admin');
    setShowAddAsset(false);
    setAssetForm({ name: '', type: 'Laptop', serialNumber: '', condition: 'New' });
    refreshDbState();
  };

  const handleToggleAssign = (assetId: string) => {
    const asset = dbState.assets.find(a => a.id === assetId);
    if (!asset) return;

    // Check if currently assigned in employee assets
    const activeAssignment = dbState.employeeAssets.find(ea => ea.assetId === assetId && ea.status === 'Active');

    if (activeAssignment || asset.status === 'Assigned') {
      // Return asset
      const targetAssignmentId = activeAssignment?.id || `ea_${assetId}`;
      db.assets.return(targetAssignmentId, 'Good', 'Returned via corporate portal', currentUser?.id || 'sys', currentUser?.email || 'admin');
    } else {
      // Assign to current employee for simulation simplicity
      if (!currentEmployee) {
        alert('Please log in with an active employee account to claim assets.');
        return;
      }
      db.assets.assign(assetId, currentEmployee.id, currentUser?.id || 'sys', currentUser?.email || 'admin');
    }
    refreshDbState();
  };

  const isHRorAdmin = activeRole === 'Super Admin' || activeRole === 'HR Manager';

  return (
    <div id="asset_module" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold font-display text-gray-900 dark:text-white tracking-tight">Enterprise Asset Ledger</h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
            Track hardware inventories, allocate devices to personnel, and document hardware conditions.
          </p>
        </div>

        {isHRorAdmin && (
          <button
            id="btn_add_asset_trigger"
            onClick={() => setShowAddAsset(true)}
            className="flex items-center space-x-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-md smooth-transition"
          >
            <Plus className="h-4 w-4" />
            <span>Add Asset</span>
          </button>
        )}
      </div>

      {/* Navigation Sub-Tabs bar */}
      <div className="flex border-b border-gray-200 dark:border-slate-800 space-x-6 text-xs font-semibold">
        <button
          onClick={() => { setActiveSubTab('all-assets'); setCurrentPage(1); }}
          className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'all-assets' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          All Physical Devices ({dbState.assets.length})
        </button>
        {currentEmployee && (
          <button
            onClick={() => { setActiveSubTab('my-assets'); setCurrentPage(1); }}
            className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'my-assets' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            Assigned to Me
          </button>
        )}
      </div>

      {/* Asset Search & Grid Display */}
      <div className="space-y-4">
        <div className="flex justify-between items-center bg-gray-50 dark:bg-slate-900/40 p-4 border border-gray-200 dark:border-slate-800 rounded-xl">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              id="asset_search_input"
              type="text"
              placeholder="Search asset, serial, holder..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg focus:outline-none"
            />
          </div>
          <span className="text-xs font-mono text-gray-400">{filteredAssets.length} Hardware Assets Matches</span>
        </div>

        {filteredAssets.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl text-gray-400 text-xs">
            <Laptop className="h-10 w-10 text-gray-300 dark:text-slate-700 mx-auto mb-2 animate-active-pulse" />
            <p className="font-semibold text-gray-800 dark:text-slate-300">No hardware assets matches found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 text-xs">
            {paginatedAssets.map(ast => {
              const empId = dbState.employeeAssets.find(ea => ea.assetId === ast.id && ea.status === 'Active')?.employeeId;
              const emp = empId ? dbState.employees.find(e => e.id === empId) : null;
              return (
                <div key={ast.id} className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <span className="p-1.5 bg-gray-100 dark:bg-slate-800 rounded-md text-gray-600 dark:text-slate-300">
                        <Laptop className="h-4 w-4" />
                      </span>
                      <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                        ast.status === 'Available' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' : 'bg-blue-50 text-blue-600 dark:bg-blue-950/20'
                      }`}>
                        {ast.status}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white truncate">{ast.name}</h4>
                      <p className="text-[10px] text-gray-400 font-mono mt-0.5 truncate">Serial: {ast.serialNumber}</p>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 dark:border-slate-800/60 pt-3 flex items-center justify-between">
                    <div className="truncate pr-2">
                      <p className="text-[9px] text-gray-400 uppercase font-bold">Custodian</p>
                      <p className="text-[11px] text-gray-700 dark:text-slate-300 font-semibold truncate">
                        {emp ? `${emp.firstName} ${emp.lastName}` : 'Inventory Vault'}
                      </p>
                    </div>

                    <button
                      id={`btn_claim_asset_${ast.id}`}
                      onClick={() => handleToggleAssign(ast.id)}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded shadow-sm smooth-transition ${
                        empId 
                          ? 'bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/20 dark:border-rose-900' 
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      {empId ? 'Return' : 'Claim'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="bg-gray-50 dark:bg-slate-950/40 border border-gray-200 dark:border-slate-800 rounded-xl px-6 py-4 flex items-center justify-between text-xs font-mono text-gray-500 dark:text-slate-400">
            <span>Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredAssets.length)} of {filteredAssets.length} assets</span>
            <div className="flex items-center space-x-2">
              <button
                id="btn_asset_prev"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1 rounded bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span>Page {currentPage} of {totalPages}</span>
              <button
                id="btn_asset_next"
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

      {/* Add Asset Modal */}
      {showAddAsset && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden text-xs">
            <div className="p-5 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50 dark:bg-slate-950/20">
              <h4 className="font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wider">Catalog Corporate Asset</h4>
              <button onClick={() => setShowAddAsset(false)} className="text-gray-500 hover:text-gray-800 font-bold">Close</button>
            </div>

            <form onSubmit={handleCreateAsset} className="p-6 space-y-4">
              <div>
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Asset Model Name</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. MacBook Pro 16-inch M3 Max" 
                  value={assetForm.name}
                  onChange={(e) => setAssetForm({...assetForm, name: e.target.value})}
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none focus:border-blue-500" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Category type</label>
                  <select 
                    value={assetForm.type}
                    onChange={(e) => setAssetForm({...assetForm, type: e.target.value})}
                    className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none"
                  >
                    <option>Laptop</option>
                    <option>Monitor</option>
                    <option>Mobile Dev Kit</option>
                    <option>Server Rack</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Device condition</label>
                  <select 
                    value={assetForm.condition}
                    onChange={(e) => setAssetForm({...assetForm, condition: e.target.value})}
                    className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none"
                  >
                    <option>New</option>
                    <option>Good</option>
                    <option>Fair</option>
                    <option>Damaged</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Serial Tag Number</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. C02F88AAQ05D" 
                  value={assetForm.serialNumber}
                  onChange={(e) => setAssetForm({...assetForm, serialNumber: e.target.value})}
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none focus:border-blue-500" 
                />
              </div>

              <div className="border-t border-gray-100 dark:border-slate-800 pt-4 flex justify-end space-x-2">
                <button type="button" onClick={() => setShowAddAsset(false)} className="px-4 py-2 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 rounded font-semibold">Cancel</button>
                <button type="submit" id="btn_submit_asset" className="px-5 py-2 bg-blue-600 text-white font-semibold rounded shadow-md">Add to Ledger</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

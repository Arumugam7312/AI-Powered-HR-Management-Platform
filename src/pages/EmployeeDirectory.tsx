/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { db } from '../services/db';
import { 
  Search, Filter, Plus, Edit2, Trash2, ChevronLeft, ChevronRight, 
  Download, Eye, X, UserCheck, ShieldAlert, SlidersHorizontal, MapPin, Building
} from 'lucide-react';
import { Employee } from '../types';

export default function EmployeeDirectory() {
  const { dbState, refreshDbState, activeRole, currentUser } = useApp();
  
  // Search, Filter & Pagination states
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // View, Add/Edit state
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isViewing, setIsViewing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formError, setFormError] = useState('');

  // Form Fields
  const [formData, setFormData] = useState<Omit<Employee, 'id' | 'promotionHistory'>>({
    employeeId: '',
    firstName: '',
    lastName: '',
    photoUrl: '',
    email: '',
    phone: '',
    address: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    dob: '1990-01-01',
    gender: 'Male',
    departmentId: 'd1',
    designation: 'Software Engineer',
    branchId: 'b1',
    joiningDate: '2026-01-01',
    employmentStatus: 'Active',
    skills: [],
    education: ['B.S. Computer Science'],
    experience: [],
    bankName: 'Global Bank',
    bankAccount: '',
    bankIfsc: 'GEB0001234',
    basicSalary: 5000,
    allowances: [{ type: 'Housing Benefit', amount: 500 }],
    shiftId: 's1'
  });

  const [skillInput, setSkillInput] = useState('');

  // Computed/filtered employees
  const filteredEmployees = useMemo(() => {
    return dbState.employees.filter(emp => {
      const matchesSearch = 
        `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
        emp.employeeId.toLowerCase().includes(search.toLowerCase()) ||
        emp.email.toLowerCase().includes(search.toLowerCase()) ||
        emp.designation.toLowerCase().includes(search.toLowerCase());

      const matchesDept = selectedDept ? emp.departmentId === selectedDept : true;
      const matchesBranch = selectedBranch ? emp.branchId === selectedBranch : true;
      const matchesStatus = selectedStatus ? emp.employmentStatus === selectedStatus : true;

      return matchesSearch && matchesDept && matchesBranch && matchesStatus;
    });
  }, [dbState.employees, search, selectedDept, selectedBranch, selectedStatus]);

  // Paginated chunk
  const paginatedEmployees = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredEmployees.slice(start, start + itemsPerPage);
  }, [filteredEmployees, currentPage]);

  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage) || 1;

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const openAddModal = () => {
    setFormData({
      employeeId: `PD-${String(dbState.employees.length + 1).padStart(4, '0')}`,
      firstName: '',
      lastName: '',
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      email: '',
      phone: '',
      address: '',
      emergencyContactName: '',
      emergencyContactPhone: '',
      dob: '1992-06-15',
      gender: 'Male',
      departmentId: dbState.departments[0]?.id || 'd1',
      designation: 'Associate',
      branchId: dbState.branches[0]?.id || 'b1',
      joiningDate: new Date().toISOString().split('T')[0],
      employmentStatus: 'Active',
      skills: ['TypeScript', 'Client Support'],
      education: ['B.S. General Admin'],
      experience: [{ company: 'Corp SA', role: 'Support Specialist', duration: '2 years' }],
      bankName: 'Enterprise Bank',
      bankAccount: '',
      bankIfsc: 'ENTB0008899',
      basicSalary: 4500,
      allowances: [{ type: 'Housing Benefit', amount: 350 }],
      shiftId: dbState.shifts[0]?.id || 's1'
    });
    setSelectedEmployee(null);
    setIsEditing(true);
    setFormError('');
  };

  const openEditModal = (emp: Employee) => {
    setSelectedEmployee(emp);
    setFormData({
      employeeId: emp.employeeId,
      firstName: emp.firstName,
      lastName: emp.lastName,
      photoUrl: emp.photoUrl || '',
      email: emp.email,
      phone: emp.phone,
      address: emp.address,
      emergencyContactName: emp.emergencyContactName,
      emergencyContactPhone: emp.emergencyContactPhone,
      dob: emp.dob,
      gender: emp.gender,
      departmentId: emp.departmentId,
      designation: emp.designation,
      branchId: emp.branchId,
      joiningDate: emp.joiningDate,
      employmentStatus: emp.employmentStatus,
      skills: emp.skills || [],
      education: emp.education || [],
      experience: emp.experience || [],
      bankName: emp.bankName,
      bankAccount: emp.bankAccount,
      bankIfsc: emp.bankIfsc,
      basicSalary: emp.basicSalary,
      allowances: emp.allowances || [],
      shiftId: emp.shiftId
    });
    setIsEditing(true);
    setFormError('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email) {
      setFormError('First Name, Last Name, and Email are required.');
      return;
    }

    const currentUserName = currentUser?.email || 'System';
    const currentUserId = currentUser?.employeeId || 'PD-ADMIN';

    if (selectedEmployee) {
      // Update
      db.employees.update(selectedEmployee.id, formData, currentUserId, currentUserName);
    } else {
      // Create
      db.employees.create({ ...formData, promotionHistory: [] }, currentUserId, currentUserName);
    }

    setIsEditing(false);
    refreshDbState();
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you absolutely sure you want to terminate/delete this employee profile?')) {
      const currentUserName = currentUser?.email || 'System';
      const currentUserId = currentUser?.employeeId || 'PD-ADMIN';
      db.employees.delete(id, currentUserId, currentUserName);
      refreshDbState();
    }
  };

  const handleExportCSV = () => {
    const headers = ['Employee ID', 'Name', 'Email', 'Department', 'Designation', 'Branch', 'Salary', 'Status'];
    const rows = filteredEmployees.map(emp => {
      const deptName = dbState.departments.find(d => d.id === emp.departmentId)?.name || 'Unknown';
      const branchName = dbState.branches.find(b => b.id === emp.branchId)?.name || 'Unknown';
      return [
        emp.employeeId,
        `"${emp.firstName} ${emp.lastName}"`,
        emp.email,
        `"${deptName}"`,
        `"${emp.designation}"`,
        `"${branchName}"`,
        emp.basicSalary,
        emp.employmentStatus
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `peopledesk_employees_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAddSkill = () => {
    if (skillInput.trim()) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, skillInput.trim()]
      }));
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skill)
    }));
  };

  // Auth rules: Employee can only see their own profile
  const isHRorAdmin = activeRole === 'Super Admin' || activeRole === 'HR Manager';

  return (
    <div id="employee_directory_container" className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold font-display text-gray-900 dark:text-white tracking-tight">Organization Employee Directory</h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
            Query corporate headcount lists, filter by branch operations, manage promotions, and configure secure personnel details.
          </p>
        </div>
        
        {isHRorAdmin && (
          <div className="flex space-x-2">
            <button
              id="btn_export_employees"
              onClick={handleExportCSV}
              className="flex items-center space-x-2 px-3 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700/80 rounded-lg text-xs font-semibold text-gray-700 dark:text-slate-300 smooth-transition shadow-sm"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>
            <button
              id="btn_add_employee_trigger"
              onClick={openAddModal}
              className="flex items-center space-x-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-md shadow-blue-600/10 hover:shadow-blue-600/20 smooth-transition"
            >
              <Plus className="h-4 w-4" />
              <span>Onboard Employee</span>
            </button>
          </div>
        )}
      </div>

      {/* Query Filter Grid bar */}
      {isHRorAdmin && (
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-4 shadow-sm flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              id="emp_search_bar"
              type="text"
              placeholder="Query Name, Employee ID, designation..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg text-gray-800 dark:text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 smooth-transition"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              id="filter_dept_select"
              value={selectedDept}
              onChange={(e) => { setSelectedDept(e.target.value); setCurrentPage(1); }}
              className="px-3 py-1.5 border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-gray-700 dark:text-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All Departments</option>
              {dbState.departments.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>

            <select
              id="filter_branch_select"
              value={selectedBranch}
              onChange={(e) => { setSelectedBranch(e.target.value); setCurrentPage(1); }}
              className="px-3 py-1.5 border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-gray-700 dark:text-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All Branches</option>
              {dbState.branches.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>

            <select
              id="filter_status_select"
              value={selectedStatus}
              onChange={(e) => { setSelectedStatus(e.target.value); setCurrentPage(1); }}
              className="px-3 py-1.5 border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-gray-700 dark:text-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Terminated">Terminated</option>
            </select>
          </div>
        </div>
      )}

      {/* Main Grid Employee Card view or Table */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 dark:bg-slate-800/50 text-gray-500 dark:text-slate-400 uppercase font-mono tracking-wider border-b border-gray-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-3.5">Employee ID</th>
                <th className="px-6 py-3.5">Name</th>
                <th className="px-6 py-3.5">Department</th>
                <th className="px-6 py-3.5">Designation</th>
                <th className="px-6 py-3.5">Branch</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60 font-medium text-gray-700 dark:text-slate-300">
              {paginatedEmployees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-400">
                    <ShieldAlert className="h-8 w-8 text-gray-300 dark:text-slate-700 mx-auto mb-2" />
                    <p className="text-xs font-semibold">No employee profiles matched the criteria</p>
                  </td>
                </tr>
              ) : (
                paginatedEmployees.map(emp => {
                  const dept = dbState.departments.find(d => d.id === emp.departmentId);
                  const branch = dbState.branches.find(b => b.id === emp.branchId);
                  return (
                    <tr key={emp.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/20 smooth-transition">
                      <td className="px-6 py-4 font-mono font-bold text-gray-800 dark:text-slate-200">{emp.employeeId}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="h-8 w-8 rounded-full border border-gray-100 dark:border-slate-800 overflow-hidden shrink-0">
                            {emp.photoUrl ? (
                              <img referrerPolicy="no-referrer" src={emp.photoUrl} alt="Avatar" className="h-full w-full object-cover" />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center bg-slate-100 text-xs font-bold text-slate-500">
                                {emp.firstName[0]}{emp.lastName[0]}
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900 dark:text-white leading-none">{emp.firstName} {emp.lastName}</p>
                            <p className="text-[10px] text-gray-400 mt-1 leading-none">{emp.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">{dept?.name || 'Unassigned'}</td>
                      <td className="px-6 py-4 font-semibold text-gray-800 dark:text-slate-200">{emp.designation}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-1">
                          <MapPin className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                          <span>{branch?.city || 'HQ'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase leading-none ${
                          emp.employmentStatus === 'Active' 
                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400' 
                            : emp.employmentStatus === 'On Leave'
                            ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400'
                            : 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400'
                        }`}>
                          {emp.employmentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-1.5">
                        <button
                          id={`btn_view_emp_${emp.id}`}
                          onClick={() => { setSelectedEmployee(emp); setIsViewing(true); }}
                          className="p-1 rounded text-gray-500 hover:text-blue-500 hover:bg-gray-50 dark:hover:bg-slate-800 smooth-transition"
                          title="View Personnel Profile"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {isHRorAdmin && (
                          <>
                            <button
                              id={`btn_edit_emp_${emp.id}`}
                              onClick={() => openEditModal(emp)}
                              className="p-1 rounded text-gray-500 hover:text-amber-500 hover:bg-gray-50 dark:hover:bg-slate-800 smooth-transition"
                              title="Edit Details"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              id={`btn_del_emp_${emp.id}`}
                              onClick={() => handleDelete(emp.id)}
                              className="p-1 rounded text-gray-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/10 smooth-transition"
                              title="Remove/Terminate Profile"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination navigation controls */}
        {totalPages > 1 && (
          <div className="bg-gray-50 dark:bg-slate-950/40 border-t border-gray-100 dark:border-slate-800 px-6 py-4.5 flex items-center justify-between text-xs font-mono text-gray-500 dark:text-slate-400">
            <span>Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredEmployees.length)} of {filteredEmployees.length} Personnel</span>
            <div className="flex items-center space-x-2">
              <button
                id="btn_prev_page"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1 rounded bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span>Page {currentPage} of {totalPages}</span>
              <button
                id="btn_next_page"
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

      {/* Slide-over Form / Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border-l border-gray-200 dark:border-slate-800 h-full flex flex-col shadow-2xl overflow-y-auto">
            <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50 dark:bg-slate-950/30">
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                {selectedEmployee ? `Edit Profile: ${selectedEmployee.firstName} ${selectedEmployee.lastName}` : 'Onboard New Employee'}
              </h3>
              <button onClick={() => setIsEditing(false)} className="p-1 rounded hover:bg-gray-200 dark:hover:bg-slate-800"><X className="h-5 w-5 text-gray-500" /></button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5 flex-1 text-xs">
              {formError && <p className="text-rose-500 text-xs font-semibold">{formError}</p>}
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Employee ID</label>
                  <input type="text" value={formData.employeeId} readOnly className="w-full bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded p-2 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Work Email</label>
                  <input type="email" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:border-blue-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">First Name</label>
                  <input type="text" required value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Last Name</label>
                  <input type="text" required value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:border-blue-500" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Gender</label>
                  <select value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value as any})} className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2">
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Date of Birth</label>
                  <input type="date" value={formData.dob} onChange={(e) => setFormData({...formData, dob: e.target.value})} className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2" />
                </div>
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Joining Date</label>
                  <input type="date" value={formData.joiningDate} onChange={(e) => setFormData({...formData, joiningDate: e.target.value})} className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Department</label>
                  <select value={formData.departmentId} onChange={(e) => setFormData({...formData, departmentId: e.target.value})} className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2">
                    {dbState.departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Designation</label>
                  <input type="text" value={formData.designation} onChange={(e) => setFormData({...formData, designation: e.target.value})} className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Branch Location</label>
                  <select value={formData.branchId} onChange={(e) => setFormData({...formData, branchId: e.target.value})} className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2">
                    {dbState.branches.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Basic Salary Monthly ($)</label>
                  <input type="number" value={formData.basicSalary} onChange={(e) => setFormData({...formData, basicSalary: Number(e.target.value)})} className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Shift Configuration</label>
                  <select value={formData.shiftId} onChange={(e) => setFormData({...formData, shiftId: e.target.value})} className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2">
                    {dbState.shifts.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="border-t border-gray-100 dark:border-slate-800 pt-4">
                <h5 className="font-bold text-gray-800 dark:text-slate-200 mb-2">Banking & Compensation Details</h5>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Bank Name</label>
                    <input type="text" value={formData.bankName} onChange={(e) => setFormData({...formData, bankName: e.target.value})} className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Bank Account</label>
                    <input type="text" value={formData.bankAccount} onChange={(e) => setFormData({...formData, bankAccount: e.target.value})} className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:border-blue-500" />
                  </div>
                  <div>
                    <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">IFSC Routing Code</label>
                    <input type="text" value={formData.bankIfsc} onChange={(e) => setFormData({...formData, bankIfsc: e.target.value})} className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:border-blue-500" />
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100 dark:border-slate-800 pt-4">
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1.5">Personnel Skills Tagging</label>
                <div className="flex space-x-2">
                  <input type="text" placeholder="Add skill (e.g. Docker)" value={skillInput} onChange={(e) => setSkillInput(e.target.value)} className="border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 text-xs flex-1" />
                  <button type="button" onClick={handleAddSkill} className="px-3 py-2 bg-blue-600 text-white font-semibold rounded-lg">Add</button>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {formData.skills.map(sk => (
                    <span key={sk} className="inline-flex items-center space-x-1 px-2 py-0.5 bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 rounded-lg text-[10px] font-bold">
                      <span>{sk}</span>
                      <button type="button" onClick={() => handleRemoveSkill(sk)} className="hover:text-rose-500 font-bold"><X className="h-3 w-3" /></button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-100 dark:border-slate-800 pt-5 flex justify-end space-x-2.5">
                <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 rounded-lg font-semibold hover:bg-gray-50">Cancel</button>
                <button type="submit" id="btn_save_employee" className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-md shadow-blue-600/10 hover:shadow-blue-600/20 smooth-transition">Save Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal details sheet */}
      {isViewing && selectedEmployee && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50 dark:bg-slate-950/20 shrink-0">
              <h4 className="text-sm font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wider">Detailed Personnel Dossier</h4>
              <button onClick={() => { setSelectedEmployee(null); setIsViewing(false); }} className="p-1 rounded hover:bg-gray-200 dark:hover:bg-slate-800"><X className="h-5 w-5 text-gray-500" /></button>
            </div>

            <div className="p-6 space-y-6 text-xs overflow-y-auto">
              {/* Profile Card head */}
              <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4 pb-6 border-b border-gray-100 dark:border-slate-800">
                <div className="h-16 w-16 rounded-full border border-gray-200 dark:border-slate-700 overflow-hidden shrink-0">
                  {selectedEmployee.photoUrl ? (
                    <img referrerPolicy="no-referrer" src={selectedEmployee.photoUrl} alt="Employee avatar" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center bg-slate-100 text-slate-500 font-extrabold">EM</div>
                  )}
                </div>
                <div className="text-center sm:text-left">
                  <h4 className="text-base font-bold text-gray-900 dark:text-white leading-tight">{selectedEmployee.firstName} {selectedEmployee.lastName}</h4>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{selectedEmployee.designation} • ID: {selectedEmployee.employeeId}</p>
                  <p className="text-[10px] text-gray-400 mt-1 font-mono">{selectedEmployee.email} • {selectedEmployee.phone}</p>
                </div>
              </div>

              {/* Dossier Grid info specs */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Department</p>
                  <p className="text-xs font-bold text-gray-800 dark:text-slate-200 mt-1">
                    {dbState.departments.find(d => d.id === selectedEmployee.departmentId)?.name || 'Unknown'}
                  </p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Shift Setup</p>
                  <p className="text-xs font-bold text-gray-800 dark:text-slate-200 mt-1">
                    {dbState.shifts.find(s => s.id === selectedEmployee.shiftId)?.name || 'Standard'}
                  </p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Joining Date</p>
                  <p className="text-xs font-bold text-gray-800 dark:text-slate-200 mt-1 font-mono">{selectedEmployee.joiningDate}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Monthly Compensation</p>
                  <p className="text-xs font-bold text-gray-800 dark:text-slate-200 mt-1 font-mono">${selectedEmployee.basicSalary.toLocaleString()} / mo</p>
                </div>
              </div>

              {/* Skills and Background */}
              <div>
                <h5 className="font-bold text-gray-800 dark:text-slate-200 mb-2 uppercase tracking-wide">Skills Set</h5>
                <div className="flex flex-wrap gap-1">
                  {(selectedEmployee.skills || []).map(s => (
                    <span key={s} className="px-2 py-0.5 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 rounded text-[10px] font-semibold">{s}</span>
                  ))}
                </div>
              </div>

              {/* Promotion History */}
              <div>
                <h5 className="font-bold text-gray-800 dark:text-slate-200 mb-2 uppercase tracking-wide">Organizational Progress & Promotions</h5>
                {selectedEmployee.promotionHistory && selectedEmployee.promotionHistory.length > 0 ? (
                  <div className="space-y-2.5">
                    {selectedEmployee.promotionHistory.map((p, idx) => (
                      <div key={idx} className="p-3 bg-gray-50 dark:bg-slate-800/40 border border-gray-100 dark:border-slate-800 rounded-lg">
                        <div className="flex justify-between items-center">
                          <p className="text-[10px] text-blue-500 font-bold uppercase">Promotion logged</p>
                          <p className="text-[10px] text-gray-400 font-mono">{p.date}</p>
                        </div>
                        <p className="text-xs font-bold text-gray-800 dark:text-slate-200 mt-1.5">{p.oldDesignation} → {p.newDesignation}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">Salary Adjusted: ${p.oldSalary} → ${p.newSalary}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 italic">No historical promotion events logged for this employee profile yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

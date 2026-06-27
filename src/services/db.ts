/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createInitialDatabase } from './mockData';
import { Employee, Department, Branch, Shift, Attendance, LeaveRequest, LeaveBalance, SalaryComponent, JobPosting, Candidate, Interview, PerformanceReview, Asset, EmployeeAsset, Announcement, Poll, Holiday, AuditLog, AttendanceRequest, KPI, DatabaseState } from '../types';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase only if keys are present (lazy loading pattern)
const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

const STORAGE_KEY = 'peopledesk_db_state';

class LocalDB {
  private state: DatabaseState;

  constructor() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        this.state = JSON.parse(saved);
      } catch (e) {
        this.state = createInitialDatabase();
        this.save();
      }
    } else {
      this.state = createInitialDatabase();
      this.save();
    }
  }

  private save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
  }

  getState(): DatabaseState {
    return this.state;
  }

  reset() {
    this.state = createInitialDatabase();
    this.save();
  }

  logAudit(userId: string, userName: string, action: string, module: string) {
    const log: AuditLog = {
      id: `al_${Date.now()}`,
      userId,
      userName,
      action,
      module,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    this.state.auditLogs.unshift(log);
    if (this.state.auditLogs.length > 50) {
      this.state.auditLogs.pop();
    }
    this.save();
  }

  // Employees CRUD
  employees = {
    getAll: () => this.state.employees,
    getById: (id: string) => this.state.employees.find(e => e.id === id),
    create: (emp: Omit<Employee, 'id'>, userId: string, userName: string) => {
      const newEmp: Employee = {
        ...emp,
        id: `emp_${Date.now()}`,
        promotionHistory: []
      };
      this.state.employees.unshift(newEmp);
      // Create corresponding leave balance
      const balance: LeaveBalance = {
        employeeId: newEmp.id,
        'Casual Leave': 12,
        'Sick Leave': 10,
        'Paid Leave': 18,
        'Work From Home': 30,
        'Maternity Leave': emp.gender === 'Female' ? 90 : 0,
        'Paternity Leave': emp.gender === 'Male' ? 15 : 0
      };
      this.state.leaveBalances.push(balance);
      this.logAudit(userId, userName, `Added employee ${newEmp.firstName} ${newEmp.lastName} (${newEmp.employeeId})`, 'Employee Directory');
      this.save();
      return newEmp;
    },
    update: (id: string, data: Partial<Employee>, userId: string, userName: string) => {
      const idx = this.state.employees.findIndex(e => e.id === id);
      if (idx !== -1) {
        const old = this.state.employees[idx];
        const updated = { ...old, ...data };
        
        // Track promotion in history if designation or salary changed
        if ((data.designation && data.designation !== old.designation) || (data.basicSalary && data.basicSalary !== old.basicSalary)) {
          updated.promotionHistory = [
            ...(old.promotionHistory || []),
            {
              date: new Date().toISOString().split('T')[0],
              oldDesignation: old.designation,
              newDesignation: data.designation || old.designation,
              oldSalary: old.basicSalary,
              newSalary: data.basicSalary || old.basicSalary
            }
          ];
        }

        this.state.employees[idx] = updated;
        this.logAudit(userId, userName, `Updated details for ${updated.firstName} ${updated.lastName}`, 'Employee Directory');
        this.save();
        return updated;
      }
      return null;
    },
    delete: (id: string, userId: string, userName: string) => {
      const emp = this.employees.getById(id);
      if (emp) {
        this.state.employees = this.state.employees.filter(e => e.id !== id);
        this.state.leaveBalances = this.state.leaveBalances.filter(b => b.employeeId !== id);
        this.logAudit(userId, userName, `Deleted employee profile for ${emp.firstName} ${emp.lastName}`, 'Employee Directory');
        this.save();
        return true;
      }
      return false;
    }
  };

  // Departments
  departments = {
    getAll: () => this.state.departments,
    create: (dept: Omit<Department, 'id'>, userId: string, userName: string) => {
      const newDept: Department = { ...dept, id: `d_${Date.now()}` };
      this.state.departments.push(newDept);
      this.logAudit(userId, userName, `Created department ${newDept.name} (${newDept.code})`, 'Company Structure');
      this.save();
      return newDept;
    },
    update: (id: string, data: Partial<Department>, userId: string, userName: string) => {
      const idx = this.state.departments.findIndex(d => d.id === id);
      if (idx !== -1) {
        this.state.departments[idx] = { ...this.state.departments[idx], ...data };
        this.logAudit(userId, userName, `Updated department ${this.state.departments[idx].name}`, 'Company Structure');
        this.save();
        return this.state.departments[idx];
      }
      return null;
    }
  };

  // Branches
  branches = {
    getAll: () => this.state.branches,
    create: (branch: Omit<Branch, 'id'>, userId: string, userName: string) => {
      const newBranch: Branch = { ...branch, id: `b_${Date.now()}` };
      this.state.branches.push(newBranch);
      this.logAudit(userId, userName, `Added branch ${newBranch.name}`, 'Company Structure');
      this.save();
      return newBranch;
    }
  };

  // Attendance
  attendance = {
    getAll: () => this.state.attendance,
    getForEmployee: (empId: string) => this.state.attendance.filter(a => a.employeeId === empId),
    clockIn: (empId: string, time: string, date: string) => {
      const id = `att_${empId}_${date}`;
      const existingIdx = this.state.attendance.findIndex(a => a.id === id);
      
      const record: Attendance = {
        id,
        employeeId: empId,
        date,
        clockIn: time,
        breaks: [],
        workingHours: 0,
        overtime: 0,
        status: 'Present'
      };

      if (existingIdx !== -1) {
        this.state.attendance[existingIdx] = { ...this.state.attendance[existingIdx], clockIn: time };
      } else {
        this.state.attendance.push(record);
      }
      
      const emp = this.employees.getById(empId);
      if (emp) {
        this.logAudit(emp.employeeId, `${emp.firstName} ${emp.lastName}`, `Clocked In at ${time}`, 'Attendance');
      }
      this.save();
      return record;
    },
    clockOut: (empId: string, time: string, date: string) => {
      const id = `att_${empId}_${date}`;
      const idx = this.state.attendance.findIndex(a => a.id === id);
      if (idx !== -1) {
        const current = this.state.attendance[idx];
        current.clockOut = time;
        
        // Calculate working hours (assuming standard formats, e.g. "09:00" to "18:00")
        if (current.clockIn) {
          const [inH, inM] = current.clockIn.split(':').map(Number);
          const [outH, outM] = time.split(':').map(Number);
          let hours = (outH + outM / 60) - (inH + inM / 60);
          
          // subtract breaks if any
          let breakDuration = 0;
          current.breaks.forEach(b => {
            const [bsH, bsM] = b.start.split(':').map(Number);
            const [beH, beM] = b.end.split(':').map(Number);
            breakDuration += (beH + beM / 60) - (bsH + bsM / 60);
          });
          
          hours = Math.max(0, hours - breakDuration);
          current.workingHours = Math.round(hours * 100) / 100;
          current.overtime = Math.max(0, Math.round((hours - 8) * 100) / 100);
        }

        this.state.attendance[idx] = current;
        const emp = this.employees.getById(empId);
        if (emp) {
          this.logAudit(emp.employeeId, `${emp.firstName} ${emp.lastName}`, `Clocked Out at ${time} (Worked ${current.workingHours} hrs)`, 'Attendance');
        }
        this.save();
        return current;
      }
      return null;
    },
    manualRequest: (req: Omit<AttendanceRequest, 'id' | 'status'>, userId: string, userName: string) => {
      const newReq: AttendanceRequest = {
        ...req,
        id: `att_req_${Date.now()}`,
        status: 'Pending'
      };
      this.state.attendanceRequests.push(newReq);
      this.logAudit(userId, userName, `Submitted manual attendance corrections for ${req.date}`, 'Attendance');
      this.save();
      return newReq;
    },
    getPendingRequests: () => this.state.attendanceRequests.filter(r => r.status === 'Pending'),
    resolveRequest: (id: string, status: 'Approved' | 'Rejected', userId: string, userName: string) => {
      const idx = this.state.attendanceRequests.findIndex(r => r.id === id);
      if (idx !== -1) {
        const req = this.state.attendanceRequests[idx];
        req.status = status;
        
        if (status === 'Approved') {
          // Update the actual attendance
          const attId = `att_${req.employeeId}_${req.date}`;
          const attIdx = this.state.attendance.findIndex(a => a.id === attId);
          const [inH, inM] = req.clockIn.split(':').map(Number);
          const [outH, outM] = req.clockOut.split(':').map(Number);
          const hours = Math.round(((outH + outM / 60) - (inH + inM / 60)) * 100) / 100;
          const overtime = Math.max(0, Math.round((hours - 8) * 100) / 100);

          const attRecord: Attendance = {
            id: attId,
            employeeId: req.employeeId,
            date: req.date,
            clockIn: req.clockIn,
            clockOut: req.clockOut,
            breaks: [],
            workingHours: hours,
            overtime,
            status: 'Present'
          };

          if (attIdx !== -1) {
            this.state.attendance[attIdx] = attRecord;
          } else {
            this.state.attendance.push(attRecord);
          }
        }

        this.logAudit(userId, userName, `${status} attendance correction for employee on ${req.date}`, 'Attendance');
        this.save();
        return req;
      }
      return null;
    }
  };

  // Leaves CRUD
  leaves = {
    getAllRequests: () => this.state.leaveRequests,
    getBalances: () => this.state.leaveBalances,
    getBalanceForEmployee: (empId: string) => this.state.leaveBalances.find(b => b.employeeId === empId),
    apply: (req: Omit<LeaveRequest, 'id' | 'status'>, userId: string, userName: string) => {
      const newReq: LeaveRequest = {
        ...req,
        id: `leave_${Date.now()}`,
        status: 'Pending'
      };
      this.state.leaveRequests.unshift(newReq);
      this.logAudit(userId, userName, `Applied for ${req.leaveType} (${req.totalDays} days)`, 'Leave Management');
      this.save();
      return newReq;
    },
    approveReject: (id: string, status: 'Approved' | 'Rejected', approverEmpId: string, comment: string, userId: string, userName: string) => {
      const idx = this.state.leaveRequests.findIndex(r => r.id === id);
      if (idx !== -1) {
        const req = this.state.leaveRequests[idx];
        req.status = status;
        req.approvedBy = approverEmpId;
        req.comment = comment;

        // Deduct from balance if approved
        if (status === 'Approved') {
          const balIdx = this.state.leaveBalances.findIndex(b => b.employeeId === req.employeeId);
          if (balIdx !== -1) {
            const currentBal = this.state.leaveBalances[balIdx];
            const type = req.leaveType;
            if (currentBal[type] !== undefined) {
              currentBal[type] = Math.max(0, currentBal[type] - req.totalDays);
            }
          }
        }

        const emp = this.employees.getById(req.employeeId);
        const empName = emp ? `${emp.firstName} ${emp.lastName}` : 'Employee';
        this.logAudit(userId, userName, `${status} leave request of ${req.totalDays} days for ${empName}`, 'Leave Management');
        this.save();
        return req;
      }
      return null;
    }
  };

  // Payroll
  payroll = {
    getAll: () => this.state.payroll,
    getForEmployee: (empId: string) => this.state.payroll.filter(p => p.employeeId === empId),
    generateForMonth: (month: string, userId: string, userName: string) => {
      // Generate payroll for ALL active employees who don't have pay records for this month
      const activeEmps = this.state.employees.filter(e => e.employmentStatus === 'Active' || e.employmentStatus === 'On Leave');
      let createdCount = 0;

      activeEmps.forEach(emp => {
        const exists = this.state.payroll.some(p => p.employeeId === emp.id && p.month === month);
        if (!exists) {
          const basic = emp.basicSalary;
          const allowanceSum = emp.allowances.reduce((acc, curr) => acc + curr.amount, 0);
          const deductions = Math.floor(basic * 0.05);
          const tax = Math.floor((basic + allowanceSum) * 0.12);
          const netSalary = basic + allowanceSum - deductions - tax;

          this.state.payroll.push({
            id: `pay_${emp.id}_${month}`,
            employeeId: emp.id,
            month,
            basicSalary: basic,
            allowances: allowanceSum,
            incentives: 0,
            bonuses: 0,
            deductions,
            tax,
            overtimeSalary: 0,
            netSalary,
            status: 'Draft'
          });
          createdCount++;
        }
      });

      this.logAudit(userId, userName, `Generated ${createdCount} payroll draft records for ${month}`, 'Payroll');
      this.save();
      return createdCount;
    },
    updateRecord: (id: string, data: Partial<SalaryComponent>, userId: string, userName: string) => {
      const idx = this.state.payroll.findIndex(p => p.id === id);
      if (idx !== -1) {
        const current = this.state.payroll[idx];
        const updated = { ...current, ...data };
        
        // Recalculate net salary if basic or components changed
        const basic = updated.basicSalary;
        const allowances = updated.allowances;
        const incentives = updated.incentives;
        const bonuses = updated.bonuses;
        const overtime = updated.overtimeSalary;
        const deductions = updated.deductions;
        const tax = updated.tax;
        
        updated.netSalary = (basic + allowances + incentives + bonuses + overtime) - deductions - tax;
        this.state.payroll[idx] = updated;
        
        const emp = this.employees.getById(updated.employeeId);
        const empName = emp ? `${emp.firstName} ${emp.lastName}` : 'Employee';
        this.logAudit(userId, userName, `Updated payroll component for ${empName} (${updated.month})`, 'Payroll');
        this.save();
        return updated;
      }
      return null;
    },
    bulkStatusUpdate: (month: string, status: 'Approved' | 'Paid', userId: string, userName: string) => {
      let count = 0;
      this.state.payroll.forEach((p, idx) => {
        if (p.month === month) {
          this.state.payroll[idx].status = status;
          if (status === 'Paid') {
            this.state.payroll[idx].paymentDate = new Date().toISOString().split('T')[0];
          }
          count++;
        }
      });
      this.logAudit(userId, userName, `Bulk updated payroll state to '${status}' for ${count} employees (${month})`, 'Payroll');
      this.save();
      return count;
    }
  };

  // Recruitment ATS CRUD
  recruitment = {
    getJobs: () => this.state.jobs,
    getCandidates: () => this.state.candidates,
    getInterviews: () => this.state.interviews,
    createJob: (job: Omit<JobPosting, 'id' | 'createdDate'>, userId: string, userName: string) => {
      const newJob: JobPosting = {
        ...job,
        id: `job_${Date.now()}`,
        createdDate: new Date().toISOString().split('T')[0]
      };
      this.state.jobs.unshift(newJob);
      this.logAudit(userId, userName, `Posted new vacancy: ${newJob.title}`, 'Recruitment');
      this.save();
      return newJob;
    },
    updateJob: (id: string, data: Partial<JobPosting>, userId: string, userName: string) => {
      const idx = this.state.jobs.findIndex(j => j.id === id);
      if (idx !== -1) {
        this.state.jobs[idx] = { ...this.state.jobs[idx], ...data };
        this.logAudit(userId, userName, `Updated vacancy details for ${this.state.jobs[idx].title}`, 'Recruitment');
        this.save();
        return this.state.jobs[idx];
      }
      return null;
    },
    createCandidate: (candidate: Omit<Candidate, 'id' | 'appliedDate'>) => {
      const newCand: Candidate = {
        ...candidate,
        id: `cand_${Date.now()}`,
        appliedDate: new Date().toISOString().split('T')[0]
      };
      this.state.candidates.unshift(newCand);
      this.save();
      return newCand;
    },
    updateCandidateStatus: (id: string, status: Candidate['status'], userId: string, userName: string) => {
      const idx = this.state.candidates.findIndex(c => c.id === id);
      if (idx !== -1) {
        this.state.candidates[idx].status = status;
        this.logAudit(userId, userName, `Moved candidate ${this.state.candidates[idx].fullName} to '${status}' pipeline`, 'Recruitment');
        this.save();
        return this.state.candidates[idx];
      }
      return null;
    },
    updateCandidateParsing: (id: string, score: number, report: string, missing: string[]) => {
      const idx = this.state.candidates.findIndex(c => c.id === id);
      if (idx !== -1) {
        this.state.candidates[idx].matchScore = score;
        this.state.candidates[idx].matchingReport = report;
        this.state.candidates[idx].missingSkills = missing;
        this.save();
        return this.state.candidates[idx];
      }
      return null;
    },
    scheduleInterview: (interview: Omit<Interview, 'id'>, userId: string, userName: string) => {
      const newInt: Interview = {
        ...interview,
        id: `int_${Date.now()}`
      };
      this.state.interviews.unshift(newInt);
      // Move candidate status to Interview Scheduled
      const candIdx = this.state.candidates.findIndex(c => c.id === interview.candidateId);
      if (candIdx !== -1) {
        this.state.candidates[candIdx].status = 'Interview Scheduled';
      }
      this.logAudit(userId, userName, `Scheduled candidate interview on ${interview.dateTime}`, 'Recruitment');
      this.save();
      return newInt;
    },
    resolveInterview: (id: string, data: Partial<Interview>, userId: string, userName: string) => {
      const idx = this.state.interviews.findIndex(i => i.id === id);
      if (idx !== -1) {
        this.state.interviews[idx] = { ...this.state.interviews[idx], ...data };
        this.logAudit(userId, userName, `Recorded feedback rating ${data.rating}/5 for interview`, 'Recruitment');
        this.save();
        return this.state.interviews[idx];
      }
      return null;
    }
  };

  // Performance Reviews
  performance = {
    getAll: () => this.state.performanceReviews,
    getForEmployee: (empId: string) => this.state.performanceReviews.filter(p => p.employeeId === empId),
    createReview: (review: Omit<PerformanceReview, 'id' | 'status'>, userId: string, userName: string) => {
      const newReview: PerformanceReview = {
        ...review,
        id: `perf_${Date.now()}`,
        status: 'Draft'
      };
      this.state.performanceReviews.unshift(newReview);
      this.logAudit(userId, userName, `Initiated review cycle ${review.reviewPeriod} for employee`, 'Performance');
      this.save();
      return newReview;
    },
    submitSelfReview: (id: string, text: string, rating: number) => {
      const idx = this.state.performanceReviews.findIndex(p => p.id === id);
      if (idx !== -1) {
        this.state.performanceReviews[idx].selfReview = text;
        this.state.performanceReviews[idx].selfRating = rating;
        this.state.performanceReviews[idx].status = 'Self Reviewed';
        this.save();
        return this.state.performanceReviews[idx];
      }
      return null;
    },
    submitManagerReview: (id: string, text: string, rating: number, kpis: PerformanceReview['kpis'], insights: string, userId: string, userName: string) => {
      const idx = this.state.performanceReviews.findIndex(p => p.id === id);
      if (idx !== -1) {
        this.state.performanceReviews[idx].managerReview = text;
        this.state.performanceReviews[idx].managerRating = rating;
        this.state.performanceReviews[idx].kpis = kpis;
        this.state.performanceReviews[idx].aiInsights = insights;
        this.state.performanceReviews[idx].status = 'Finalized';
        
        const emp = this.employees.getById(this.state.performanceReviews[idx].employeeId);
        const empName = emp ? `${emp.firstName} ${emp.lastName}` : 'Employee';
        this.logAudit(userId, userName, `Completed and finalized performance audit for ${empName}`, 'Performance');
        this.save();
        return this.state.performanceReviews[idx];
      }
      return null;
    }
  };

  // Assets Management
  assets = {
    getAll: () => this.state.assets,
    getAssignments: () => this.state.employeeAssets,
    create: (asset: Omit<Asset, 'id' | 'serviceHistory'>, userId: string, userName: string) => {
      const newAsset: Asset = {
        ...asset,
        id: `as_${Date.now()}`,
        serviceHistory: []
      };
      this.state.assets.unshift(newAsset);
      this.logAudit(userId, userName, `Registered new asset ${newAsset.name} (S/N: ${newAsset.serialNumber})`, 'Asset Management');
      this.save();
      return newAsset;
    },
    assign: (assetId: string, employeeId: string, userId: string, userName: string) => {
      // Create assignment
      const newAssignment: EmployeeAsset = {
        id: `ea_${Date.now()}`,
        employeeId,
        assetId,
        assignedDate: new Date().toISOString().split('T')[0],
        status: 'Active'
      };
      this.state.employeeAssets.push(newAssignment);
      
      // Update asset status
      const assetIdx = this.state.assets.findIndex(a => a.id === assetId);
      if (assetIdx !== -1) {
        this.state.assets[assetIdx].status = 'Assigned';
      }

      const emp = this.employees.getById(employeeId);
      const empName = emp ? `${emp.firstName} ${emp.lastName}` : 'Employee';
      this.logAudit(userId, userName, `Assigned asset ${this.state.assets[assetIdx]?.name} to ${empName}`, 'Asset Management');
      this.save();
      return newAssignment;
    },
    return: (assignmentId: string, condition: Asset['condition'], remarks: string, userId: string, userName: string) => {
      const assignIdx = this.state.employeeAssets.findIndex(ea => ea.id === assignmentId);
      if (assignIdx !== -1) {
        const assignment = this.state.employeeAssets[assignIdx];
        assignment.status = 'Returned';
        assignment.returnDate = new Date().toISOString().split('T')[0];
        assignment.remarks = remarks;

        const assetIdx = this.state.assets.findIndex(a => a.id === assignment.assetId);
        if (assetIdx !== -1) {
          this.state.assets[assetIdx].status = 'Available';
          this.state.assets[assetIdx].condition = condition;
        }

        const emp = this.employees.getById(assignment.employeeId);
        const empName = emp ? `${emp.firstName} ${emp.lastName}` : 'Employee';
        this.logAudit(userId, userName, `Returned asset ${this.state.assets[assetIdx]?.name} from ${empName}`, 'Asset Management');
        this.save();
        return assignment;
      }
      return null;
    },
    service: (id: string, issue: string, cost: number, resolution: string, userId: string, userName: string) => {
      const idx = this.state.assets.findIndex(a => a.id === id);
      if (idx !== -1) {
        const current = this.state.assets[idx];
        current.serviceHistory.push({
          date: new Date().toISOString().split('T')[0],
          issue,
          cost,
          resolution
        });
        current.status = 'Available';
        this.logAudit(userId, userName, `Asset service logged for ${current.name}`, 'Asset Management');
        this.save();
        return current;
      }
      return null;
    }
  };

  // Internal Announcements
  announcements = {
    getAll: () => this.state.announcements,
    create: (ann: Omit<Announcement, 'id' | 'createdDate'>, userId: string, userName: string) => {
      const newAnn: Announcement = {
        ...ann,
        id: `an_${Date.now()}`,
        createdDate: new Date().toISOString().split('T')[0]
      };
      this.state.announcements.unshift(newAnn);
      this.logAudit(userId, userName, `Published Announcement: ${newAnn.title}`, 'Internal Communications');
      this.save();
      return newAnn;
    }
  };

  // Polls
  polls = {
    getAll: () => this.state.polls,
    create: (poll: Omit<Poll, 'id' | 'userVotes' | 'createdDate'>, userId: string, userName: string) => {
      const newPoll: Poll = {
        ...poll,
        id: `poll_${Date.now()}`,
        userVotes: {},
        createdDate: new Date().toISOString().split('T')[0]
      };
      this.state.polls.unshift(newPoll);
      this.logAudit(userId, userName, `Launched sentiment poll: "${newPoll.question}"`, 'Internal Communications');
      this.save();
      return newPoll;
    },
    vote: (id: string, optionIdx: number, userId: string) => {
      const idx = this.state.polls.findIndex(p => p.id === id);
      if (idx !== -1) {
        const poll = this.state.polls[idx];
        const previousVote = poll.userVotes[userId];
        
        // Remove old vote if exists
        if (previousVote !== undefined) {
          poll.options[previousVote].votes = Math.max(0, poll.options[previousVote].votes - 1);
        }

        // Add new vote
        poll.userVotes[userId] = optionIdx;
        poll.options[optionIdx].votes += 1;
        
        this.save();
        return poll;
      }
      return null;
    }
  };

  // Holidays & Audit logs
  holidays = {
    getAll: () => this.state.holidays,
    create: (holiday: Omit<Holiday, 'id'>, userId: string, userName: string) => {
      const newH: Holiday = { ...holiday, id: `h_${Date.now()}` };
      this.state.holidays.push(newH);
      this.logAudit(userId, userName, `Added Holiday calendar item: ${newH.name}`, 'System Settings');
      this.save();
      return newH;
    }
  };

  auditLogs = {
    getAll: () => this.state.auditLogs
  };

  kpis = {
    getAll: () => this.state.kpis || [],
    create: (kpi: Omit<KPI, 'id'>, userId: string, userName: string) => {
      const newKpi: KPI = { ...kpi, id: `kpi_${Date.now()}` };
      if (!this.state.kpis) this.state.kpis = [];
      this.state.kpis.push(newKpi);
      this.logAudit(userId, userName, `Created career objective KPI: "${newKpi.title}"`, 'Performance');
      this.save();
      return newKpi;
    },
    updateProgress: (id: string, progress: number, userId: string, userName: string) => {
      if (!this.state.kpis) this.state.kpis = [];
      const idx = this.state.kpis.findIndex(k => k.id === id);
      if (idx !== -1) {
        this.state.kpis[idx].progress = progress;
        this.logAudit(userId, userName, `Adjusted progress quotient for KPI objective to ${progress}%`, 'Performance');
        this.save();
        return this.state.kpis[idx];
      }
      return null;
    }
  };
}

export const db = new LocalDB();

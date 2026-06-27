/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Super Admin' | 'HR Manager' | 'Department Manager' | 'Employee';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  employeeId?: string; // Linked employee profile
}

export interface Department {
  id: string;
  name: string;
  code: string;
  managerId?: string; // Link to Employee
  budget?: number;
}

export interface Branch {
  id: string;
  name: string;
  city: string;
  address: string;
}

export interface Employee {
  id: string;
  employeeId: string; // HR-001 etc
  firstName: string;
  lastName: string;
  photoUrl?: string;
  email: string;
  phone: string;
  address: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  departmentId: string;
  designation: string;
  branchId: string;
  managerId?: string; // Link to another Employee
  joiningDate: string;
  employmentStatus: 'Active' | 'On Leave' | 'Terminated' | 'Suspended';
  skills: string[];
  education: string[];
  experience: { company: string; role: string; duration: string }[];
  bankName: string;
  bankAccount: string;
  bankIfsc: string;
  basicSalary: number;
  allowances: { type: string; amount: number }[];
  shiftId: string;
  promotionHistory: { date: string; oldDesignation: string; newDesignation: string; oldSalary: number; newSalary: number }[];
}

export interface Shift {
  id: string;
  name: 'Morning Shift' | 'Evening Shift' | 'Night Shift' | 'Flexible Shift';
  startTime: string;
  endTime: string;
  weeklyOff: string[]; // ['Saturday', 'Sunday']
}

export interface Attendance {
  id: string;
  employeeId: string;
  date: string;
  clockIn?: string;
  clockOut?: string;
  breaks: { start: string; end: string }[];
  workingHours: number; // calculated in decimal
  overtime: number; // calculated in decimal
  status: 'Present' | 'Absent' | 'On Leave' | 'Half Day' | 'Late';
  remarks?: string;
}

export interface AttendanceRequest {
  id: string;
  employeeId: string;
  date: string;
  clockIn: string;
  clockOut: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  leaveType: 'Casual Leave' | 'Sick Leave' | 'Paid Leave' | 'Work From Home' | 'Maternity Leave' | 'Paternity Leave';
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  approvedBy?: string; // Employee ID
  comment?: string;
}

export interface LeaveBalance {
  employeeId: string;
  'Casual Leave': number;
  'Sick Leave': number;
  'Paid Leave': number;
  'Work From Home': number;
  'Maternity Leave': number;
  'Paternity Leave': number;
}

export interface SalaryComponent {
  id: string;
  employeeId: string;
  month: string; // YYYY-MM
  basicSalary: number;
  allowances: number;
  incentives: number;
  bonuses: number;
  deductions: number;
  tax: number;
  overtimeSalary: number;
  netSalary: number;
  status: 'Draft' | 'Approved' | 'Paid';
  paymentDate?: string;
}

export interface JobPosting {
  id: string;
  title: string;
  departmentId: string;
  branchId: string;
  experienceLevel: 'Entry' | 'Mid' | 'Senior' | 'Lead';
  requiredSkills: string[];
  description: string;
  status: 'Draft' | 'Active' | 'Closed';
  createdDate: string;
}

export interface Candidate {
  id: string;
  jobId: string;
  fullName: string;
  email: string;
  phone: string;
  resumeUrl?: string;
  resumeContent?: string; // Text representation for Gemini parser
  matchScore?: number; // Calculated by AI
  matchingReport?: string; // AI Summary
  missingSkills?: string[];
  status: 'Applied' | 'Screened' | 'Interview Scheduled' | 'Shortlisted' | 'Offered' | 'Rejected';
  appliedDate: string;
}

export interface Interview {
  id: string;
  candidateId: string;
  jobId: string;
  interviewerId: string; // EmployeeId (Manager)
  dateTime: string;
  locationType: 'Online' | 'In-Person';
  meetingLink?: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  feedback?: string;
  rating?: number; // 1-5
}

export interface PerformanceReview {
  id: string;
  employeeId: string;
  reviewPeriod: string; // e.g. "Q1 2026", "Annual 2026"
  reviewerId: string; // Manager
  selfRating: number; // 1-5
  managerRating: number;
  selfReview: string;
  managerReview: string;
  kpis: { name: string; target: string; achieved: string; rating: number }[];
  status: 'Draft' | 'Self Reviewed' | 'Manager Reviewed' | 'Finalized';
  aiInsights?: string; // Calculated by Gemini
}

export interface Asset {
  id: string;
  name: string;
  category: 'Laptop' | 'Desktop' | 'Mobile' | 'Monitor' | 'Keyboard' | 'Mouse' | 'ID Card' | 'Access Card';
  serialNumber: string;
  status: 'Available' | 'Assigned' | 'Under Service' | 'Scrapped';
  condition: 'New' | 'Good' | 'Damaged';
  serviceHistory: { date: string; issue: string; cost: number; resolution: string }[];
}

export interface EmployeeAsset {
  id: string;
  employeeId: string;
  assetId: string;
  assignedDate: string;
  returnDate?: string;
  status: 'Active' | 'Returned';
  remarks?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'HR Notice' | 'Announcement' | 'Event' | 'Recognition' | 'Birthday' | 'Work Anniversary';
  createdDate: string;
  authorId: string; // Employee ID
}

export interface Poll {
  id: string;
  question: string;
  options: { text: string; votes: number }[];
  userVotes: { [userId: string]: number }; // userId -> option index
  createdDate: string;
}

export interface Document {
  id: string;
  employeeId: string;
  name: string;
  category: 'Resume' | 'Offer Letter' | 'Appointment Letter' | 'Experience Certificate' | 'ID Proof' | 'Salary Slips' | 'Educational Certificates';
  fileUrl: string;
  uploadedDate: string;
  fileSize: string;
}

export interface Holiday {
  id: string;
  name: string;
  date: string;
  type: 'National' | 'Regional' | 'Restricted';
}

export interface KPI {
  id: string;
  employeeId: string;
  title: string;
  target: string;
  progress: number;
  dueDate: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  module: string;
  timestamp: string;
  ipAddress?: string;
}

export interface DatabaseState {
  employees: Employee[];
  departments: Department[];
  branches: Branch[];
  shifts: Shift[];
  holidays: Holiday[];
  attendance: Attendance[];
  attendanceRequests: AttendanceRequest[];
  leaveRequests: LeaveRequest[];
  leaveBalances: LeaveBalance[];
  payroll: SalaryComponent[];
  jobs: JobPosting[];
  candidates: Candidate[];
  interviews: Interview[];
  performanceReviews: PerformanceReview[];
  assets: Asset[];
  employeeAssets: EmployeeAsset[];
  announcements: Announcement[];
  polls: Poll[];
  auditLogs: AuditLog[];
  kpis: KPI[];
}

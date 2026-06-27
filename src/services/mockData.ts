/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Employee, Department, Branch, Shift, Attendance, LeaveRequest, LeaveBalance, SalaryComponent, JobPosting, Candidate, Interview, PerformanceReview, Asset, EmployeeAsset, Announcement, Poll, Holiday, AuditLog, AttendanceRequest, KPI, DatabaseState } from '../types';

// Standard branches
export const MOCK_BRANCHES: Branch[] = [
  { id: 'b1', name: 'Silicon Valley HQ', city: 'San Jose', address: '100 Innovation Way, San Jose, CA' },
  { id: 'b2', name: 'New York Tech Hub', city: 'New York', address: '500 Madison Ave, New York, NY' },
  { id: 'b3', name: 'London Innovation Center', city: 'London', address: '20 Broadgate, London, UK' },
  { id: 'b4', name: 'Tokyo Research Lab', city: 'Tokyo', address: '3-5-1 Roppongi, Minato-ku, Tokyo' },
  { id: 'b5', name: 'Singapore APAC Office', city: 'Singapore', address: '8 Marina View, Singapore' },
  { id: 'b6', name: 'Sydney Operations', city: 'Sydney', address: '1 Martin Pl, Sydney, NSW' },
  { id: 'b7', name: 'Berlin Engineering', city: 'Berlin', address: '12 Friedrichstraße, Berlin, Germany' },
  { id: 'b8', name: 'Mumbai Development', city: 'Mumbai', address: 'Bandrakurla Complex, Mumbai, India' },
  { id: 'b9', name: 'Toronto Customer Success', city: 'Toronto', address: '250 Yonge St, Toronto, ON' },
  { id: 'b10', name: 'Cape Town Design Studio', city: 'Cape Town', address: '50 Bree St, Cape Town, South Africa' }
];

// Standard departments
export const MOCK_DEPARTMENTS: Department[] = [
  { id: 'd1', name: 'Engineering', code: 'ENG', budget: 1500000 },
  { id: 'd2', name: 'Product Management', code: 'PM', budget: 500000 },
  { id: 'd3', name: 'UI/UX Design', code: 'DSN', budget: 350000 },
  { id: 'd4', name: 'Marketing', code: 'MKT', budget: 600000 },
  { id: 'd5', name: 'Sales', code: 'SLS', budget: 1200000 },
  { id: 'd6', name: 'Human Resources', code: 'HR', budget: 300000 },
  { id: 'd7', name: 'Finance', code: 'FIN', budget: 400000 },
  { id: 'd8', name: 'Legal & Compliance', code: 'LGL', budget: 250000 },
  { id: 'd9', name: 'Customer Support', code: 'CS', budget: 450000 },
  { id: 'd10', name: 'Information Technology', code: 'IT', budget: 350000 },
  { id: 'd11', name: 'Quality Assurance', code: 'QA', budget: 300000 },
  { id: 'd12', name: 'R&D', code: 'RD', budget: 800000 },
  { id: 'd13', name: 'Operations', code: 'OPS', budget: 500000 },
  { id: 'd14', name: 'Analytics & Data', code: 'ANA', budget: 400000 },
  { id: 'd15', name: 'Public Relations', code: 'PR', budget: 200000 },
  { id: 'd16', name: 'Information Security', code: 'SEC', budget: 300000 },
  { id: 'd17', name: 'Business Development', code: 'BD', budget: 450000 },
  { id: 'd18', name: 'Recruitment', code: 'REC', budget: 180000 },
  { id: 'd19', name: 'Payroll & Benefits', code: 'PAY', budget: 150000 },
  { id: 'd20', name: 'Corporate Strategy', code: 'STR', budget: 300000 }
];

// Standard shifts
export const MOCK_SHIFTS: Shift[] = [
  { id: 's1', name: 'Morning Shift', startTime: '09:00', endTime: '18:00', weeklyOff: ['Saturday', 'Sunday'] },
  { id: 's2', name: 'Evening Shift', startTime: '15:00', endTime: '00:00', weeklyOff: ['Saturday', 'Sunday'] },
  { id: 's3', name: 'Night Shift', startTime: '23:00', endTime: '08:00', weeklyOff: ['Thursday', 'Friday'] },
  { id: 's4', name: 'Flexible Shift', startTime: '10:00', endTime: '19:00', weeklyOff: ['Saturday', 'Sunday'] }
];

// Standard Holidays
export const MOCK_HOLIDAYS: Holiday[] = [
  { id: 'h1', name: 'New Year\'s Day', date: '2026-01-01', type: 'National' },
  { id: 'h2', name: 'Good Friday', date: '2026-04-03', type: 'National' },
  { id: 'h3', name: 'Easter Monday', date: '2026-04-06', type: 'Regional' },
  { id: 'h4', name: 'Labour Day', date: '2026-05-01', type: 'National' },
  { id: 'h5', name: 'Memorial Day', date: '2026-05-25', type: 'National' },
  { id: 'h6', name: 'Independence Day', date: '2026-07-04', type: 'National' },
  { id: 'h7', name: 'Thanksgiving Day', date: '2026-11-26', type: 'National' },
  { id: 'h8', name: 'Christmas Day', date: '2026-12-25', type: 'National' },
  { id: 'h9', name: 'Boxing Day', date: '2026-12-26', type: 'Regional' }
];

// Generate 300 employees dynamically
const FIRST_NAMES = [
  'Liam', 'Noah', 'Oliver', 'Elijah', 'William', 'James', 'Benjamin', 'Lucas', 'Henry', 'Alexander',
  'Mason', 'Michael', 'Ethan', 'Daniel', 'Jacob', 'Logan', 'Jackson', 'Levi', 'Sebastian', 'Mateo',
  'Jack', 'Owen', 'Theodore', 'Aiden', 'Samuel', 'Joseph', 'John', 'David', 'Wyatt', 'Carter',
  'Olivia', 'Emma', 'Charlotte', 'Amelia', 'Sophia', 'Isabella', 'Ava', 'Mia', 'Evelyn', 'Harper',
  'Luna', 'Camila', 'Gianna', 'Elizabeth', 'Eleanor', 'Ella', 'Abigail', 'Sofia', 'Avery', 'Scarlett',
  'Emily', 'Aria', 'Penelope', 'Chloe', 'Layla', 'Mila', 'Nora', 'Hazel', 'Madison', 'Ellie'
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts'
];

const SKILL_POOL = [
  'React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Python', 'AWS', 'Docker', 'Kubernetes', 'Project Management',
  'Figma', 'Product Strategy', 'SEO', 'Data Analysis', 'Copywriting', 'Financial Modeling', 'Legal Writing',
  'Intercom', 'Customer Retention', 'Information Security', 'Network Architecture', 'Salesforce', 'Negotiation',
  'Penetration Testing', 'Kubernetes', 'Kotlin', 'Swift', 'D3.js', 'Tailwind CSS', 'GraphQL', 'Next.js'
];

const UNIVERSITY_POOL = [
  'Stanford University', 'MIT', 'UC Berkeley', 'New York University', 'London School of Economics',
  'University of Toronto', 'National University of Singapore', 'University of Melbourne', 'IIT Bombay',
  'Technical University of Munich'
];

const DESIGNATIONS = [
  'Software Engineer', 'Senior Software Engineer', 'Staff Engineer', 'Engineering Manager',
  'Product Manager', 'Senior Product Manager', 'Product Director',
  'UI/UX Designer', 'Lead Designer', 'Marketing Specialist', 'Marketing Manager',
  'Sales Representative', 'Sales Executive', 'Sales Director', 'HR Generalist',
  'HR Business Partner', 'HR Director', 'Financial Analyst', 'Finance Manager',
  'Legal Counsel', 'Support Specialist', 'Support Lead', 'QA Engineer', 'Lead QA',
  'Data Scientist', 'Senior Analyst', 'PR Lead', 'Information Security Specialist',
  'Recruiting Coordinator', 'Senior Recruiter', 'Payroll Administrator'
];

export function generateEmployees(): Employee[] {
  const employees: Employee[] = [];

  // Always seed specific users corresponding to roles so we can log in as them:
  // 1. Super Admin: admin@peopledesk.com (CEO/Super Admin)
  // 2. HR Manager: hr@peopledesk.com (HR Director)
  // 3. Dept Manager: manager@peopledesk.com (Engineering Manager)
  // 4. Employee: employee@peopledesk.com (Software Engineer)

  const adminUser: Employee = {
    id: 'emp_admin',
    employeeId: 'PD-0001',
    firstName: 'Sarah',
    lastName: 'Connor',
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    email: 'admin@peopledesk.com',
    phone: '+1-555-0100',
    address: '101 Admin Blvd, San Jose, CA',
    emergencyContactName: 'John Connor',
    emergencyContactPhone: '+1-555-0101',
    dob: '1985-11-10',
    gender: 'Female',
    departmentId: 'd20', // Corporate Strategy
    designation: 'Chief Executive Officer',
    branchId: 'b1', // Silicon Valley HQ
    joiningDate: '2020-01-01',
    employmentStatus: 'Active',
    skills: ['Executive Leadership', 'Corporate Strategy', 'Financial Oversight', 'Negotiation'],
    education: ['MBA, Stanford University', 'B.S. Economics, UC Berkeley'],
    experience: [
      { company: 'GlobalTech Corp', role: 'VP of Operations', duration: '5 years' },
      { company: 'SaaS Ventures', role: 'Chief Strategy Officer', duration: '4 years' }
    ],
    bankName: 'Silicon Valley Bank',
    bankAccount: '9900112233',
    bankIfsc: 'SVB0001234',
    basicSalary: 22000,
    allowances: [
      { type: 'Housing Allowance', amount: 3000 },
      { type: 'Executive Allowance', amount: 4000 }
    ],
    shiftId: 's4', // Flexible
    promotionHistory: []
  };
  employees.push(adminUser);

  const hrUser: Employee = {
    id: 'emp_hr',
    employeeId: 'PD-0002',
    firstName: 'Michael',
    lastName: 'Scott',
    photoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150',
    email: 'hr@peopledesk.com',
    phone: '+1-555-0200',
    address: '172 Spencer St, Scranton, PA',
    emergencyContactName: 'Holly Flax',
    emergencyContactPhone: '+1-555-0201',
    dob: '1975-03-15',
    gender: 'Male',
    departmentId: 'd6', // HR
    designation: 'HR Director',
    branchId: 'b2', // NY Tech Hub
    joiningDate: '2021-06-15',
    employmentStatus: 'Active',
    skills: ['Employee Relations', 'Conflict Resolution', 'Talent Retention', 'Compliance'],
    education: ['M.S. Human Resources, New York University'],
    experience: [
      { company: 'Dunder Mifflin Paper Co', role: 'Regional Manager', duration: '10 years' }
    ],
    bankName: 'Chase Bank',
    bankAccount: '1122334455',
    bankIfsc: 'CHAS0005678',
    basicSalary: 9500,
    allowances: [
      { type: 'Medical Allowance', amount: 500 },
      { type: 'Travel Allowance', amount: 1000 }
    ],
    shiftId: 's1', // Morning
    promotionHistory: []
  };
  employees.push(hrUser);

  const managerUser: Employee = {
    id: 'emp_manager',
    employeeId: 'PD-0003',
    firstName: 'Linus',
    lastName: 'Torvalds',
    photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    email: 'manager@peopledesk.com',
    phone: '+1-555-0300',
    address: '42 Linux Lane, Portland, OR',
    emergencyContactName: 'Tove Torvalds',
    emergencyContactPhone: '+1-555-0301',
    dob: '1969-12-28',
    gender: 'Male',
    departmentId: 'd1', // Engineering
    designation: 'Engineering Manager',
    branchId: 'b1', // Silicon Valley HQ
    joiningDate: '2022-02-15',
    employmentStatus: 'Active',
    skills: ['C/C++', 'Kernel Development', 'Git', 'System Architecture', 'Team Leadership'],
    education: ['M.S. Computer Science, University of Helsinki'],
    experience: [
      { company: 'Transmeta Corp', role: 'Staff Software Engineer', duration: '6 years' }
    ],
    bankName: 'Wells Fargo',
    bankAccount: '4455667788',
    bankIfsc: 'WF00009876',
    basicSalary: 14000,
    allowances: [
      { type: 'Internet Allowance', amount: 200 },
      { type: 'Performance Incentive', amount: 2000 }
    ],
    shiftId: 's1', // Morning
    promotionHistory: []
  };
  employees.push(managerUser);

  const regularEmployee: Employee = {
    id: 'emp_regular',
    employeeId: 'PD-0004',
    firstName: 'Ada',
    lastName: 'Lovelace',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    email: 'employee@peopledesk.com',
    phone: '+1-555-0400',
    address: '51 Analytical Engine Row, London, UK',
    emergencyContactName: 'Lord Byron',
    emergencyContactPhone: '+1-555-0401',
    dob: '1995-12-10',
    gender: 'Female',
    departmentId: 'd1', // Engineering
    designation: 'Software Engineer',
    branchId: 'b3', // London
    joiningDate: '2023-09-01',
    employmentStatus: 'Active',
    skills: ['TypeScript', 'React', 'Algorithm Design', 'Node.js'],
    education: ['B.S. Mathematics & Computing, University of Oxford'],
    experience: [
      { company: 'Babbage Systems', role: 'Junior Programmer', duration: '2 years' }
    ],
    bankName: 'Barclays Bank',
    bankAccount: '5566778899',
    bankIfsc: 'BARC0001122',
    basicSalary: 6500,
    allowances: [
      { type: 'Work From Home Allowance', amount: 300 }
    ],
    shiftId: 's1', // Morning
    promotionHistory: []
  };
  employees.push(regularEmployee);

  // Link Managers to Departments
  MOCK_DEPARTMENTS[0].managerId = managerUser.id; // Engineering Manager
  MOCK_DEPARTMENTS[5].managerId = hrUser.id; // HR Director
  MOCK_DEPARTMENTS[19].managerId = adminUser.id; // Corp Strategy

  // Generate the remaining 296 employees
  for (let i = 5; i <= 300; i++) {
    const isMale = Math.random() > 0.48;
    const gender = Math.random() > 0.95 ? 'Other' : (isMale ? 'Male' : 'Female');
    const fNames = FIRST_NAMES;
    const lNames = LAST_NAMES;
    const firstName = fNames[Math.floor(Math.random() * fNames.length)];
    const lastName = lNames[Math.floor(Math.random() * lNames.length)];
    const dept = MOCK_DEPARTMENTS[Math.floor(Math.random() * MOCK_DEPARTMENTS.length)];
    const branch = MOCK_BRANCHES[Math.floor(Math.random() * MOCK_BRANCHES.length)];
    const shift = MOCK_SHIFTS[Math.floor(Math.random() * MOCK_SHIFTS.length)];

    // Realistic designation based on department
    let designation = 'Specialist';
    let baseSalary = 4000 + Math.floor(Math.random() * 5000);
    if (dept.id === 'd1') { // Engineering
      const levels = ['Junior Software Engineer', 'Software Engineer', 'Senior Software Engineer', 'Staff Engineer'];
      const level = levels[Math.floor(Math.random() * levels.length)];
      designation = level;
      baseSalary = level.includes('Staff') ? 11000 : level.includes('Senior') ? 8500 : level.includes('Junior') ? 4500 : 6500;
    } else if (dept.id === 'd2') {
      designation = 'Product Manager';
      baseSalary = 7500;
    } else if (dept.id === 'd3') {
      designation = 'UI/UX Designer';
      baseSalary = 6000;
    } else if (dept.id === 'd4') {
      designation = 'Marketing Associate';
      baseSalary = 4800;
    } else if (dept.id === 'd5') {
      designation = 'Sales Manager';
      baseSalary = 6200;
    } else if (dept.id === 'd6') {
      designation = 'HR Associate';
      baseSalary = 5000;
    } else if (dept.id === 'd7') {
      designation = 'Financial Analyst';
      baseSalary = 5500;
    } else if (dept.id === 'd9') {
      designation = 'Support Specialist';
      baseSalary = 3800;
    }

    // Set manager: either linus (emp_manager) for ENG/DSN/PM, or hrUser for HR, or admin for strategy, or department head.
    let managerId: string | undefined = managerUser.id;
    if (dept.id === 'd6' || dept.id === 'd18' || dept.id === 'd19') {
      managerId = hrUser.id;
    } else if (dept.id === 'd20') {
      managerId = adminUser.id;
    }

    // Dynamic photo from unsplash (avatar style faces)
    const picId = 20 + (i % 60);
    const photoUrl = `https://images.unsplash.com/photo-15${picId > 50 ? picId : '34528741775-53994a69daeb'}?w=150`;

    const skills = [
      SKILL_POOL[Math.floor(Math.random() * SKILL_POOL.length)],
      SKILL_POOL[Math.floor(Math.random() * SKILL_POOL.length)],
      SKILL_POOL[Math.floor(Math.random() * SKILL_POOL.length)]
    ].filter((v, idx, arr) => arr.indexOf(v) === idx); // unique skills

    const uni = UNIVERSITY_POOL[Math.floor(Math.random() * UNIVERSITY_POOL.length)];
    const degree = Math.random() > 0.4 ? 'B.S.' : 'M.S.';
    const education = [`${degree} Computer Science, ${uni}`];

    const pad = (num: number, size: number) => {
      let s = num + "";
      while (s.length < size) s = "0" + s;
      return s;
    };

    employees.push({
      id: `emp_${i}`,
      employeeId: `PD-${pad(i, 4)}`,
      firstName,
      lastName,
      photoUrl,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@peopledesk.com`,
      phone: `+1-555-0${100 + i}`,
      address: `${100 + i} Corporate Way, ${branch.city}`,
      emergencyContactName: `${lastName} Parent`,
      emergencyContactPhone: `+1-555-9${100 + i}`,
      dob: `19${75 + Math.floor(Math.random() * 25)}-${pad(1 + Math.floor(Math.random() * 11), 2)}-${pad(1 + Math.floor(Math.random() * 28), 2)}`,
      gender,
      departmentId: dept.id,
      designation,
      branchId: branch.id,
      managerId,
      joiningDate: `202${1 + Math.floor(Math.random() * 4)}-${pad(1 + Math.floor(Math.random() * 11), 2)}-${pad(1 + Math.floor(Math.random() * 28), 2)}`,
      employmentStatus: Math.random() > 0.96 ? 'On Leave' : 'Active',
      skills,
      education,
      experience: [
        { company: 'Former Solutions', role: designation, duration: '2 years' }
      ],
      bankName: 'Global Enterprise Bank',
      bankAccount: `1000${90000000 + i}`,
      bankIfsc: 'GEB0008899',
      basicSalary: baseSalary,
      allowances: [
        { type: 'Housing Benefit', amount: Math.floor(baseSalary * 0.15) },
        { type: 'Wellness Allowance', amount: 150 }
      ],
      shiftId: shift.id,
      promotionHistory: []
    });
  }

  return employees;
}

// Generate recruitment jobs and candidates
export const MOCK_JOBS: JobPosting[] = [
  {
    id: 'job1',
    title: 'Lead React Developer (AI Systems)',
    departmentId: 'd1',
    branchId: 'b1',
    experienceLevel: 'Senior',
    requiredSkills: ['React', 'TypeScript', 'Tailwind CSS', 'GraphQL', 'Node.js'],
    description: 'We are seeking an expert Frontend Engineer with experience building complex state dashboards and integrating LLMs/Gemini APIs into production enterprise platforms.',
    status: 'Active',
    createdDate: '2026-05-10'
  },
  {
    id: 'job2',
    title: 'Senior Product Manager',
    departmentId: 'd2',
    branchId: 'b2',
    experienceLevel: 'Senior',
    requiredSkills: ['Product Strategy', 'Roadmapping', 'Agile', 'Figma'],
    description: 'Lead our next-generation HR automation tools. Define products, coordinate with design/engineering, and establish robust KPIs.',
    status: 'Active',
    createdDate: '2026-06-01'
  },
  {
    id: 'job3',
    title: 'Data Scientist (Sentiment Analysis)',
    departmentId: 'd14',
    branchId: 'b1',
    experienceLevel: 'Mid',
    requiredSkills: ['Python', 'NLP', 'TensorFlow', 'Data Analysis'],
    description: 'Analyze organization surveys, chat sentiments, and feedback pipelines to map corporate morale, risk assessment, and burnout models.',
    status: 'Active',
    createdDate: '2026-06-12'
  },
  {
    id: 'job4',
    title: 'HR Generalist',
    departmentId: 'd6',
    branchId: 'b5',
    experienceLevel: 'Entry',
    requiredSkills: ['Employee Relations', 'Onboarding', 'Intercom'],
    description: 'Manage onboarding, employee self-service queries, and payroll support schedules across our APAC offices.',
    status: 'Active',
    createdDate: '2026-06-18'
  },
  {
    id: 'job5',
    title: 'Executive Legal Assistant',
    departmentId: 'd8',
    branchId: 'b1',
    experienceLevel: 'Mid',
    requiredSkills: ['Legal Writing', 'Compliance', 'Contract Audit'],
    description: 'Support senior legal counsel with employee contract drafting, NDAs, and corporate compliance frameworks.',
    status: 'Draft',
    createdDate: '2026-06-25'
  }
];

export function generateCandidates(): Candidate[] {
  const candidates: Candidate[] = [];
  const names = [
    'Emily Blunt', 'Christopher Nolan', 'Cillian Murphy', 'Robert Downey', 'Florence Pugh',
    'Scarlett Johansson', 'Chris Evans', 'Mark Ruffalo', 'Tom Hiddleston', 'Jeremy Renner',
    'Elizabeth Olsen', 'Paul Bettany', 'Brie Larson', 'Chadwick Boseman', 'Tom Holland',
    'Zendaya', 'Benedict Cumberbatch', 'Rachel McAdams', 'Tilda Swinton', 'Mads Mikkelsen'
  ];

  const jobs = MOCK_JOBS.filter(j => j.status === 'Active');

  // Let's seed 100 candidates
  for (let i = 1; i <= 100; i++) {
    const job = jobs[i % jobs.length];
    const name = names[i % names.length] + ' ' + (100 + i);
    const email = `${name.replace(/\s+/g, '').toLowerCase()}@example.com`;
    const phone = `+1-555-8${200 + i}`;
    const appliedDate = `2026-06-${(i % 25) + 1}`;
    
    // Status distribution
    const statuses: Candidate['status'][] = ['Applied', 'Screened', 'Interview Scheduled', 'Shortlisted', 'Offered', 'Rejected'];
    const status = statuses[i % statuses.length];

    const score = 60 + (i % 38); // 60-98 matching score
    const missing = i % 3 === 0 ? ['GraphQL'] : i % 3 === 1 ? ['NLP'] : [];

    candidates.push({
      id: `cand_${i}`,
      jobId: job.id,
      fullName: name,
      email,
      phone,
      resumeUrl: `https://peopledesk.s3.amazonaws.com/resumes/cand_${i}_resume.pdf`,
      resumeContent: `Expert resume details for ${name}. Highlights of 5+ years experience in software building, team leading. Skills: ${job.requiredSkills.slice(0, 3).join(', ')}. Worked at Google & Netflix. Built interactive Recharts dashboards.`,
      matchScore: score,
      matchingReport: `${name} shows excellent alignment for ${job.title}. Strengths: solid mastery of ${job.requiredSkills.slice(0, 3).join(', ')}. Educational qualifications align perfectly with organizational standard metrics.`,
      missingSkills: missing,
      status,
      appliedDate
    });
  }

  return candidates;
}

// Assets list
export const MOCK_ASSETS: Asset[] = [
  { id: 'as1', name: 'MacBook Pro 16" M3 Max', category: 'Laptop', serialNumber: 'MBP16M3X001', status: 'Assigned', condition: 'New', serviceHistory: [] },
  { id: 'as2', name: 'MacBook Pro 16" M3 Max', category: 'Laptop', serialNumber: 'MBP16M3X002', status: 'Assigned', condition: 'Good', serviceHistory: [] },
  { id: 'as3', name: 'Dell XPS 15 9530', category: 'Laptop', serialNumber: 'DXPS159530A', status: 'Assigned', condition: 'Good', serviceHistory: [] },
  { id: 'as4', name: 'iPhone 15 Pro 256GB', category: 'Mobile', serialNumber: 'IPH15P256GB0', status: 'Assigned', condition: 'Good', serviceHistory: [] },
  { id: 'as5', name: 'LG Ultrafine 32" 4K', category: 'Monitor', serialNumber: 'LGUF324K0012', status: 'Assigned', condition: 'Good', serviceHistory: [] },
  { id: 'as6', name: 'Keychron Q1 Max', category: 'Keyboard', serialNumber: 'KCQ1M004312', status: 'Available', condition: 'New', serviceHistory: [] },
  { id: 'as7', name: 'Logitech MX Master 3S', category: 'Mouse', serialNumber: 'MXM3S00984', status: 'Available', condition: 'Good', serviceHistory: [] },
  { id: 'as8', name: 'HQ Gate Card 01', category: 'Access Card', serialNumber: 'ACC_HQ_001', status: 'Assigned', condition: 'New', serviceHistory: [] },
  { id: 'as9', name: 'NY Gate Card 02', category: 'Access Card', serialNumber: 'ACC_NY_002', status: 'Assigned', condition: 'New', serviceHistory: [] },
  { id: 'as10', name: 'iPad Pro 11"', category: 'Tablet' as any, serialNumber: 'IPADP11M2_0', status: 'Under Service', condition: 'Damaged', serviceHistory: [{ date: '2026-05-15', issue: 'Screen cracked', cost: 250, resolution: 'Replaced glass panel' }] }
];

// Announcements
export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'an1',
    title: 'Q3 Product Strategy Roadmap Kickoff',
    content: 'All hands kickoff meeting on Wednesday at 10 AM PST. We will be unveiling the PeopleDesk AI assistant features, and reviewing performance objectives.',
    category: 'Announcement',
    createdDate: '2026-06-20',
    authorId: 'PD-0001'
  },
  {
    id: 'an2',
    title: 'Company Holiday: Independence Day Weekend',
    content: 'In observance of Independence Day, all offices globally will be closed on Friday, July 3rd. Enjoy the long weekend with your families!',
    category: 'HR Notice',
    createdDate: '2026-06-25',
    authorId: 'PD-0002'
  },
  {
    id: 'an3',
    title: 'Celebrating Linus Torvalds for Lead Kernel Achievement',
    content: 'Please join us in celebrating Linus Torvalds for his 22nd year of contributing to system engineering and orchestrating our main cloud architecture!',
    category: 'Recognition',
    createdDate: '2026-06-26',
    authorId: 'PD-0001'
  }
];

// Polls
export const MOCK_POLLS: Poll[] = [
  {
    id: 'poll1',
    question: 'Where should we host the Annual Team Retreat 2026?',
    options: [
      { text: 'Hawaii, USA', votes: 120 },
      { text: 'Chamonix, France', votes: 85 },
      { text: 'Bali, Indonesia', votes: 145 },
      { text: 'Kyoto, Japan', votes: 190 }
    ],
    userVotes: {},
    createdDate: '2026-06-15'
  }
];

// Leave balance table
export function generateLeaveBalances(employees: Employee[]): LeaveBalance[] {
  return employees.map(emp => ({
    employeeId: emp.id,
    'Casual Leave': 8 + Math.floor(Math.random() * 5),
    'Sick Leave': 5 + Math.floor(Math.random() * 4),
    'Paid Leave': 15 + Math.floor(Math.random() * 8),
    'Work From Home': 20 + Math.floor(Math.random() * 15),
    'Maternity Leave': emp.gender === 'Female' ? 90 : 0,
    'Paternity Leave': emp.gender === 'Male' ? 15 : 0
  }));
}

// Generate past year's worth of payroll history for the first 10 employees to save memory/storage
export function generatePayrollHistory(employees: Employee[]): SalaryComponent[] {
  const list: SalaryComponent[] = [];
  const targetEmps = employees.slice(0, 15); // past year payroll for a selection
  const months = [
    '2025-07', '2025-08', '2025-09', '2025-10', '2025-11', '2025-12',
    '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06'
  ];

  targetEmps.forEach(emp => {
    months.forEach((m, mIdx) => {
      const basic = emp.basicSalary;
      const allowanceSum = emp.allowances.reduce((acc, curr) => acc + curr.amount, 0);
      const bonus = m.endsWith('12') ? 2000 : mIdx % 4 === 0 ? 500 : 0;
      const incentive = mIdx % 2 === 0 ? 300 : 0;
      const deductions = Math.floor(basic * 0.05);
      const tax = Math.floor((basic + allowanceSum + bonus) * 0.12);
      const overtimeSalary = mIdx % 3 === 0 ? 400 : 0;
      const netSalary = basic + allowanceSum + bonus + incentive + overtimeSalary - deductions - tax;

      list.push({
        id: `pay_${emp.id}_${m}`,
        employeeId: emp.id,
        month: m,
        basicSalary: basic,
        allowances: allowanceSum,
        incentives: incentive,
        bonuses: bonus,
        deductions,
        tax,
        overtimeSalary,
        netSalary,
        status: 'Paid',
        paymentDate: `${m}-28`
      });
    });
  });

  return list;
}

// Generate leave requests
export function generateLeaveRequests(employees: Employee[]): LeaveRequest[] {
  const requests: LeaveRequest[] = [
    {
      id: 'leave_1',
      employeeId: 'emp_regular', // Ada
      leaveType: 'Paid Leave',
      startDate: '2026-07-10',
      endDate: '2026-07-15',
      totalDays: 5,
      reason: 'Summer family vacation trip',
      status: 'Pending'
    },
    {
      id: 'leave_2',
      employeeId: 'emp_manager', // Linus
      leaveType: 'Work From Home',
      startDate: '2026-06-25',
      endDate: '2026-06-27',
      totalDays: 2,
      reason: 'Home maintenance / plumbing repairs',
      status: 'Approved',
      approvedBy: 'PD-0001',
      comment: 'Approved. Keep slack active.'
    }
  ];

  // Random requests for some other employees
  const otherEmps = employees.slice(4, 25);
  otherEmps.forEach((emp, index) => {
    const isPending = index % 3 === 0;
    const isApproved = index % 3 === 1;
    const leaveType: LeaveRequest['leaveType'] = index % 4 === 0 ? 'Sick Leave' : index % 4 === 1 ? 'Casual Leave' : 'Paid Leave';
    const day = 10 + (index % 15);
    requests.push({
      id: `leave_rand_${index}`,
      employeeId: emp.id,
      leaveType,
      startDate: `2026-06-${day}`,
      endDate: `2026-06-${day + (index % 3) + 1}`,
      totalDays: (index % 3) + 1,
      reason: index % 2 === 0 ? 'Medical appointment' : 'Personal business at home',
      status: isPending ? 'Pending' : (isApproved ? 'Approved' : 'Rejected'),
      approvedBy: isApproved ? 'PD-0002' : undefined,
      comment: isApproved ? 'Approved by HR Team.' : (index % 3 === 2 ? 'Rejected due to project deadlines' : undefined)
    });
  });

  return requests;
}

// Generate 1 Year of Attendance trends dynamically
// We don't write 300 * 365 attendance rows to avoid localstorage quota overflow!
// Instead, we seed a rich dataset for the current week for everyone, and past 30 days for selected employees,
// and expose helper methods that generate aggregates for the dashboard dynamically.
export function generateCurrentAttendance(employees: Employee[]): Attendance[] {
  const list: Attendance[] = [];
  const todayStr = '2026-06-27'; // matching LOCAL TIME metadata
  const yesterdayStr = '2026-06-26';

  // Seed yesterday's attendance for a high percentage of employees
  employees.forEach(emp => {
    const rand = Math.random();
    if (rand < 0.85) {
      // Present
      const shift = MOCK_SHIFTS.find(s => s.id === emp.shiftId) || MOCK_SHIFTS[0];
      const startHour = parseInt(shift.startTime.split(':')[0]);
      const checkInOffset = (Math.random() - 0.5) * 30; // +/- 15 mins late/early
      const clockIn = `${pad(startHour, 2)}:${pad(Math.floor(30 + checkInOffset), 2)}`;
      const clockOut = `${pad(startHour + 9, 2)}:00`;

      list.push({
        id: `att_${emp.id}_${yesterdayStr}`,
        employeeId: emp.id,
        date: yesterdayStr,
        clockIn,
        clockOut,
        breaks: [{ start: '13:00', end: '13:45' }],
        workingHours: 8.25,
        overtime: 0.25,
        status: checkInOffset > 15 ? 'Late' : 'Present'
      });
    } else if (rand < 0.92) {
      // On Leave
      list.push({
        id: `att_${emp.id}_${yesterdayStr}`,
        employeeId: emp.id,
        date: yesterdayStr,
        breaks: [],
        workingHours: 0,
        overtime: 0,
        status: 'On Leave',
        remarks: 'Approved sick leave'
      });
    } else {
      // Absent / WFH
      list.push({
        id: `att_${emp.id}_${yesterdayStr}`,
        employeeId: emp.id,
        date: yesterdayStr,
        breaks: [],
        workingHours: 0,
        overtime: 0,
        status: 'Absent'
      });
    }
  });

  // Seed today's attendance (Active clocks!)
  // Linear demo: CEO (Sarah - emp_admin) clocked in, HR clocked in, Linus clocked in, regular clocked in
  const todayIn = ['emp_admin', 'emp_hr', 'emp_manager', 'emp_regular'];
  todayIn.forEach(empId => {
    list.push({
      id: `att_${empId}_${todayStr}`,
      employeeId: empId,
      date: todayStr,
      clockIn: '08:52',
      breaks: [],
      workingHours: 0,
      overtime: 0,
      status: 'Present'
    });
  });

  // Let's clock in another 140 employees for today
  employees.slice(4, 144).forEach(emp => {
    list.push({
      id: `att_${emp.id}_${todayStr}`,
      employeeId: emp.id,
      date: todayStr,
      clockIn: '09:05',
      breaks: [],
      workingHours: 0,
      overtime: 0,
      status: 'Present'
    });
  });

  return list;
}

function pad(num: number, size: number) {
  let s = num + "";
  while (s.length < size) s = "0" + s;
  return s;
}

// Generate performance reviews
export function generatePerformanceReviews(employees: Employee[]): PerformanceReview[] {
  return [
    {
      id: 'perf_1',
      employeeId: 'emp_regular', // Ada
      reviewPeriod: 'Annual 2025',
      reviewerId: 'emp_manager', // Linus
      selfRating: 4,
      managerRating: 5,
      selfReview: 'I successfully spearheaded the refactoring of our HR custom dashboards and integrated full TypeScript types. I also reduced load time by 30%.',
      managerReview: 'Ada is an outstanding asset. Her attention to typography, layout, and pixel perfection is exemplary. Extremely strong engineering fundamentals.',
      kpis: [
        { name: 'Core Feature Delivery', target: '95% sprint completion', achieved: '98%', rating: 5 },
        { name: 'Dashboard Optimization', target: '< 2s load time', achieved: '1.4s', rating: 5 },
        { name: 'Documentation Coverage', target: '80% APIs documented', achieved: '85%', rating: 4 }
      ],
      status: 'Finalized',
      aiInsights: 'Candidate exhibits exceptionally high performance (Overall: 5/5). Key strengths: Frontend architecture and performance tuning. Highly recommended for promotion to Senior Software Engineer.'
    }
  ];
}

// System audit logs
export const MOCK_AUDIT_LOGS: AuditLog[] = [
  { id: 'al_1', userId: 'PD-0001', userName: 'Sarah Connor', action: 'Approved Leave Request (Linus Torvalds)', module: 'Leave Management', timestamp: '2026-06-25 10:14:02' },
  { id: 'al_2', userId: 'PD-0002', userName: 'Michael Scott', action: 'Created Career Posting (Lead React Developer)', module: 'Recruitment', timestamp: '2026-06-26 14:30:15' },
  { id: 'al_3', userId: 'PD-0001', userName: 'Sarah Connor', action: 'Adjusted Company Settings', module: 'System Settings', timestamp: '2026-06-27 01:22:48' }
];

export const MOCK_KPIS: KPI[] = [
  { id: 'k1', employeeId: 'emp_regular', title: 'Dashboard Performance Tuning', target: 'Load time < 2 seconds', progress: 85, dueDate: '2026-07-31' },
  { id: 'k2', employeeId: 'emp_regular', title: 'TypeScript Conversion Coverage', target: '100% strict modes', progress: 95, dueDate: '2026-08-15' },
  { id: 'k3', employeeId: 'emp_admin', title: 'HR Portal Security Review', target: 'Zero critical leaks', progress: 100, dueDate: '2026-06-30' }
];

export function createInitialDatabase(): DatabaseState {
  const employees = generateEmployees();
  const candidates = generateCandidates();
  const leaveBalances = generateLeaveBalances(employees);
  const payroll = generatePayrollHistory(employees);
  const leaveRequests = generateLeaveRequests(employees);
  const attendance = generateCurrentAttendance(employees);
  const performanceReviews = generatePerformanceReviews(employees);

  // Seed employee asset mappings
  const employeeAssets: EmployeeAsset[] = [
    { id: 'ea1', employeeId: 'emp_admin', assetId: 'as1', assignedDate: '2026-01-01', status: 'Active' },
    { id: 'ea2', employeeId: 'emp_hr', assetId: 'as2', assignedDate: '2026-01-01', status: 'Active' },
    { id: 'ea3', employeeId: 'emp_manager', assetId: 'as3', assignedDate: '2026-01-01', status: 'Active' },
    { id: 'ea4', employeeId: 'emp_regular', assetId: 'as4', assignedDate: '2026-01-01', status: 'Active' }
  ];

  return {
    employees,
    departments: MOCK_DEPARTMENTS,
    branches: MOCK_BRANCHES,
    shifts: MOCK_SHIFTS,
    holidays: MOCK_HOLIDAYS,
    attendance,
    attendanceRequests: [],
    leaveRequests,
    leaveBalances,
    payroll,
    jobs: MOCK_JOBS,
    candidates,
    interviews: [
      { id: 'int1', candidateId: 'cand_1', jobId: 'job1', interviewerId: 'emp_manager', dateTime: '2026-06-28 14:00', locationType: 'Online', status: 'Scheduled' }
    ],
    performanceReviews,
    assets: MOCK_ASSETS,
    employeeAssets,
    announcements: MOCK_ANNOUNCEMENTS,
    polls: MOCK_POLLS,
    auditLogs: MOCK_AUDIT_LOGS,
    kpis: MOCK_KPIS
  };
}

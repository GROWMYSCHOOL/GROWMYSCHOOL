import { Enquiry, ErpRecord, School, Staff, Student } from '../types';

export const SEED_SCHOOLS: School[] = [
  {
    id: 'oakridge-discovery',
    name: 'Oakridge Discovery Academy',
    code: 'ODA-01',
    city: 'Bengaluru',
    board: 'CBSE + Inquiry',
    plan: 'Universe',
    status: 'active',
    primaryColor: '#0B3966',
    tagline: 'Where Every Mind Finds Its Universe',
    domain: 'oakridge.growmyschool.app',
    studentCount: 1248,
    teacherCount: 84,
  },
  {
    id: 'bluebell-creative',
    name: 'Bluebell Creative School',
    code: 'BCS-02',
    city: 'Pune',
    board: 'ICSE',
    plan: 'Sprout',
    status: 'active',
    primaryColor: '#1B8F3A',
    tagline: 'Curiosity Rooted in Craft and Compassion',
    domain: 'bluebell.growmyschool.app',
    studentCount: 740,
    teacherCount: 52,
  },
  {
    id: 'horizon-stem',
    name: 'Horizon STEM Collegiate',
    code: 'HSC-03',
    city: 'Hyderabad',
    board: 'IB Continuum',
    plan: 'Enterprise',
    status: 'active',
    primaryColor: '#E85B1C',
    tagline: 'Inventing Tomorrow Inside Studio Classrooms',
    domain: 'horizon.growmyschool.app',
    studentCount: 1680,
    teacherCount: 118,
  },
  {
    id: 'greenfield-montessori',
    name: 'Greenfield Montessori House',
    code: 'GMH-04',
    city: 'Jaipur',
    board: 'Montessori',
    plan: 'Seed',
    status: 'trial',
    primaryColor: '#D9820B',
    tagline: 'Small Hands Building Big Ideas',
    domain: 'greenfield.growmyschool.app',
    studentCount: 310,
    teacherCount: 24,
  },
];

export const SEED_STUDENTS: Student[] = [
  { id: 'stu-001', schoolId: 'oakridge-discovery', admissionNo: 'ODA-2026-101', name: 'Aarav Kulkarni', grade: 'Grade 9', section: 'A', rollNo: '04', house: 'Cedar', attendancePct: 96.4, feeStatus: 'Paid', gpa: 9.2 },
  { id: 'stu-002', schoolId: 'oakridge-discovery', admissionNo: 'ODA-2026-102', name: 'Meera Nair', grade: 'Grade 10', section: 'B', rollNo: '11', house: 'Maple', attendancePct: 98.1, feeStatus: 'Paid', gpa: 9.6 },
  { id: 'stu-003', schoolId: 'oakridge-discovery', admissionNo: 'ODA-2026-103', name: 'Vihaan Deshmukh', grade: 'Grade 6', section: 'A', rollNo: '07', house: 'Willow', attendancePct: 91.5, feeStatus: 'Partial', gpa: 8.4 },
  { id: 'stu-004', schoolId: 'oakridge-discovery', admissionNo: 'ODA-2026-104', name: 'Ananya Verma', grade: 'Grade 11', section: 'Science', rollNo: '02', house: 'Pine', attendancePct: 94.8, feeStatus: 'Due', gpa: 9.1 },
  { id: 'stu-005', schoolId: 'oakridge-discovery', admissionNo: 'ODA-2026-105', name: 'Rohan Iyer', grade: 'Grade 4', section: 'C', rollNo: '19', house: 'Cedar', attendancePct: 97.2, feeStatus: 'Paid', gpa: 8.9 },
  { id: 'stu-006', schoolId: 'oakridge-discovery', admissionNo: 'ODA-2026-106', name: 'Diya Sengupta', grade: 'Grade 8', section: 'B', rollNo: '14', house: 'Maple', attendancePct: 95.0, feeStatus: 'Paid', gpa: 9.4 },
  { id: 'stu-007', schoolId: 'oakridge-discovery', admissionNo: 'ODA-2026-107', name: 'Kabir Mehta', grade: 'Grade 12', section: 'Commerce', rollNo: '08', house: 'Willow', attendancePct: 89.2, feeStatus: 'Pending', gpa: 8.2 },
  { id: 'stu-008', schoolId: 'oakridge-discovery', admissionNo: 'ODA-2026-108', name: 'Ishita Rao', grade: 'Grade 2', section: 'A', rollNo: '03', house: 'Pine', attendancePct: 99.0, feeStatus: 'Paid', gpa: 9.5 },
];

export const SEED_STAFF: Staff[] = [
  { id: 'stf-001', schoolId: 'oakridge-discovery', empId: 'EMP-101', name: 'Dr. Kavita Menon', department: 'Leadership', subject: 'Educational Design', roleTitle: 'Principal', status: 'Active' },
  { id: 'stf-002', schoolId: 'oakridge-discovery', empId: 'EMP-104', name: 'Arjun Subramanian', department: 'Sciences', subject: 'Physics & Robotics', roleTitle: 'Head of STEM', status: 'Active' },
  { id: 'stf-003', schoolId: 'oakridge-discovery', empId: 'EMP-112', name: 'Neha Chaturvedi', department: 'Humanities', subject: 'Literature & History', roleTitle: 'Senior Faculty', status: 'Active' },
  { id: 'stf-004', schoolId: 'oakridge-discovery', empId: 'EMP-118', name: 'Sandeep Joshi', department: 'Mathematics', subject: 'Applied Mathematics', roleTitle: 'Curriculum Lead', status: 'Active' },
  { id: 'stf-005', schoolId: 'oakridge-discovery', empId: 'EMP-125', name: 'Priya Krishnan', department: 'Arts & Studio', subject: 'Ceramics & Visual Art', roleTitle: 'Studio Director', status: 'On Leave' },
  { id: 'stf-006', schoolId: 'oakridge-discovery', empId: 'EMP-131', name: 'Vikramaditya Bhat', department: 'Operations', subject: 'Fleet Safety', roleTitle: 'Transport Manager', status: 'Active' },
  { id: 'stf-007', schoolId: 'oakridge-discovery', empId: 'EMP-136', name: 'Farah Siddiqui', department: 'Library', subject: 'Information Science', roleTitle: 'Chief Librarian', status: 'Active' },
];

export const SEED_ENQUIRIES: Enquiry[] = [
  { id: 'enq-001', schoolId: 'oakridge-discovery', studentName: 'Reyansh Patil', grade: 'Grade 1', parentName: 'Sneha Patil', stage: 'Tour Scheduled', followUpDate: '2026-12-31', notes: 'Interested in outdoor garden classroom and transport Route 4.' },
  { id: 'enq-002', schoolId: 'oakridge-discovery', studentName: 'Aisha Kapoor', grade: 'Grade 6', parentName: 'Rajesh Kapoor', stage: 'Interview', followUpDate: '2027-01-03', notes: 'Strong robotics portfolio from previous school.' },
  { id: 'enq-003', schoolId: 'oakridge-discovery', studentName: 'Devika Menon', grade: 'Nursery', parentName: 'Harish Menon', stage: 'New Lead', followUpDate: '2027-01-04', notes: 'Requested brochure and fee installment schedule.' },
  { id: 'enq-004', schoolId: 'oakridge-discovery', studentName: 'Siddharth Rao', grade: 'Grade 9', parentName: 'Lakshmi Rao', stage: 'Offered', followUpDate: '2027-01-02', notes: 'Scholarship interview cleared; awaiting confirmation.' },
  { id: 'enq-005', schoolId: 'oakridge-discovery', studentName: 'Tara Sen', grade: 'Grade 4', parentName: 'Anirudh Sen', stage: 'Test Pending', followUpDate: '2027-01-06', notes: 'Readiness check scheduled in Reading Room B.' },
  { id: 'enq-006', schoolId: 'oakridge-discovery', studentName: 'Kian Malhotra', grade: 'Grade 11', parentName: 'Pooja Malhotra', stage: 'Confirmed', followUpDate: '2027-01-10', notes: 'Tuition deposit received; uniform kit pending pickup.' },
];

export const SEED_RECORDS: ErpRecord[] = [
  // Fees
  { id: 'rec-fee-1', schoolId: 'oakridge-discovery', module: 'fee', title: 'Term 3 Tuition — Aarav Kulkarni', subtitle: 'ODA-2026-101 · Grade 9A', category: 'Tuition', status: 'Paid', amount: 42500, dateLabel: '2026-12-12' },
  { id: 'rec-fee-2', schoolId: 'oakridge-discovery', module: 'fee', title: 'Term 3 Tuition — Ananya Verma', subtitle: 'ODA-2026-104 · Grade 11 Sci', category: 'Tuition', status: 'Due', amount: 54000, dateLabel: '2027-01-08' },
  { id: 'rec-fee-3', schoolId: 'oakridge-discovery', module: 'fee', title: 'Transport Route 4 — Vihaan Deshmukh', subtitle: 'ODA-2026-103 · Grade 6A', category: 'Transport', status: 'Partial', amount: 11200, dateLabel: '2027-01-05' },
  // Expenses
  { id: 'rec-exp-1', schoolId: 'oakridge-discovery', module: 'expense', title: 'Solar Micro-Lab Sensor Kits', subtitle: 'Physics & Robotics Dept', category: 'Academic Supplies', status: 'Approved', amount: 68400, dateLabel: '2026-12-18' },
  { id: 'rec-exp-2', schoolId: 'oakridge-discovery', module: 'expense', title: 'Campus Rainwater Filter Service', subtitle: 'Facilities Maintenance', category: 'Infrastructure', status: 'Paid', amount: 24000, dateLabel: '2026-12-21' },
  // Payroll
  { id: 'rec-pay-1', schoolId: 'oakridge-discovery', module: 'payroll', title: 'December Faculty Payroll Batch', subtitle: '84 educators & specialists', category: 'Salaries', status: 'Processed', amount: 4680000, dateLabel: '2026-12-28' },
  // Homework
  { id: 'rec-hw-1', schoolId: 'oakridge-discovery', module: 'homework', title: 'Watershed Filtration Sketch', subtitle: 'Grade 9A · Environmental Science', category: 'Science', status: 'Active', dateLabel: 'Due Jan 3' },
  { id: 'rec-hw-2', schoolId: 'oakridge-discovery', module: 'homework', title: 'Linear Functions Field Log', subtitle: 'Grade 8B · Mathematics', category: 'Math', status: 'Active', dateLabel: 'Due Jan 4' },
  // Assignments
  { id: 'rec-asg-1', schoolId: 'oakridge-discovery', module: 'assignment', title: 'Urban Canopy Biodiversity Survey', subtitle: 'Grade 10B · Biology Lab', category: 'Project', status: 'Submitted', dateLabel: 'Due Jan 7' },
  // Notices
  { id: 'rec-not-1', schoolId: 'oakridge-discovery', module: 'notice', title: 'Winter Science Exhibition Floor Plan Released', subtitle: 'All Grades · Main Courtyard & Maker Lab', category: 'Academic', status: 'Published', dateLabel: '2026-12-29' },
  { id: 'rec-not-2', schoolId: 'oakridge-discovery', module: 'notice', title: 'Parent-Teacher Conference Slot Booking Open', subtitle: 'Grades 1–12 · Jan 16 & Jan 17', category: 'Community', status: 'Published', dateLabel: '2026-12-27' },
  // Events
  { id: 'rec-evt-1', schoolId: 'oakridge-discovery', module: 'event', title: 'Annual Maker & Design Festival 2027', subtitle: 'Open campus showcase with 62 student booths', category: 'Exhibition', status: 'Upcoming', dateLabel: '2027-01-24' },
  { id: 'rec-evt-2', schoolId: 'oakridge-discovery', module: 'event', title: 'Inter-House Athletics Finals', subtitle: 'Track & Field Arena · 8:30 AM', category: 'Sports', status: 'Upcoming', dateLabel: '2027-02-06' },
  // Exams & Results
  { id: 'rec-exm-1', schoolId: 'oakridge-discovery', module: 'exam', title: 'Term 2 Pre-Board Assessments', subtitle: 'Grades 10 & 12 · Morning Session', category: 'Terminal', status: 'Scheduled', dateLabel: '2027-02-12' },
  { id: 'rec-res-1', schoolId: 'oakridge-discovery', module: 'result', title: 'Unit Assessment 2 — Grade 9A', subtitle: 'Class Average 87.4% · 34 evaluated', category: 'Published', status: 'Verified', dateLabel: '2026-12-19' },
  // Library
  { id: 'rec-lib-1', schoolId: 'oakridge-discovery', module: 'library', title: 'A Brief History of Time (Illustrated)', subtitle: 'ISBN 978-0553109535 · Shelf C-14', category: 'Physics', status: 'Issued', dateLabel: 'Due Jan 12' },
  { id: 'rec-lib-2', schoolId: 'oakridge-discovery', module: 'library', title: 'The Overstory — Richard Powers', subtitle: 'ISBN 978-0393635522 · Shelf L-08', category: 'Fiction', status: 'Available', dateLabel: '3 Copies' },
  // Transport
  { id: 'rec-trp-1', schoolId: 'oakridge-discovery', module: 'transport', title: 'Route 04 — Indiranagar Express', subtitle: 'KA-01-GS-4022 · Driver: Ramesh Gowda · 38 students', category: 'Bus Fleet', status: 'On Route', dateLabel: 'ETA 7:48 AM' },
  { id: 'rec-trp-2', schoolId: 'oakridge-discovery', module: 'transport', title: 'Route 09 — Whitefield Loop', subtitle: 'KA-01-GS-4088 · Driver: Mahesh Kumar · 34 students', category: 'Bus Fleet', status: 'Standby', dateLabel: 'Depot Bay 3' },
  // Inventory
  { id: 'rec-inv-1', schoolId: 'oakridge-discovery', module: 'inventory', title: 'Compound Optical Microscopes (40x–1000x)', subtitle: 'Bio Lab 2 · 28 units active', category: 'Lab Gear', status: 'In Stock', amount: 28, dateLabel: 'Audited Dec 15' },
  // Leaves
  { id: 'rec-lev-1', schoolId: 'oakridge-discovery', module: 'leave', title: 'Priya Krishnan — Medical Leave', subtitle: 'Arts & Studio · 3 days', category: 'Faculty', status: 'Approved', dateLabel: 'Dec 29–31' },
  // Certificates
  { id: 'rec-crt-1', schoolId: 'oakridge-discovery', module: 'certificate', title: 'National Robotics Merit — Meera Nair', subtitle: 'Cert #GMS-2026-8841 · QR Verified', category: 'Merit', status: 'Issued', dateLabel: '2026-12-10' },
  // Visitors
  { id: 'rec-vis-1', schoolId: 'oakridge-discovery', module: 'visitor', title: 'Dr. Anand Rao — Guest Architect', subtitle: 'Host: Principal · Sustainability Studio Tour', category: 'Guest', status: 'Checked In', dateLabel: '10:15 AM' },
  // Courses / LMS
  { id: 'rec-crs-1', schoolId: 'oakridge-discovery', module: 'course', title: 'Foundations of Ecological Engineering', subtitle: '8 video lessons · 2 lab challenges', category: 'STEM', status: 'Active', dateLabel: '74% Avg' },
  { id: 'rec-crs-2', schoolId: 'oakridge-discovery', module: 'course', title: 'Visual Storytelling & Editorial Design', subtitle: '6 studio demos · Final zine capstone', category: 'Arts', status: 'Active', dateLabel: '62% Avg' },
  // Student Goals & Achievements
  { id: 'rec-gol-1', schoolId: 'oakridge-discovery', module: 'goal', title: 'Complete Solar Desalination Prototype', subtitle: 'Target: Annual Maker Festival booth', category: 'STEM', status: 'In Progress', dateLabel: 'Jan 24' },
  { id: 'rec-ach-1', schoolId: 'oakridge-discovery', module: 'achievement', title: 'State Junior Chess Runner-Up', subtitle: 'Aarav Kulkarni · Grade 9A', category: 'Sports', status: 'Awarded', dateLabel: 'Nov 2026' },
  // Tickets
  { id: 'rec-tkt-1', schoolId: 'oakridge-discovery', module: 'ticket', title: 'Add Sibling Pickup Pass for Grade 2A', subtitle: 'Raised by Parent · Ishita Rao', category: 'Transport', status: 'Open', dateLabel: 'Today' },
  // Audit logs
  { id: 'rec-aud-1', schoolId: 'oakridge-discovery', module: 'audit', title: 'Role Permissions Policy Updated', subtitle: 'Firestore tenant isolation verified', category: 'Security', status: 'Logged', dateLabel: '2026-12-30' },
  // Communication
  { id: 'rec-com-1', schoolId: 'oakridge-discovery', module: 'communication', title: 'Winter Exhibition Parent Invite', subtitle: 'Sent to 1,248 families · 94% read', category: 'Broadcast', status: 'Delivered', dateLabel: '2026-12-28' },
  // Classes, Sections, Subjects, Sessions
  { id: 'rec-cls-1', schoolId: 'oakridge-discovery', module: 'class', title: 'Grade 9 — Discovery Cohort', subtitle: '3 sections · 96 students · Homeroom Block C', category: 'Middle/Senior', status: 'Active', dateLabel: '2026–27' },
  { id: 'rec-sec-1', schoolId: 'oakridge-discovery', module: 'section', title: 'Grade 9 · Section A (Cedar)', subtitle: '32 students · Mentor: Arjun Subramanian', category: 'Section', status: 'Active', dateLabel: 'Room C-204' },
  { id: 'rec-sub-1', schoolId: 'oakridge-discovery', module: 'subject', title: 'Applied Physics & Maker Lab', subtitle: '6 periods/week · Lab + Theory', category: 'Core STEM', status: 'Active', dateLabel: 'CBSE + Studio' },
  { id: 'rec-ses-1', schoolId: 'oakridge-discovery', module: 'session', title: 'Academic Session 2026–27', subtitle: 'April 2026 – March 2027 · 3 Terms', category: 'Current', status: 'Active', dateLabel: 'Term 3' },
  { id: 'rec-att-1', schoolId: 'oakridge-discovery', module: 'attendance', title: 'Grade 9A Daily Roll Call', subtitle: '31 Present · 1 Absent · 0 Late', category: 'Attendance', status: 'Recorded', dateLabel: 'Today' },
  { id: 'rec-gal-1', schoolId: 'oakridge-discovery', module: 'gallery', title: 'Monsoon Courtyard Sketching', subtitle: '42 curated student ink & watercolor plates', category: 'Arts', status: 'Published', dateLabel: 'Sep 2026' },
];

export const ENROLLMENT_SERIES = [
  { month: 'Jul', students: 1120, attendance: 94.2, fees: 91 },
  { month: 'Aug', students: 1148, attendance: 95.8, fees: 93 },
  { month: 'Sep', students: 1176, attendance: 94.9, fees: 95 },
  { month: 'Oct', students: 1205, attendance: 96.1, fees: 94 },
  { month: 'Nov', students: 1228, attendance: 95.4, fees: 96 },
  { month: 'Dec', students: 1248, attendance: 96.6, fees: 97 },
];

export const SAAS_REVENUE_SERIES = [
  { month: 'Jul', mrr: 184000, schools: 26 },
  { month: 'Aug', mrr: 212000, schools: 31 },
  { month: 'Sep', mrr: 248000, schools: 36 },
  { month: 'Oct', mrr: 289000, schools: 42 },
  { month: 'Nov', mrr: 326000, schools: 47 },
  { month: 'Dec', mrr: 374000, schools: 54 },
];

export const SUBJECT_MASTERY_SERIES = [
  { subject: 'Math', score: 91, classAvg: 81 },
  { subject: 'Physics', score: 94, classAvg: 83 },
  { subject: 'Literature', score: 88, classAvg: 82 },
  { subject: 'Biology', score: 86, classAvg: 79 },
  { subject: 'Design', score: 96, classAvg: 86 },
  { subject: 'History', score: 85, classAvg: 78 },
];

export const TIMETABLE_DATA = [
  { slot: '08:30 – 09:15', mon: 'Applied Math', tue: 'Physics Lab', wed: 'Literature', thu: 'Applied Math', fri: 'Maker Studio' },
  { slot: '09:20 – 10:05', mon: 'Literature', tue: 'Physics Lab', wed: 'Applied Math', thu: 'Biology', fri: 'Design Thinking' },
  { slot: '10:25 – 11:10', mon: 'History', tue: 'Literature', wed: 'Computer Sci', thu: 'World Lang', fri: 'Physical Ed' },
  { slot: '11:15 – 12:00', mon: 'Robotics', tue: 'Applied Math', wed: 'Ceramics Art', thu: 'Literature', fri: 'Library Research' },
  { slot: '12:45 – 13:30', mon: 'Biology', tue: 'World Lang', wed: 'Physical Ed', thu: 'History', fri: 'House Assembly' },
  { slot: '13:35 – 14:20', mon: 'Music Studio', tue: 'Economics', wed: 'Applied Math', thu: 'Robotics', fri: 'Club Hour' },
];

export const PUBLIC_TESTIMONIALS = [
  {
    quote: 'Within one term our daughter went from quietly memorizing textbook lines to presenting a working rainwater filter model at the courtyard exhibition.',
    name: 'Shruti Deshpande',
    role: 'Parent of Grade 7 learner',
    outcome: 'Increased independent project participation',
  },
  {
    quote: 'Attendance roll call, homework feedback, and parent updates moved from three scattered notebooks into one calm morning routine.',
    name: 'Arjun Subramanian',
    role: 'Head of STEM, Oakridge Discovery Academy',
    outcome: 'Saves roughly 5.5 hours per week on administration',
  },
  {
    quote: 'Seeing our entire school group across cities—admissions, collections, and academic health—inside one isolated workspace changed how our trustees govern.',
    name: 'Rajeshwari Kulkarni',
    role: 'Trustee, Horizon & Oakridge Group',
    outcome: '4 independent campuses governed on one system',
  },
];

export const STUDENT_PROJECTS = [
  {
    title: 'Solar-Powered Classroom Air Purifier',
    student: 'Meera Nair & Team',
    grade: 'Grade 10B',
    category: 'STEM',
    summary: 'Low-wattage HEPA airflow unit combining recycled cedar louvers with solar charging.',
  },
  {
    title: 'Living Map of Local Pollinators',
    student: 'Diya Sengupta',
    grade: 'Grade 8B',
    category: 'Ecology',
    summary: 'Field illustration atlas cataloging 26 native butterfly and bee species around campus.',
  },
  {
    title: 'Voices of the Courtyard — Oral History',
    student: 'Aarav Kulkarni',
    grade: 'Grade 9A',
    category: 'Humanities',
    summary: 'Bilingual audio documentary preserving stories from 14 neighborhood craftspeople.',
  },
  {
    title: 'Tactile Geometry Blocks for Early Years',
    student: 'Ananya Verma',
    grade: 'Grade 11 Sci',
    category: 'Design',
    summary: '3D-milled wooden fraction puzzles co-tested with Pre-Primary learners.',
  },
];

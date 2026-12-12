import fs from 'fs';
import path from 'path';
import type { OrgUnit, StaffProfile } from '@/types';

function hashPassword(password: string): string {
  return `hash:${password}`;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function resolveOrgUnitId(faculty: string, dept: string, orgUnits: OrgUnit[]): string {
  const deptLower = dept.toLowerCase();
  const facLower = faculty.toLowerCase();
  const deptMatch = orgUnits.find(
    (u) => u.name.toLowerCase() === deptLower || (deptLower.length > 3 && u.name.toLowerCase().includes(deptLower))
  );
  if (deptMatch) return deptMatch.id;
  if (facLower === 'bursary') return 'org-bursary-dir';
  if (facLower === 'registry') return 'org-reg-dir';
  const facMatch = orgUnits.find(
    (u) => u.name.toLowerCase() === facLower || (facLower.length > 3 && u.name.toLowerCase().includes(facLower))
  );
  return facMatch?.id || 'org-reg-dir';
}

function makeStaff(
  partial: Partial<StaffProfile> & {
    id: string;
    staffCode: string;
    title: string;
    staffName: string;
    email: string;
    phoneNumber: string;
    faculty: string;
    dept: string;
    designation: string;
    bankName: string;
    accountNo: string;
    orgUnitId: string;
    role: StaffProfile['role'];
    passwordHash: string;
    createdAt: string;
  }
): StaffProfile {
  const fullName = partial.fullName || `${partial.title} ${partial.staffName}`.trim();
  return {
    sn: partial.sn,
    id: partial.id,
    staffCode: partial.staffCode,
    staffId: partial.staffCode,
    title: partial.title,
    staffName: partial.staffName,
    fullName,
    sex: partial.sex || 'Male',
    grade: partial.grade || '10',
    step: partial.step || '05',
    dateOfBirth: partial.dateOfBirth || '01-Jan-1980',
    payrollStatus: partial.payrollStatus || 'Active',
    faculty: partial.faculty,
    dept: partial.dept,
    employeeCat: partial.employeeCat || 'SENIOR STAFF',
    designation: partial.designation,
    dateOfEmp: partial.dateOfEmp || '01-Jan-2015',
    dateOfAssum: partial.dateOfAssum || '01-Jan-2015',
    appStatus: partial.appStatus || 'PERMANENT',
    terminalDate: partial.terminalDate || '02-Oct-2090',
    bankName: partial.bankName,
    accountNo: partial.accountNo,
    salaryGroup: partial.salaryGroup || 'MAIN CAMPUS',
    phoneNumber: partial.phoneNumber,
    phone: partial.phoneNumber,
    email: partial.email,
    orgUnitId: partial.orgUnitId,
    role: partial.role,
    bursaryUnit: partial.bursaryUnit,
    status: partial.status || 'active',
    mustChangePassword: partial.mustChangePassword ?? false,
    passwordHash: partial.passwordHash,
    createdAt: partial.createdAt,
    updatedAt: partial.createdAt,
  };
}

export function buildSeedStaff(orgUnits: OrgUnit[]): StaffProfile[] {
  const ts = new Date().toISOString();
  const coreStaff: StaffProfile[] = [
    makeStaff({
      id: 'staff-superadmin',
      staffCode: 'P.00001',
      title: 'DR.',
      staffName: 'ADEWALE OKONKWO',
      fullName: 'Dr. Adewale Okonkwo',
      email: 'admin@oauife.edu.ng',
      phoneNumber: '08031000001',
      faculty: 'ICT DIRECTORATE',
      dept: 'ICT DIRECTORATE',
      designation: 'Systems Administrator',
      grade: '15',
      step: '05',
      bankName: 'First Bank of Nigeria Plc',
      accountNo: '2001234567',
      orgUnitId: 'org-ict-dir',
      role: 'superadmin',
      mustChangePassword: false,
      passwordHash: hashPassword('Admin@1234'),
      createdAt: ts,
    }),
    makeStaff({
      id: 'staff-bursary-01',
      staffCode: 'P.02001',
      title: 'MR.',
      staffName: 'EMEKA OBI',
      fullName: 'Mr. Emeka Obi',
      email: 'emeka.obi@oauife.edu.ng',
      phoneNumber: '08031000002',
      faculty: 'BURSARY',
      dept: 'BURSARY DIRECTORATE',
      designation: 'Senior Executive Officer (Bursary)',
      grade: '09',
      step: '04',
      bankName: 'Guaranty Trust Bank Plc',
      accountNo: '0037321049',
      orgUnitId: 'org-bursary-dir',
      role: 'bursary',
      bursaryUnit: 'Expenditure',
      mustChangePassword: false,
      passwordHash: hashPassword('Bursary@1234'),
      createdAt: ts,
    }),
    makeStaff({
      id: 'staff-bursary-02',
      staffCode: 'P.02002',
      title: 'MRS.',
      staffName: 'FUNMILAYO ADEYEMI',
      fullName: 'Mrs. Funmilayo Adeyemi',
      email: 'funmilayo.adeyemi@oauife.edu.ng',
      phoneNumber: '08031000003',
      sex: 'Female',
      faculty: 'BURSARY',
      dept: 'BURSARY DIRECTORATE',
      designation: 'Principal Executive Officer (Bursary)',
      grade: '11',
      step: '03',
      bankName: 'Access Bank Nigeria Plc',
      accountNo: '1473043943',
      orgUnitId: 'org-bursary-dir',
      role: 'bursary',
      bursaryUnit: 'Audit',
      mustChangePassword: false,
      passwordHash: hashPassword('Bursary@1234'),
      createdAt: ts,
    }),
    makeStaff({
      id: 'staff-csc-01',
      staffCode: 'P.14201',
      title: 'PROF.',
      staffName: 'ADEYEMI BABATUNDE',
      fullName: 'Prof. Adeyemi Babatunde',
      email: 'adeyemi.babatunde@oauife.edu.ng',
      phoneNumber: '08031001001',
      faculty: 'TECHNOLOGY',
      dept: 'COMPUTER SCIENCE & ENGINEERING',
      employeeCat: 'ACADEMIC',
      designation: 'Professor of Computer Science',
      grade: '07',
      step: '05',
      bankName: 'First Bank of Nigeria Plc',
      accountNo: '2006286787',
      orgUnitId: 'org-csc-dept',
      role: 'staff',
      mustChangePassword: true,
      passwordHash: hashPassword('Staff@1234'),
      createdAt: ts,
    }),
    makeStaff({
      id: 'staff-phy-01',
      staffCode: 'P.21001',
      title: 'PROF.',
      staffName: 'OLABISI ADEWUMI',
      fullName: 'Prof. Olabisi Adewumi',
      email: 'olabisi.adewumi@oauife.edu.ng',
      phoneNumber: '08031002001',
      sex: 'Female',
      faculty: 'SCIENCE',
      dept: 'PHYSICS',
      employeeCat: 'ACADEMIC',
      designation: 'Professor of Physics',
      grade: '07',
      step: '06',
      bankName: 'Stanbic - IBTC Bank Plc',
      accountNo: '0039230187',
      orgUnitId: 'org-phy-dept',
      role: 'staff',
      mustChangePassword: true,
      passwordHash: hashPassword('Staff@1234'),
      createdAt: ts,
    }),
    makeStaff({
      id: 'staff-chem-01',
      staffCode: 'P.21501',
      title: 'PROF.',
      staffName: 'YETUNDE OGUNLEYE',
      fullName: 'Prof. Yetunde Ogunleye',
      email: 'yetunde.ogunleye@oauife.edu.ng',
      phoneNumber: '08031003001',
      sex: 'Female',
      faculty: 'SCIENCE',
      dept: 'CHEMISTRY',
      employeeCat: 'ACADEMIC',
      designation: 'Professor of Chemistry',
      grade: '07',
      step: '04',
      bankName: 'Polaris Bank Limited',
      accountNo: '1740649510',
      orgUnitId: 'org-chem-dept',
      role: 'staff',
      mustChangePassword: true,
      passwordHash: hashPassword('Staff@1234'),
      createdAt: ts,
    }),
    makeStaff({
      id: 'staff-reg-01',
      staffCode: 'P.10501',
      title: 'MR.',
      staffName: 'DARE AWOJOBI',
      fullName: 'Mr. Dare Awojobi',
      email: 'dare.awojobi@oauife.edu.ng',
      phoneNumber: '08031010001',
      faculty: 'REGISTRY',
      dept: 'REGISTRY DIRECTORATE',
      designation: 'Deputy Registrar',
      grade: '14',
      step: '04',
      bankName: 'Guaranty Trust Bank Plc',
      accountNo: '0128960436',
      orgUnitId: 'org-reg-dir',
      role: 'staff',
      mustChangePassword: true,
      passwordHash: hashPassword('Staff@1234'),
      createdAt: ts,
    }),
    makeStaff({
      id: 'staff-lib-01',
      staffCode: 'P.13001',
      title: 'MRS.',
      staffName: 'ADEOLA COKER',
      fullName: 'Mrs. Adeola Coker',
      email: 'adeola.coker@oauife.edu.ng',
      phoneNumber: '08031011001',
      sex: 'Female',
      faculty: 'UNIVERSITY LIBRARY',
      dept: 'UNIVERSITY LIBRARY',
      designation: 'Senior Librarian',
      grade: '10',
      step: '05',
      bankName: 'Stanbic - IBTC Bank Plc',
      accountNo: '0006446520',
      orgUnitId: 'org-lib-dir',
      role: 'staff',
      mustChangePassword: true,
      passwordHash: hashPassword('Staff@1234'),
      createdAt: ts,
    }),
  ];

  const seenEmails = new Set(coreStaff.map((s) => s.email.toLowerCase()));
  const seenCodes = new Set(coreStaff.map((s) => s.staffCode.toLowerCase()));
  const defaultPasswordHash = hashPassword('Staff@1234');

  const csvPath = path.join(process.cwd(), 'bursary_form_staff_list.csv');
  if (fs.existsSync(csvPath)) {
    const raw = fs.readFileSync(csvPath, 'utf-8');
    const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
    // Header: Sn,Sn,StaffCode,Title,Staff Name,Sex,Grade,Step,DOfBirth,Payroll Status,Faculty,Dept,EmployeeCat,Designation,DateofEmp,DateofAssum,App. Status,Terminal Date,Bank Name,Account No,SalaryGroup,Phone Number,Email
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCsvLine(lines[i]);
      if (cols.length < 23) continue;

      const sn = Number(cols[0]) || i;
      const staffCode = cols[2] || `STAFF-${i}`;
      const title = cols[3] || '';
      const staffName = cols[4] || '';
      const sex = cols[5] || '';
      const grade = cols[6] || '';
      const step = cols[7] || '';
      const dateOfBirth = cols[8] || '';
      const payrollStatus = cols[9] || 'Active';
      const faculty = cols[10] || '';
      const dept = cols[11] || '';
      const employeeCat = cols[12] || '';
      const designation = cols[13] || '';
      const dateOfEmp = cols[14] || '';
      const dateOfAssum = cols[15] || '';
      const appStatus = cols[16] || '';
      const terminalDate = cols[17] || '';
      const bankName = cols[18] || '';
      const accountNo = cols[19] || '';
      const salaryGroup = cols[20] || '';
      const phoneNumber = cols[21] || '';
      const email = (cols[22] || '').trim();

      if (!email || seenEmails.has(email.toLowerCase())) continue;
      if (seenCodes.has(staffCode.toLowerCase())) continue;

      seenEmails.add(email.toLowerCase());
      seenCodes.add(staffCode.toLowerCase());

      const orgUnitId = resolveOrgUnitId(faculty, dept, orgUnits);
      const isBursary = faculty.toUpperCase() === 'BURSARY';

      coreStaff.push(
        makeStaff({
          id: `staff-csv-${sn}`,
          sn,
          staffCode,
          title,
          staffName,
          fullName: title ? `${title} ${staffName}`.trim() : staffName,
          sex,
          grade,
          step,
          dateOfBirth,
          payrollStatus,
          faculty,
          dept,
          employeeCat,
          designation,
          dateOfEmp,
          dateOfAssum,
          appStatus,
          terminalDate,
          bankName,
          accountNo,
          salaryGroup,
          phoneNumber,
          email,
          orgUnitId,
          role: isBursary ? 'bursary' : 'staff',
          bursaryUnit: isBursary ? 'Expenditure' : undefined,
          status: payrollStatus.toUpperCase() === 'ACTIVE' ? 'active' : 'inactive',
          mustChangePassword: true,
          passwordHash: defaultPasswordHash,
          createdAt: ts,
        })
      );
    }
  }

  return coreStaff;
}


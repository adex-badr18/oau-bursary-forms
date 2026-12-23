import fs from 'fs';
import path from 'path';
import type { StaffProfile, OrgUnit, FundCode, ExpenseCode, Supplier, FormSubmission, AuditLog } from '@/types';
import { buildSeedStaff } from './seedStaff';
import { buildSeedSuppliers } from './seedSuppliers';

export interface MockDbSnapshot {
  staff: StaffProfile[];
  orgUnits: OrgUnit[];
  fundCodes: FundCode[];
  expenseCodes: ExpenseCode[];
  suppliers: Supplier[];
  submissions: FormSubmission[];
  auditLogs: AuditLog[];
  sequences?: Record<string, number>;
}

const DATA_DIR = path.join(process.cwd(), '.data');
const SNAPSHOT_PATH = path.join(DATA_DIR, 'mock-db.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// Simple mock password hash (NOT for production use)
export function hashPassword(password: string): string {
  return `hash:${password}`;
}

export function verifyPassword(password: string, hash: string): boolean {
  return hash === `hash:${password}`;
}

function generateId(): string {
  return crypto.randomUUID();
}

function now(): string {
  return new Date().toISOString();
}

// --- Seed Data ---
const SEED_ORG_UNITS: OrgUnit[] = [
  { id: 'org-tech-fac', name: 'Faculty of Technology', code: 'TECH', type: 'faculty', centreCode: '100', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-sci-fac', name: 'Faculty of Science', code: 'SCI', type: 'faculty', centreCode: '200', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-arts-fac', name: 'Faculty of Arts', code: 'ARTS', type: 'faculty', centreCode: '300', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-soc-fac', name: 'Faculty of Social Sciences', code: 'SOC', type: 'faculty', centreCode: '400', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-agric-fac', name: 'Faculty of Agriculture', code: 'AGRIC', type: 'faculty', centreCode: '500', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-csc-dept', name: 'Department of Computer Science & Engineering', code: 'CSC', type: 'department', parentUnitId: 'org-tech-fac', centreCode: '694', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-phy-dept', name: 'Department of Physics', code: 'PHY', type: 'department', parentUnitId: 'org-sci-fac', centreCode: '210', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-chem-dept', name: 'Department of Chemistry', code: 'CHEM', type: 'department', parentUnitId: 'org-sci-fac', centreCode: '215', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-bio-dept', name: 'Department of Zoology', code: 'ZOO', type: 'department', parentUnitId: 'org-sci-fac', centreCode: '220', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-acct-dept', name: 'Department of Accounting', code: 'ACCT', type: 'department', parentUnitId: 'org-soc-fac', centreCode: '450', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-econ-dept', name: 'Department of Economics', code: 'ECON', type: 'department', parentUnitId: 'org-soc-fac', centreCode: '455', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-mech-dept', name: 'Department of Mechanical Engineering', code: 'MECH', type: 'department', parentUnitId: 'org-tech-fac', centreCode: '110', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-civil-dept', name: 'Department of Civil Engineering', code: 'CIVIL', type: 'department', parentUnitId: 'org-tech-fac', centreCode: '115', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-elec-dept', name: 'Department of Electrical Engineering', code: 'ELEC', type: 'department', parentUnitId: 'org-tech-fac', centreCode: '120', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-agron-dept', name: 'Department of Agronomy', code: 'AGRON', type: 'department', parentUnitId: 'org-agric-fac', centreCode: '510', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-hist-dept', name: 'Department of History', code: 'HIST', type: 'department', parentUnitId: 'org-arts-fac', centreCode: '310', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-engl-dept', name: 'Department of English', code: 'ENGL', type: 'department', parentUnitId: 'org-arts-fac', centreCode: '315', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-reg-dir', name: 'Registry Directorate', code: 'REG', type: 'directorate', centreCode: '105', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-lib-dir', name: 'University Library', code: 'LIB', type: 'directorate', centreCode: '130', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-ict-dir', name: 'ICT Directorate', code: 'ICT', type: 'directorate', centreCode: '135', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-works-div', name: 'Works & Maintenance Division', code: 'WORKS', type: 'division', centreCode: '140', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-sport-div', name: 'Sports Division', code: 'SPORT', type: 'division', centreCode: '145', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-hr-unit', name: 'Human Resources Unit', code: 'HR', type: 'unit', centreCode: '150', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-audit-unit', name: 'Internal Audit Unit', code: 'AUDIT', type: 'unit', centreCode: '155', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'org-bursary-dir', name: 'Bursary Directorate', code: 'BURSARY', type: 'directorate', centreCode: '160', status: 'active', createdAt: now(), updatedAt: now() },
];

const SEED_FUND_CODES: FundCode[] = [
  { id: 'fc-01', code: '01', name: 'Recurrent Expenditure Vote', description: 'Standard recurrent operational expenditure', isDefault: true, status: 'active' },
  { id: 'fc-02', code: '02', name: 'Capital Development Fund', description: 'Capital project and infrastructure expenditure', isDefault: false, status: 'active' },
  { id: 'fc-04', code: '04', name: 'TETFund / Research Grants', description: 'TETFund and externally-funded research grants', isDefault: false, status: 'active' },
  { id: 'fc-05', code: '05', name: 'Internally Generated Revenue (IGR)', description: 'Revenue generated by the university internally', isDefault: false, status: 'active' },
  { id: 'fc-08', code: '08', name: 'Special Grants & Intervention Funds', description: 'Government and institutional special intervention', isDefault: false, status: 'active' },
];

const SEED_EXPENSE_CODES: ExpenseCode[] = [
  { id: 'ec-2000', code: '2000', description: 'Staff Salaries', category: 'Human Resources', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'ec-2004', code: '2004', description: 'Staff Overtime', category: 'Human Resources', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'ec-2008', code: '2008', description: 'Rent Overtime', category: 'Human Resources', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'ec-2012', code: '2012', description: 'Other Allowance', category: 'Human Resources', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'ec-2020', code: '2020', description: 'Daily Paid Staff', category: 'Human Resources', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'ec-2031', code: '2031', description: 'Transport & travelling', category: 'Travel & Logistics', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'ec-2032', code: '2032', description: 'Motor Vehicle Running Costs', category: 'Repairs & Maintenance', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'ec-2033', code: '2033', description: 'Printing and Stationeries', category: 'Supplies & Consumables', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'ec-2034', code: '2034', description: 'Lab./Studio Teaching Material', category: 'Supplies & Consumables', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'ec-2035', code: '2035', description: 'Maintenance of Office equipment', category: 'Repairs & Maintenance', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'ec-2036', code: '2036', description: 'Maintenance of Lab. equipment', category: 'Repairs & Maintenance', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'ec-2037', code: '2037', description: 'Periodicals', category: 'Supplies & Consumables', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'ec-2039', code: '2039', description: 'Office Supplies', category: 'Supplies & Consumables', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'ec-2040', code: '2040', description: 'Equipment Purchase', category: 'Capital Equipment', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'ec-2046', code: '2046', description: 'Staff Development', category: 'Human Resources', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'ec-2055', code: '2055', description: 'Hospitality', category: 'Events & Ceremonies', status: 'active', createdAt: now(), updatedAt: now() },
  { id: 'ec-2056', code: '2056', description: 'Telephone & Postages', category: 'Utilities', status: 'active', createdAt: now(), updatedAt: now() },
];

function buildSeedSubmissions(staff: StaffProfile[], orgUnits: OrgUnit[], fundCodes: FundCode[]): FormSubmission[] {
  const cscStaff = staff.find(s => s.staffId === 'P.14201')!;
  const cscUnit = orgUnits.find(u => u.id === 'org-csc-dept')!;
  const phyStaff = staff.find(s => s.staffId === 'P.21001')!;
  const phyUnit = orgUnits.find(u => u.id === 'org-phy-dept')!;
  const chemStaff = staff.find(s => s.staffId === 'P.21501')!;
  const chemUnit = orgUnits.find(u => u.id === 'org-chem-dept')!;
  const regStaff = staff.find(s => s.staffId === 'P.10501')!;
  const regUnit = orgUnits.find(u => u.id === 'org-reg-dir')!;
  const libStaff = staff.find(s => s.staffId === 'P.13001')!;
  const libUnit = orgUnits.find(u => u.id === 'org-lib-dir')!;
  const fundCode01 = fundCodes.find(f => f.code === '01')!;
  const fundCode02 = fundCodes.find(f => f.code === '02')!;
  const fundCode04 = fundCodes.find(f => f.code === '04')!;

  function snap(s: StaffProfile, unit: OrgUnit): FormSubmission['staffSnapshot'] {
    return {
      staffId: s.staffId, staffCode: s.staffCode, title: s.title, fullName: s.fullName,
      designation: s.designation, phone: s.phoneNumber, email: s.email,
      grade: s.grade, step: s.step, faculty: s.faculty, dept: s.dept,
      bankName: s.bankName, accountNo: s.accountNo,
      department: unit.name, departmentId: unit.id, centreCode: unit.centreCode,
    };
  }

  return [
    {
      id: 'sub-001', referenceNumber: 'CA-2026-0001', formType: 'cash-advance',
      submittedByStaffId: cscStaff.staffId, submittedByName: cscStaff.fullName, submittedByEmail: cscStaff.email,
      department: cscUnit.name, departmentId: cscUnit.id, fundCode: fundCode01.code,
      centreCode: cscUnit.centreCode, formattedFundCentreCode: `${fundCode01.code}-${cscUnit.centreCode}`,
      staffSnapshot: snap(cscStaff, cscUnit),
      formData: {
        purpose: 'Conference attendance at UNILAG - International Computing Symposium 2026',
        items: [
          { description: 'Transport allowance', amount: 25000 },
          { description: 'Registration fee', amount: 50000 },
          { description: 'Accommodation (3 nights)', amount: 75000 },
        ],
        totalAmount: 150000, expenseCode: '2031', expenseDescription: 'Transport & travelling',
      },
      supportingDocuments: [], status: 'Submitted', submittedDate: '2026-11-01T09:30:00.000Z',
    },
    {
      id: 'sub-002', referenceNumber: 'CA-2026-0002', formType: 'cash-advance',
      submittedByStaffId: phyStaff.staffId, submittedByName: phyStaff.fullName, submittedByEmail: phyStaff.email,
      department: phyUnit.name, departmentId: phyUnit.id, fundCode: fundCode01.code,
      centreCode: phyUnit.centreCode, formattedFundCentreCode: `${fundCode01.code}-${phyUnit.centreCode}`,
      staffSnapshot: snap(phyStaff, phyUnit),
      formData: {
        purpose: 'Research fieldwork - Solar energy monitoring stations',
        items: [
          { description: 'Field transport', amount: 40000 },
          { description: 'Per diem allowance (5 days)', amount: 60000 },
        ],
        totalAmount: 100000, expenseCode: '2031', expenseDescription: 'Transport & travelling',
      },
      supportingDocuments: [], status: 'In Review', submittedDate: '2026-10-28T14:20:00.000Z',
    },
    {
      id: 'sub-003', referenceNumber: 'EA-2026-0001', formType: 'expenditure-authorization',
      submittedByStaffId: chemStaff.staffId, submittedByName: chemStaff.fullName, submittedByEmail: chemStaff.email,
      department: chemUnit.name, departmentId: chemUnit.id, fundCode: fundCode02.code,
      centreCode: chemUnit.centreCode, formattedFundCentreCode: `${fundCode02.code}-${chemUnit.centreCode}`,
      staffSnapshot: snap(chemStaff, chemUnit),
      formData: {
        projectName: 'Organic Synthesis Research Lab Upgrade',
        purpose: 'Procurement of HPLC equipment and chemical reagents',
        items: [
          { description: 'HPLC System (Shimadzu Prominence)', amount: 2800000 },
          { description: 'Chemical Reagents (Grade A)', amount: 350000 },
          { description: 'Glassware & Consumables', amount: 150000 },
        ],
        totalAmount: 3300000, expenseCode: '2040', expenseDescription: 'Equipment Purchase',
      },
      supportingDocuments: [], status: 'Approved',
      bursaryDecision: {
        decision: 'Approved', officerName: 'Mr. Emeka Obi', officerEmail: 'emeka.obi@oauife.edu.ng',
        officerUnit: 'Expenditure', note: 'All documents verified. Funds available in capital budget.',
        voucherNumber: 'VCH-2026-0045', decidedAt: '2026-10-20T10:00:00.000Z',
      },
      submittedDate: '2026-10-15T11:00:00.000Z', processedDate: '2026-10-20T10:00:00.000Z',
    },
    {
      id: 'sub-004', referenceNumber: 'DM-2026-0001', formType: 'duty-mileage',
      submittedByStaffId: regStaff.staffId, submittedByName: regStaff.fullName, submittedByEmail: regStaff.email,
      department: regUnit.name, departmentId: regUnit.id, fundCode: fundCode01.code,
      centreCode: regUnit.centreCode, formattedFundCentreCode: `${fundCode01.code}-${regUnit.centreCode}`,
      staffSnapshot: snap(regStaff, regUnit),
      formData: {
        purpose: 'Official duty visit to NUC office, Abuja',
        journeys: [
          { from: 'Ile-Ife', to: 'Abuja', date: '2026-10-10', km: 648, ratePerKm: 100 },
          { from: 'Abuja', to: 'Ile-Ife', date: '2026-10-12', km: 648, ratePerKm: 100 },
        ],
        subsistence: [{ day: '2026-10-10', amount: 15000 }, { day: '2026-10-11', amount: 15000 }, { day: '2026-10-12', amount: 15000 }],
        totalMileage: 1296, totalSubsistence: 45000, totalAmount: 174600,
        expenseCode: '2031', expenseDescription: 'Transport & travelling',
      },
      supportingDocuments: [], status: 'Rejected',
      bursaryDecision: {
        decision: 'Rejected', officerName: 'Mrs. Funmilayo Adeyemi', officerEmail: 'funmilayo.adeyemi@oauife.edu.ng',
        officerUnit: 'Audit', note: 'Mileage claim rate exceeds approved NUC rate of ₦80/km. Please resubmit with correct rates.',
        decidedAt: '2026-10-18T14:30:00.000Z',
      },
      submittedDate: '2026-10-14T09:00:00.000Z', processedDate: '2026-10-18T14:30:00.000Z',
    },
    {
      id: 'sub-005', referenceNumber: 'IH-2026-0001', formType: 'imprest-holder',
      submittedByStaffId: libStaff.staffId, submittedByName: libStaff.fullName, submittedByEmail: libStaff.email,
      department: libUnit.name, departmentId: libUnit.id, fundCode: fundCode01.code,
      centreCode: libUnit.centreCode, formattedFundCentreCode: `${fundCode01.code}-${libUnit.centreCode}`,
      staffSnapshot: snap(libStaff, libUnit),
      formData: {
        orgUnitId: libUnit.id,
        department: libUnit.name,
        periodCovered: 'October, 2026 to November, 2026',
        imprestHolderName: libStaff.fullName,
        fundCentreCode: `${fundCode01.code}-${libUnit.centreCode}`,
        accountName: libStaff.staffName,
        accountNumber: libStaff.accountNo,
        bankName: libStaff.bankName,
        phoneNumber: libStaff.phoneNumber,
        email: libStaff.email,
        expenses: [
          { serialNumber: 1, expenseDescription: 'Periodicals', expenseCode: '2037', amount: 18000 },
          { serialNumber: 2, expenseDescription: 'Office Supplies', expenseCode: '2039', amount: 7500 },
          { serialNumber: 3, expenseDescription: 'Printing and Stationeries', expenseCode: '2033', amount: 12000 },
          { serialNumber: 4, expenseDescription: 'Telephone & Postages', expenseCode: '2056', amount: 5500 },
        ],
        expensesSubtotal: 43000,
        expensesSubtotalWords: 'Forty-Three Thousand Naira Only',
        cashInHand: 7000,
        grandTotal: 50000,
        authorizationName: libStaff.fullName.toUpperCase(),
        date: '2026-10-20',
      },
      supportingDocuments: [], status: 'In Review', submittedDate: '2026-10-20T10:30:00.000Z',
    },
    {
      id: 'sub-006', referenceNumber: 'DLPO-2026-0001', formType: 'dlpo',
      submittedByStaffId: cscStaff.staffId, submittedByName: cscStaff.fullName, submittedByEmail: cscStaff.email,
      department: cscUnit.name, departmentId: cscUnit.id, fundCode: fundCode04.code,
      centreCode: cscUnit.centreCode, formattedFundCentreCode: `${fundCode04.code}-${cscUnit.centreCode}`,
      staffSnapshot: snap(cscStaff, cscUnit),
      formData: {
        lpNumber: '0000001',
        supplierName: 'ANCHOR PRINT LIMITED',
        supplierCode: '2A004',
        supplierAddress: '45, SALVATION ARMY ROAD, EKOTEDO, IBADAN, OYO STATE',
        supplierEmail: 'anchor.print.limited@contractors.ng',
        supplierPhone: '08010001373',
        supplierTin: '10003571-0001',
        bankNameAddress: 'First Bank of Nigeria Plc — OAU Campus Branch, Ile-Ife, Osun State',
        accountNumber: '2001007919',
        bankSortCode: '011151003',
        orgUnitId: cscUnit.id,
        department: cscUnit.name,
        expectedSupplyMode: 'date',
        expectedSupplyDate: '2026-11-15',
        invoiceQuoteDate: '2026-11-01',
        fundCode: '01',
        centreCode: cscUnit.centreCode,
        expenseCode: '2040',
        expenseDescription: 'Equipment Purchase',
        items: [
          { serialNumber: 1, quantity: 5, itemDescription: 'High-performance workstations (Dell Precision 5570)', rate: 850000, amount: 4250000, remarks: 'With 3-yr warranty' },
          { serialNumber: 2, quantity: 5, itemDescription: 'UPS units (APC 2000VA)', rate: 120000, amount: 600000, remarks: '' },
        ],
        totalAmount: 4850000,
      },
      supportingDocuments: [], status: 'Submitted', submittedDate: '2026-11-05T13:45:00.000Z',
    },
  ];
}

// --- Singleton In-Memory Store ---
class MockDbStore {
  private db: MockDbSnapshot;
  private initialized = false;

  constructor() {
    this.db = { staff: [], orgUnits: [], fundCodes: [], expenseCodes: [], suppliers: [], submissions: [], auditLogs: [] };
  }

  private load() {
    if (this.initialized) return;
    this.initialized = true;

    try {
      ensureDataDir();
      if (fs.existsSync(SNAPSHOT_PATH)) {
        const raw = fs.readFileSync(SNAPSHOT_PATH, 'utf-8');
        this.db = JSON.parse(raw) as MockDbSnapshot;
        if (!Array.isArray(this.db.suppliers) || this.db.suppliers.length === 0) {
          this.db.suppliers = buildSeedSuppliers();
          this.persist();
        }
        return;
      }
    } catch {
      // Fall through to seed
    }

    // Seed
    const orgUnits = SEED_ORG_UNITS;
    const fundCodes = SEED_FUND_CODES;
    const expenseCodes = SEED_EXPENSE_CODES;
    const suppliers = buildSeedSuppliers();
    const staff = buildSeedStaff(orgUnits);
    const submissions = buildSeedSubmissions(staff, orgUnits, fundCodes);

    this.db = { staff, orgUnits, fundCodes, expenseCodes, suppliers, submissions, auditLogs: [], sequences: { dlpo_lp_number: 1 } };
    this.persist();
  }

  persist() {
    try {
      ensureDataDir();
      fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(this.db, null, 2), 'utf-8');
    } catch {
      // Non-fatal
    }
  }

  get(): MockDbSnapshot {
    this.load();
    return this.db;
  }

  generateId(): string {
    return generateId();
  }

  now(): string {
    return now();
  }

  nextSequence(key: string, minStart = 1): number {
    this.load();
    if (!this.db.sequences) this.db.sequences = {};
    const current = this.db.sequences[key] ?? minStart - 1;
    const next = Math.max(current + 1, minStart);
    this.db.sequences[key] = next;
    this.persist();
    return next;
  }
}

// Global singleton (survives hot-module-reload in dev via globalThis)
const globalStore = globalThis as typeof globalThis & { __mockDb?: MockDbStore };
if (!globalStore.__mockDb) {
  globalStore.__mockDb = new MockDbStore();
}
export const mockDb = globalStore.__mockDb;

// --- Enums & Primitives ---

export type UserRole = 'superadmin' | 'staff' | 'bursary' | 'department';

export type UnitType = 'faculty' | 'department' | 'directorate' | 'division' | 'unit';

export type SalaryType = 'CONTISS' | 'CONUASS' | 'CONMESS' | 'CONPASS' | 'CONTOPS' | 'CONRAISS';

export type StaffTitle = 'Prof.' | 'Dr.' | 'Mr.' | 'Mrs.' | 'Ms.' | 'Engr.' | 'Pharm.' | 'Arch.';

export type FormType =
  | 'cash-advance'
  | 'dlpo'
  | 'expenditure-authorization'
  | 'duty-mileage'
  | 'imprest-holder';

export type SubmissionStatus = 'Submitted' | 'In Review' | 'Approved' | 'Rejected' | 'Processed';

export type BursaryUnit = 'Audit' | 'Expenditure' | 'Treasury' | 'Advances' | 'Final Accounts';

export type AuditAction =
  | 'STAFF_REGISTERED'
  | 'STAFF_BULK_UPLOADED'
  | 'STAFF_UPDATED'
  | 'STAFF_STATUS_UPDATED'
  | 'STAFF_PASSWORD_RESET'
  | 'ORG_UNIT_CREATED'
  | 'ORG_UNIT_BULK_UPLOADED'
  | 'ORG_UNIT_UPDATED'
  | 'ORG_UNIT_STATUS_UPDATED'
  | 'EXPENSE_CODE_CREATED'
  | 'EXPENSE_CODE_BULK_UPLOADED'
  | 'EXPENSE_CODE_UPDATED'
  | 'EXPENSE_CODE_STATUS_UPDATED'
  | 'SUPPLIER_CREATED'
  | 'SUPPLIER_BULK_UPLOADED'
  | 'SUPPLIER_UPDATED'
  | 'SUPPLIER_STATUS_UPDATED'
  | 'FORM_SUBMITTED'
  | 'FORM_PDF_PRINTED'
  | 'FORM_STATUS_UPDATED'
  | 'FORM_APPROVED'
  | 'FORM_REJECTED'
  | 'USER_LOGIN'
  | 'USER_LOGOUT'
  | 'USER_PASSWORD_CHANGED';

export type AuditEntityType = 'staff' | 'org_unit' | 'expense_code' | 'fund_code' | 'supplier' | 'submission' | 'auth';

// --- Legacy Compatibility Types ---

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  staffId?: string;
  orgUnitId?: string;
  bursaryUnit?: BursaryUnit;
}

export interface Department {
  id: string;
  name: string;
  code: string;
}

// --- Core Entities ---

export type EntityStatus = 'ACTIVE' | 'INACTIVE' | 'active' | 'inactive';

export interface StaffProfile {
  id: string;
  sn?: number;
  staffCode: string; // CSV: StaffCode (e.g. TI168438)
  staffId: string; // kept in sync with staffCode for auth/submission compatibility
  title: string; // CSV: Title (e.g. DR., MR., MRS., PROF.)
  staffName: string; // CSV: Staff Name (also used as Account Name)
  fullName: string; // display name / Account Name
  sex: string; // CSV: Sex
  grade: string; // CSV: Grade (e.g. 05)
  step: string; // CSV: Step (e.g. 06)
  dateOfBirth: string; // CSV: DOfBirth
  payrollStatus: string; // CSV: Payroll Status
  faculty: string; // CSV: Faculty
  dept: string; // CSV: Dept
  employeeCat: string; // CSV: EmployeeCat
  designation: string; // CSV: Designation
  dateOfEmp: string; // CSV: DateofEmp
  dateOfAssum: string; // CSV: DateofAssum
  appStatus: string; // CSV: App. Status
  terminalDate: string; // CSV: Terminal Date
  bankName: string; // CSV: Bank Name
  accountNo: string; // CSV: Account No
  salaryGroup: string; // CSV: SalaryGroup
  phoneNumber: string; // CSV: Phone Number
  phone: string; // kept in sync with phoneNumber
  email: string; // CSV: Email
  orgUnitId: string;
  role: UserRole;
  bursaryUnit?: BursaryUnit;
  status: EntityStatus;
  mustChangePassword: boolean;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrgUnit {
  id: string;
  name: string;
  code: string; // e.g. CSC
  type: UnitType;
  parentUnitId?: string;
  centreCode: string; // 3-digit e.g. "694"
  status: EntityStatus;
  createdAt: string;
  updatedAt: string;
}

export interface FundCode {
  id: string;
  code: string; // e.g. "01"
  name: string;
  description?: string;
  isDefault: boolean;
  status: EntityStatus;
}

export interface ExpenseCode {
  id: string;
  code: string; // e.g. "210101"
  description: string;
  category: string;
  status: EntityStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  code: string; // e.g. "2A004"
  address: string;
  category?: string;
  effectiveDate?: string;
  expiringDate?: string;
  email?: string;
  phoneNumber?: string;
  taxId?: string;
  bankName?: string;
  bankAddress?: string;
  bankAccountNumber?: string;
  bankSortCode?: string;
  status: EntityStatus;
  createdAt: string;
  updatedAt: string;
}

export interface StaffSnapshot {
  staffId: string;
  staffCode?: string;
  title: string;
  fullName: string;
  designation: string;
  phone: string;
  email: string;
  grade?: string;
  step?: string;
  faculty?: string;
  dept?: string;
  bankName?: string;
  accountNo?: string;
  nin?: string;
  salaryType?: SalaryType;
  salaryGrade?: string;
  salaryLevel?: string;
  salaryStep?: string;
  department: string;
  departmentId: string;
  centreCode: string;
}

export interface SupportingDocument {
  id: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  fileUrl: string;
  uploadedAt: string;
}

export interface BursaryDecision {
  decision: 'Approved' | 'Rejected';
  officerName: string;
  officerEmail: string;
  officerUnit: string;
  note: string;
  voucherNumber?: string;
  decidedAt: string;
}

export interface FormSubmission {
  id: string;
  referenceNumber: string;
  formType: FormType;
  submittedByStaffId?: string;
  submittedByName?: string;
  submittedByEmail?: string;
  department: string;
  departmentId?: string;
  fundCode?: string;
  centreCode?: string;
  formattedFundCentreCode?: string; // e.g. "01-694"
  staffSnapshot?: StaffSnapshot;
  formData: Record<string, any>;
  supportingDocuments?: SupportingDocument[];
  pdfUrl?: string;
  status: SubmissionStatus;
  bursaryDecision?: BursaryDecision;
  submittedDate: string;
  processedDate?: string;
  // Legacy / convenience compatibility properties
  applicantName?: string;
  bursaryNotes?: string;
  voucherNumber?: string;
  processedBy?: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorEmail: string;
  actorRole: UserRole;
  action: AuditAction;
  entityType: AuditEntityType;
  entityId: string;
  details: string;
  ipAddress: string;
  timestamp: string;
}

// --- Auth Session (returned to client, no passwordHash) ---
export interface AuthSession {
  id: string;
  staffId: string;
  email: string;
  fullName: string;
  role: UserRole;
  orgUnitId: string;
  bursaryUnit?: BursaryUnit;
  mustChangePassword: boolean;
}

// --- Paginated Response ---
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// --- Form Labels (keep for UI) ---
export const formTypeLabels: Record<FormType, string> = {
  'cash-advance': 'Cash Advance',
  'dlpo': 'Departmental Local Purchase Order (DLPO)',
  'expenditure-authorization': 'Expenditure Authorization',
  'duty-mileage': 'Duty Mileage & Subsistence Claim',
  'imprest-holder': 'Imprest Holder Summary',
};

export const formTypeDescriptions: Record<FormType, string> = {
  'cash-advance': 'Request advance payment for official university activities',
  'dlpo': 'Submit purchase orders for departmental procurement',
  'expenditure-authorization': 'Authorize project expenditure and budget allocation',
  'duty-mileage': 'Claim reimbursement for official travel and subsistence',
  'imprest-holder': 'Summary and reconciliation of imprest funds',
};

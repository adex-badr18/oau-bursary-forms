import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getSession, apiSuccess, apiError } from '@/lib/server/auth';
import { submissionRepository, staffRepository, orgUnitRepository, auditLogRepository, mockDb } from '@/lib/server/db';
import type { StaffSnapshot } from '@/types';

const createSubmissionSchema = z.object({
  formType: z.enum(['cash-advance', 'dlpo', 'expenditure-authorization', 'duty-mileage', 'imprest-holder']),
  submittedByEmail: z.string().email(),
  fundCode: z.string().min(1),
  formData: z.record(z.unknown()),
  supportingDocuments: z.array(z.object({
    id: z.string(),
    fileName: z.string(),
    fileSize: z.number(),
    fileType: z.string(),
    fileUrl: z.string(),
    uploadedAt: z.string(),
  })).default([]),
});

const PREFIX: Record<string, string> = {
  'cash-advance': 'CA',
  'dlpo': 'DLPO',
  'expenditure-authorization': 'EA',
  'duty-mileage': 'DM',
  'imprest-holder': 'IH',
};

function generateRefNumber(formType: string): string {
  const prefix = PREFIX[formType] ?? 'REF';
  const year = new Date().getFullYear();
  const seq = String(Math.floor(Math.random() * 9000) + 1000);
  return `${prefix}-${year}-${seq}`;
}

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return apiError('Not authenticated', 401);

  const { searchParams } = new URL(request.url);
  const params: Parameters<typeof submissionRepository.listPaginated>[0] = {
    page: Number(searchParams.get('page') || 1),
    limit: Number(searchParams.get('limit') || 10),
    search: searchParams.get('search') || undefined,
    status: (searchParams.get('status') as never) || undefined,
    formType: (searchParams.get('formType') as never) || undefined,
    sortBy: searchParams.get('sortBy') || undefined,
    sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || undefined,
    dateFrom: searchParams.get('dateFrom') || undefined,
    dateTo: searchParams.get('dateTo') || undefined,
  };

  // Staff can only see their own submissions; bursary/superadmin see their own when mine=true
  const mineOnly = searchParams.get('mine') === 'true';
  if (session.role === 'staff' || mineOnly) {
    if (session.staffId) params.staffId = session.staffId;
    if (session.email) params.email = session.email;
  }
  // Bursary or superadmin can filter by department (when not scoped to mine=true)
  if (!mineOnly && searchParams.get('departmentId')) {
    params.departmentId = searchParams.get('departmentId') || undefined;
  }

  const result = await submissionRepository.listPaginated(params);
  return apiSuccess(result);
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return apiError('Not authenticated', 401);

  const body = await request.json();
  const parsed = createSubmissionSchema.safeParse(body);
  if (!parsed.success) return apiError('Validation failed', 400, parsed.error.flatten());

  const { formType, submittedByEmail, fundCode, formData, supportingDocuments } = parsed.data;

  let staff = await staffRepository.findByEmail(submittedByEmail);
  if (!staff && session.staffId) {
    staff = await staffRepository.findById(session.staffId);
  }
  if (!staff && session.email) {
    staff = await staffRepository.findByEmail(session.email);
  }

  let snapshot: StaffSnapshot;
  let departmentName: string;
  let departmentId: string;
  let centreCode: string;

  if (staff) {
    const selectedOrgUnitId = typeof formData?.orgUnitId === 'string' && formData.orgUnitId ? formData.orgUnitId : staff.orgUnitId;
    const orgUnit = await orgUnitRepository.findById(selectedOrgUnitId);
    departmentName = orgUnit?.name || staff.dept || 'Central Administration';
    departmentId = orgUnit?.id || selectedOrgUnitId || 'org-bursary-dir';
    centreCode = orgUnit?.centreCode || '160';

    snapshot = {
      staffId: staff.staffId,
      staffCode: staff.staffCode,
      title: staff.title,
      fullName: staff.fullName,
      designation: staff.designation,
      phone: staff.phoneNumber || staff.phone,
      email: staff.email,
      grade: staff.grade,
      step: staff.step,
      faculty: staff.faculty,
      dept: staff.dept,
      bankName: staff.bankName,
      accountNo: staff.accountNo,
      department: departmentName,
      departmentId,
      centreCode,
    };
  } else {
    const selectedOrgUnitId = typeof formData?.orgUnitId === 'string' && formData.orgUnitId ? formData.orgUnitId : session.orgUnitId;
    const orgUnit = selectedOrgUnitId ? await orgUnitRepository.findById(selectedOrgUnitId) : null;
    departmentName = orgUnit?.name || (session.role === 'bursary' ? 'Bursary Directorate' : 'Central Administration');
    departmentId = orgUnit?.id || 'org-bursary-dir';
    centreCode = orgUnit?.centreCode || '160';

    snapshot = {
      staffId: session.staffId || 'ADMIN-001',
      staffCode: session.staffId || 'ADMIN-001',
      title: 'Mr.',
      fullName: session.fullName || 'Authorized Staff',
      designation: session.role === 'superadmin' ? 'System Administrator' : 'Bursary Officer',
      phone: '08000000000',
      email: submittedByEmail || session.email,
      department: departmentName,
      departmentId,
      centreCode,
    };
  }

  const enrichedFormData = { ...formData };
  if (formType === 'dlpo') {
    const existingDlpos = await submissionRepository.listPaginated({ formType: 'dlpo', page: 1, limit: 1 });
    const seq = mockDb.nextSequence('dlpo_lp_number', existingDlpos.total + 1);
    enrichedFormData.lpNumber = String(seq).padStart(7, '0');
  }

  const submission = await submissionRepository.create({
    referenceNumber: generateRefNumber(formType),
    formType,
    submittedByStaffId: snapshot.staffId,
    submittedByName: snapshot.fullName,
    submittedByEmail: snapshot.email,
    department: departmentName,
    departmentId,
    fundCode,
    centreCode,
    formattedFundCentreCode: `${fundCode}-${centreCode}`,
    staffSnapshot: snapshot,
    formData: enrichedFormData,
    supportingDocuments,
    status: 'Submitted',
    submittedDate: new Date().toISOString(),
  });

  await auditLogRepository.create({
    actorId: session.id,
    actorName: session.fullName,
    actorEmail: session.email,
    actorRole: session.role,
    action: 'FORM_SUBMITTED',
    entityType: 'submission',
    entityId: submission.id,
    details: `${snapshot.fullName} submitted ${formType} form (${submission.referenceNumber})`,
    ipAddress: request.headers.get('x-forwarded-for') ?? '127.0.0.1',
  });

  return apiSuccess(submission, 201);
}

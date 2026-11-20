import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getSession, apiSuccess, apiError } from '@/lib/server/auth';
import { staffRepository, auditLogRepository } from '@/lib/server/db';

const updateSchema = z.object({
  title: z.enum(['Prof.', 'Dr.', 'Mr.', 'Mrs.', 'Ms.', 'Engr.', 'Pharm.', 'Arch.']).optional(),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  middleName: z.string().optional(),
  email: z.string().email().regex(/^[a-zA-Z0-9._%+-]+@oauife\.edu\.ng$/, 'Must be an @oauife.edu.ng email').optional(),
  phone: z.string().min(1).optional(),
  designation: z.string().min(1).optional(),
  nin: z.string().length(11, 'NIN must be exactly 11 digits').regex(/^\d+$/).optional(),
  salaryType: z.enum(['CONTISS', 'CONUASS', 'CONMESS', 'CONPASS', 'CONTOPS', 'CONRAISS']).optional(),
  salaryGrade: z.string().min(1).optional(),
  salaryLevel: z.string().min(1).optional(),
  salaryStep: z.string().min(1).optional(),
  orgUnitId: z.string().min(1).optional(),
  role: z.enum(['superadmin', 'staff', 'bursary']).optional(),
  status: z.enum(['active', 'inactive', 'ACTIVE', 'INACTIVE']).optional().transform(v => v ? (v.toUpperCase() as 'ACTIVE' | 'INACTIVE') : undefined),
  bursaryUnit: z.enum(['Audit', 'Expenditure', 'Treasury', 'Advances', 'Final Accounts']).optional(),
});

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== 'superadmin') return apiError('Forbidden', 403);
  const { id } = await params;
  const staff = await staffRepository.findById(id);
  if (!staff) return apiError('Staff not found', 404);
  const { passwordHash: _, ...safe } = staff;
  return apiSuccess(safe);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== 'superadmin') return apiError('Forbidden', 403);

  const { id } = await params;
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return apiError('Validation failed', 400, parsed.error.flatten());

  const existing = await staffRepository.findById(id);
  if (!existing) return apiError('Staff not found', 404);

  if (parsed.data.email && parsed.data.email.toLowerCase() !== existing.email.toLowerCase()) {
    const duplicate = await staffRepository.findByEmail(parsed.data.email);
    if (duplicate && duplicate.id !== id) {
      return apiError(`Email ${parsed.data.email} is already registered to another staff member`, 409);
    }
  }

  const updateData = { ...parsed.data } as Partial<typeof existing>;
  if (parsed.data.firstName || parsed.data.lastName || parsed.data.title || parsed.data.middleName !== undefined) {
    const title = parsed.data.title ?? existing.title;
    const firstName = parsed.data.firstName ?? existing.firstName;
    const middleName = parsed.data.middleName !== undefined ? parsed.data.middleName : existing.middleName;
    const lastName = parsed.data.lastName ?? existing.lastName;
    updateData.fullName = [title, firstName, middleName, lastName].filter(Boolean).join(' ');
  }

  const updated = await staffRepository.update(id, updateData);
  if (!updated) return apiError('Update failed', 500);

  const isStatusOnly = Object.keys(parsed.data).length === 1 && parsed.data.status !== undefined;
  await auditLogRepository.create({
    actorId: session.id,
    actorName: session.fullName,
    actorEmail: session.email,
    actorRole: session.role,
    action: isStatusOnly ? 'STAFF_STATUS_UPDATED' : 'STAFF_UPDATED',
    entityType: 'staff',
    entityId: id,
    details: isStatusOnly
      ? `Updated status of ${existing.fullName} (${existing.staffId}) to ${parsed.data.status}`
      : `Updated staff profile particulars for ${updated.fullName} (${existing.staffId})`,
    ipAddress: request.headers.get('x-forwarded-for') ?? '127.0.0.1',
  });

  const { passwordHash: _, ...safe } = updated;
  return apiSuccess(safe);
}

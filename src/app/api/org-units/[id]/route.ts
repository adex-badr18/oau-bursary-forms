import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getSession, apiSuccess, apiError } from '@/lib/server/auth';
import { orgUnitRepository, auditLogRepository } from '@/lib/server/db';

const updateOrgUnitSchema = z.object({
  name: z.string().min(1).optional(),
  code: z.string().min(1).toUpperCase().optional(),
  type: z.enum(['faculty', 'department', 'directorate', 'division', 'unit']).optional(),
  parentUnitId: z.string().optional().nullable(),
  centreCode: z.string().min(1).max(5).optional(),
  status: z.enum(['active', 'inactive', 'ACTIVE', 'INACTIVE']).optional().transform(v => v ? (v.toUpperCase() as 'ACTIVE' | 'INACTIVE') : undefined),
});

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return apiError('Not authenticated', 401);

  const { id } = await params;
  const unit = await orgUnitRepository.findById(id);
  if (!unit) return apiError('Organizational unit not found', 404);

  return apiSuccess(unit);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== 'superadmin') return apiError('Forbidden', 403);

  const { id } = await params;
  const body = await request.json();
  const parsed = updateOrgUnitSchema.safeParse(body);
  if (!parsed.success) return apiError('Validation failed', 400, parsed.error.flatten());

  const existing = await orgUnitRepository.findById(id);
  if (!existing) return apiError('Organizational unit not found', 404);

  if (parsed.data.code && parsed.data.code.toUpperCase() !== existing.code.toUpperCase()) {
    const duplicate = await orgUnitRepository.findByCode(parsed.data.code);
    if (duplicate && duplicate.id !== id) {
      return apiError(`Unit code ${parsed.data.code} already exists`, 409);
    }
  }

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.parentUnitId === null) {
    updateData.parentUnitId = undefined;
  }

  const updated = await orgUnitRepository.update(id, updateData);
  if (!updated) return apiError('Update failed', 500);

  const isStatusOnly = Object.keys(parsed.data).length === 1 && parsed.data.status !== undefined;
  await auditLogRepository.create({
    actorId: session.id,
    actorName: session.fullName,
    actorEmail: session.email,
    actorRole: session.role,
    action: isStatusOnly ? 'ORG_UNIT_UPDATED' : 'ORG_UNIT_UPDATED',
    entityType: 'org_unit',
    entityId: id,
    details: isStatusOnly
      ? `Updated status of org unit ${existing.name} (${existing.code}) to ${parsed.data.status}`
      : `Updated org unit details for ${updated.name} (${updated.code})`,
    ipAddress: request.headers.get('x-forwarded-for') ?? '127.0.0.1',
  });

  return apiSuccess(updated);
}

import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getSession, apiSuccess, apiError } from '@/lib/server/auth';
import { expenseCodeRepository, auditLogRepository } from '@/lib/server/db';

const updateSchema = z.object({
  description: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  status: z.enum(['active', 'inactive', 'ACTIVE', 'INACTIVE']).optional().transform(v => v ? (v.toUpperCase() as 'ACTIVE' | 'INACTIVE') : undefined),
});

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return apiError('Not authenticated', 401);

  const { id } = await params;
  const item = await expenseCodeRepository.findById(id);
  if (!item) return apiError('Expense code not found', 404);

  return apiSuccess(item);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== 'superadmin') return apiError('Forbidden', 403);

  const { id } = await params;
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return apiError('Validation failed', 400, parsed.error.flatten());

  const existing = await expenseCodeRepository.findById(id);
  if (!existing) return apiError('Expense code not found', 404);

  const updated = await expenseCodeRepository.update(id, parsed.data);
  if (!updated) return apiError('Update failed', 500);

  const isStatusOnly = Object.keys(parsed.data).length === 1 && parsed.data.status !== undefined;
  await auditLogRepository.create({
    actorId: session.id,
    actorName: session.fullName,
    actorEmail: session.email,
    actorRole: session.role,
    action: 'EXPENSE_CODE_UPDATED',
    entityType: 'expense_code',
    entityId: id,
    details: isStatusOnly
      ? `Updated status of expense code ${existing.code} (${existing.description}) to ${parsed.data.status}`
      : `Updated expense code details for ${updated.code} - ${updated.description}`,
    ipAddress: request.headers.get('x-forwarded-for') ?? '127.0.0.1',
  });

  return apiSuccess(updated);
}

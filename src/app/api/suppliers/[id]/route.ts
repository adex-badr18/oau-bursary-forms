import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getSession, apiSuccess, apiError } from '@/lib/server/auth';
import { supplierRepository, auditLogRepository } from '@/lib/server/db';

const updateSupplierSchema = z.object({
  name: z.string().min(1).optional(),
  code: z.string().min(1).transform((v) => v.trim().toUpperCase()).optional(),
  address: z.string().min(1).optional(),
  category: z.string().optional(),
  effectiveDate: z.string().optional(),
  expiringDate: z.string().optional(),
  email: z.string().email('Valid email is required').optional().or(z.literal('')),
  phoneNumber: z.string().optional(),
  taxId: z.string().optional(),
  bankName: z.string().optional(),
  bankAddress: z.string().optional(),
  bankAccountNumber: z.string().optional(),
  bankSortCode: z.string().optional(),
  status: z
    .enum(['active', 'inactive', 'ACTIVE', 'INACTIVE'])
    .optional()
    .transform((v) => (v ? (v.toUpperCase() as 'ACTIVE' | 'INACTIVE') : undefined)),
});

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return apiError('Not authenticated', 401);

  const { id } = await params;
  const supplier = await supplierRepository.findById(id);
  if (!supplier) return apiError('Supplier not found', 404);

  return apiSuccess(supplier);
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== 'superadmin') return apiError('Forbidden', 403);

  const { id } = await params;
  const body = await request.json();
  const parsed = updateSupplierSchema.safeParse(body);
  if (!parsed.success) return apiError('Validation failed', 400, parsed.error.flatten());

  const existing = await supplierRepository.findById(id);
  if (!existing) return apiError('Supplier not found', 404);

  if (parsed.data.code && parsed.data.code.toUpperCase() !== existing.code.toUpperCase()) {
    const duplicate = await supplierRepository.findByCode(parsed.data.code);
    if (duplicate && duplicate.id !== id) {
      return apiError(`Supplier code ${parsed.data.code} already exists`, 409);
    }
  }

  const updated = await supplierRepository.update(id, parsed.data);
  if (!updated) return apiError('Update failed', 500);

  const isStatusOnly = Object.keys(parsed.data).length === 1 && parsed.data.status !== undefined;
  await auditLogRepository.create({
    actorId: session.id,
    actorName: session.fullName,
    actorEmail: session.email,
    actorRole: session.role,
    action: isStatusOnly ? 'SUPPLIER_STATUS_UPDATED' : 'SUPPLIER_UPDATED',
    entityType: 'supplier',
    entityId: id,
    details: isStatusOnly
      ? `Updated status of supplier ${existing.name} (${existing.code}) to ${parsed.data.status}`
      : `Updated supplier details for ${updated.name} (${updated.code})`,
    ipAddress: request.headers.get('x-forwarded-for') ?? '127.0.0.1',
  });

  return apiSuccess(updated);
}

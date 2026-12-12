import { NextRequest } from 'next/server';
import { getSession, apiSuccess, apiError } from '@/lib/server/auth';
import { supplierRepository, auditLogRepository } from '@/lib/server/db';
import type { Supplier } from '@/types';

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'superadmin') return apiError('Forbidden', 403);

  const body = await request.json();
  const { records } = body as { records: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>[] };
  if (!Array.isArray(records)) return apiError('records must be an array', 400);

  const validRecords = records.filter((r) => r.name?.trim() && r.code?.trim() && r.address?.trim());
  const result = await supplierRepository.bulkCreate(validRecords);

  await auditLogRepository.create({
    actorId: session.id,
    actorName: session.fullName,
    actorEmail: session.email,
    actorRole: session.role,
    action: 'SUPPLIER_BULK_UPLOADED',
    entityType: 'supplier',
    entityId: 'batch',
    details: `Bulk imported ${result.inserted} suppliers (${result.skipped} skipped)`,
    ipAddress: request.headers.get('x-forwarded-for') ?? '127.0.0.1',
  });

  return apiSuccess(result);
}

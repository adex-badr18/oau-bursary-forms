import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getSession, apiSuccess, apiError } from '@/lib/server/auth';
import { supplierRepository, auditLogRepository } from '@/lib/server/db';

const createSupplierSchema = z.object({
  name: z.string().min(1, 'Supplier name is required'),
  code: z.string().min(1, 'Supplier code is required').transform((v) => v.trim().toUpperCase()),
  address: z.string().min(1, 'Supplier address is required'),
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
    .default('ACTIVE')
    .transform((v) => v.toUpperCase() as 'ACTIVE' | 'INACTIVE'),
});

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return apiError('Not authenticated', 401);

  const { searchParams } = new URL(request.url);
  const result = await supplierRepository.list({
    page: Number(searchParams.get('page') || 1),
    limit: Number(searchParams.get('limit') || 15),
    search: searchParams.get('search') || undefined,
    category: searchParams.get('category') || undefined,
    status: (searchParams.get('status') as string) || undefined,
  });

  return apiSuccess(result);
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'superadmin') return apiError('Forbidden', 403);

  const body = await request.json();
  const parsed = createSupplierSchema.safeParse(body);
  if (!parsed.success) return apiError('Validation failed', 400, parsed.error.flatten());

  const existing = await supplierRepository.findByCode(parsed.data.code);
  if (existing) return apiError(`Supplier code ${parsed.data.code} already exists`, 409);

  const supplier = await supplierRepository.create(parsed.data);

  await auditLogRepository.create({
    actorId: session.id,
    actorName: session.fullName,
    actorEmail: session.email,
    actorRole: session.role,
    action: 'SUPPLIER_CREATED',
    entityType: 'supplier',
    entityId: supplier.id,
    details: `Created supplier ${supplier.name} (${supplier.code})`,
    ipAddress: request.headers.get('x-forwarded-for') ?? '127.0.0.1',
  });

  return apiSuccess(supplier, 201);
}

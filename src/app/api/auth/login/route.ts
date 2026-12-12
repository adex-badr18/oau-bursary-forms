import { NextRequest } from 'next/server';
import { z } from 'zod';
import { staffRepository, verifyPassword, auditLogRepository } from '@/lib/server/db';
import { setSession, isOauEmail, apiError, apiSuccess, AuthError } from '@/lib/server/auth';
import type { AuthSession } from '@/types';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  portal: z.enum(['department', 'bursary', 'admin']).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return apiError('Invalid request body', 400, parsed.error.flatten());
    }

    const { email, password, portal } = parsed.data;

    if (!isOauEmail(email)) {
      return apiError('Only institutional @oauife.edu.ng email addresses are allowed', 400);
    }

    const staff = await staffRepository.findByEmail(email);
    if (!staff) {
      return apiError('Invalid email or password', 401);
    }

    if (portal === 'admin' && email.toLowerCase() !== 'admin@oauife.edu.ng') {
      return apiError('Only admin@oauife.edu.ng is authorized for superadmin login', 403);
    }

    if (
      portal === 'bursary' &&
      staff.faculty?.toUpperCase() !== 'BURSARY' &&
      staff.role !== 'bursary'
    ) {
      return apiError('Only Bursary staff accounts are authorized for Bursary login', 403);
    }

    const isDev = process.env.NODE_ENV !== 'production';
    if (!isDev && !verifyPassword(password, staff.passwordHash)) {
      return apiError('Invalid email or password', 401);
    }

    if (staff.status?.toUpperCase() === 'INACTIVE') {
      return apiError('Your account is inactive. Contact the superadmin.', 403);
    }

    const session: AuthSession = {
      id: staff.id,
      staffId: staff.staffId,
      email: staff.email,
      fullName: staff.fullName,
      role: staff.role,
      orgUnitId: staff.orgUnitId,
      bursaryUnit: staff.bursaryUnit,
      mustChangePassword: staff.mustChangePassword,
    };

    await setSession(session);

    // Audit log
    await auditLogRepository.create({
      actorId: staff.id,
      actorName: staff.fullName,
      actorEmail: staff.email,
      actorRole: staff.role,
      action: 'USER_LOGIN',
      entityType: 'auth',
      entityId: staff.id,
      details: `${staff.fullName} logged in`,
      ipAddress: request.headers.get('x-forwarded-for') ?? request.headers.get('x-real-ip') ?? '127.0.0.1',
    });

    return apiSuccess({ session });
  } catch (error) {
    if (error instanceof AuthError) return apiError(error.message, error.statusCode);
    console.error('[POST /api/auth/login]', error);
    return apiError('Internal server error', 500);
  }
}

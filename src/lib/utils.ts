import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: string = 'NGN'): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function getAvailableFormsPath(role?: string): string {
  if (role === 'superadmin') return '/admin/forms';
  if (role === 'bursary') return '/bursary/forms';
  return '/department/dashboard';
}

export interface PortalRoutes {
  portal: 'admin' | 'bursary' | 'department';
  portalPrefix: string;
  availableFormsPath: string;
  submissionsPath: string;
  mySubmissionsPath: string;
  mySubmissionDetailBasePath: string;
  submissionSuccessPath: string;
  formBasePath: string;
}

export function getPortalRoutes(pathname: string): PortalRoutes {
  if (pathname.startsWith('/admin')) {
    return {
      portal: 'admin',
      portalPrefix: '/admin',
      availableFormsPath: '/admin/forms',
      submissionsPath: '/admin/my-submissions',
      mySubmissionsPath: '/admin/my-submissions',
      mySubmissionDetailBasePath: '/admin/my-submissions',
      submissionSuccessPath: '/admin/submission-success',
      formBasePath: '/admin/forms',
    };
  }
  if (pathname.startsWith('/bursary')) {
    return {
      portal: 'bursary',
      portalPrefix: '/bursary',
      availableFormsPath: '/bursary/forms',
      submissionsPath: '/bursary/submissions',
      mySubmissionsPath: '/bursary/my-submissions',
      mySubmissionDetailBasePath: '/bursary/my-submissions',
      submissionSuccessPath: '/bursary/submission-success',
      formBasePath: '/bursary/forms',
    };
  }
  return {
    portal: 'department',
    portalPrefix: '/department',
    availableFormsPath: '/department/dashboard',
    submissionsPath: '/department/submissions',
    mySubmissionsPath: '/department/submissions',
    mySubmissionDetailBasePath: '/department/submission',
    submissionSuccessPath: '/department/submission-success',
    formBasePath: '/department/forms',
  };
}

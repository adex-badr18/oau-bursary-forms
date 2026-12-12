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

/**
 * Formats a numeric string as user types with thousand separators (preserving up to 2 decimals).
 */
export function formatCurrencyInput(raw: string): string {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  if (!cleaned) return '';
  const parts = cleaned.split('.');
  const intPart = parts[0].replace(/^0+(?=\d)/, '');
  const formattedInt = intPart ? Number(intPart).toLocaleString('en-US') : '0';
  if (parts.length > 1) {
    const decPart = parts[1].slice(0, 2);
    return `${formattedInt}.${decPart}`;
  }
  return formattedInt;
}

export function parseCurrencyInput(formatted: string): number {
  const num = Number(String(formatted).replace(/,/g, '').trim());
  return Number.isFinite(num) ? num : 0;
}

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const SCALES = ['', 'Thousand', 'Million', 'Billion', 'Trillion'];

function convertHundreds(n: number): string {
  const parts: string[] = [];
  if (n >= 100) {
    parts.push(`${ONES[Math.floor(n / 100)]} Hundred`);
    n %= 100;
    if (n > 0) parts.push('and');
  }
  if (n >= 20) {
    const t = TENS[Math.floor(n / 10)];
    const o = ONES[n % 10];
    parts.push(o ? `${t}-${o}` : t);
  } else if (n > 0) {
    parts.push(ONES[n]);
  }
  return parts.join(' ');
}

function integerToWords(n: number): string {
  if (n === 0) return 'Zero';
  const groups: string[] = [];
  let scaleIdx = 0;
  let rem = Math.floor(n);
  while (rem > 0) {
    const chunk = rem % 1000;
    if (chunk > 0) {
      const chunkWords = convertHundreds(chunk);
      const scale = SCALES[scaleIdx];
      groups.unshift(scale ? `${chunkWords} ${scale}` : chunkWords);
    }
    rem = Math.floor(rem / 1000);
    scaleIdx++;
  }
  return groups.join(', ');
}

export function numberToNairaWords(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return 'Zero Naira Only';
  const rounded = Math.round(amount * 100) / 100;
  const naira = Math.floor(rounded);
  const kobo = Math.round((rounded - naira) * 100);
  const nairaWords = `${integerToWords(naira)} Naira`;
  if (kobo > 0) {
    return `${nairaWords}, ${integerToWords(kobo)} Kobo Only`;
  }
  return `${nairaWords} Only`;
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

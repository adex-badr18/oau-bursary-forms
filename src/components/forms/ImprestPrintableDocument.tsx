'use client';

import React from 'react';
import { format } from 'date-fns';
import type { FormSubmission } from '@/types';
import { numberToNairaWords } from '@/lib/utils';

export interface ImprestExpenseRow {
  serialNumber: number;
  expenseDescription: string;
  expenseCode: string;
  amount: number;
}

export interface ImprestPrintableData {
  referenceNumber?: string;
  department: string;
  periodCovered: string;
  imprestHolderName: string;
  fundCentreCode: string;
  accountName: string;
  accountNumber: string;
  bankName: string;
  phoneNumber: string;
  email: string;
  expenses: ImprestExpenseRow[];
  expensesSubtotal: number;
  expensesSubtotalWords: string;
  cashInHand: number;
  grandTotal: number;
  authorizationName: string;
  date: string;
}

export function buildImprestPrintableData(submission: FormSubmission): ImprestPrintableData {
  const fd = submission.formData || {};
  const snap = submission.staffSnapshot;
  const rawExpenses = Array.isArray(fd.expenses)
    ? fd.expenses
    : Array.isArray(fd.expenditures)
    ? fd.expenditures
    : [];

  const expenses: ImprestExpenseRow[] = rawExpenses.map((row: any, idx: number) => ({
    serialNumber: Number(row.serialNumber) || idx + 1,
    expenseDescription: String(row.expenseDescription || row.description || '—'),
    expenseCode: String(row.expenseCode || fd.expenseCode || '—'),
    amount: Number(row.amount || 0),
  }));

  const expensesSubtotal =
    typeof fd.expensesSubtotal === 'number'
      ? fd.expensesSubtotal
      : expenses.reduce((sum, r) => sum + r.amount, 0);

  const cashInHand = Number(fd.cashInHand ?? fd.balanceReturned ?? 0);
  const grandTotal =
    typeof fd.grandTotal === 'number' ? fd.grandTotal : expensesSubtotal + cashInHand;

  const holderName =
    fd.imprestHolderName ||
    submission.submittedByName ||
    submission.applicantName ||
    snap?.fullName ||
    '';

  return {
    referenceNumber: submission.referenceNumber,
    department: fd.department || submission.department || '',
    periodCovered: fd.periodCovered || fd.dateIssued || '',
    imprestHolderName: holderName,
    fundCentreCode:
      fd.fundCentreCode ||
      submission.formattedFundCentreCode ||
      (submission.fundCode && submission.centreCode ? `${submission.fundCode}-${submission.centreCode}` : '01-160'),
    accountName: fd.accountName || holderName,
    accountNumber: fd.accountNumber || snap?.accountNo || '',
    bankName: fd.bankName || snap?.bankName || '',
    phoneNumber: fd.phoneNumber || snap?.phone || '',
    email: fd.email || submission.submittedByEmail || snap?.email || '',
    expenses,
    expensesSubtotal,
    expensesSubtotalWords: fd.expensesSubtotalWords || numberToNairaWords(expensesSubtotal),
    cashInHand,
    grandTotal,
    authorizationName: (fd.authorizationName || holderName).toUpperCase(),
    date: fd.date || submission.submittedDate || '',
  };
}

function formatNaira(amount: number): string {
  return `₦${Number(amount || 0).toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDisplayDate(dateStr?: string): string {
  if (!dateStr) return '____________________';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return format(parsed, 'dd MMM, yyyy');
}

/**
 * Shared borderless 2-column particulars/account details + bordered expenses table
 * used both inside the Triplicate print copy and in the Submission Detail views.
 */
export function ImprestDetailsTables({
  data,
  compact = false,
}: {
  data: ImprestPrintableData;
  compact?: boolean;
}) {
  const cellPad = compact ? 'py-1 pr-3' : 'py-2 pr-4';

  return (
    <div className={compact ? 'space-y-4 text-xs' : 'space-y-6 text-sm'}>
      {/* Section 1: IMPREST HOLDER'S PARTICULARS */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2 border-b border-slate-300 pb-1">
          IMPREST HOLDER&apos;S PARTICULARS
        </h3>
        <table className="w-full border-collapse border-0">
          <tbody>
            <tr className="border-0">
              <td className={`w-1/2 align-top border-0 ${cellPad}`}>
                <span className="font-semibold text-slate-600">Faculty/Department/Unit: </span>
                <span className="text-slate-900 font-medium">{data.department || '—'}</span>
              </td>
              <td className={`w-1/2 align-top border-0 ${cellPad}`}>
                <span className="font-semibold text-slate-600">Period Covered by the Imprest: </span>
                <span className="text-slate-900 font-medium">{data.periodCovered || '—'}</span>
              </td>
            </tr>
            <tr className="border-0">
              <td className={`w-1/2 align-top border-0 ${cellPad}`}>
                <span className="font-semibold text-slate-600">Name of Imprest Holder: </span>
                <span className="text-slate-900 font-medium">{data.imprestHolderName || '—'}</span>
              </td>
              <td className={`w-1/2 align-top border-0 ${cellPad}`}>
                <span className="font-semibold text-slate-600">Fund/Centre Code: </span>
                <span className="font-mono font-semibold text-slate-900">{data.fundCentreCode || '01-160'}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Section 2: ACCOUNT DETAILS */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2 border-b border-slate-300 pb-1">
          ACCOUNT DETAILS
        </h3>
        <table className="w-full border-collapse border-0">
          <tbody>
            <tr className="border-0">
              <td className={`w-1/2 align-top border-0 ${cellPad}`}>
                <span className="font-semibold text-slate-600">Account Name: </span>
                <span className="text-slate-900 font-medium">{data.accountName || '—'}</span>
              </td>
              <td className={`w-1/2 align-top border-0 ${cellPad}`}>
                <span className="font-semibold text-slate-600">Account Number: </span>
                <span className="font-mono font-semibold text-slate-900">{data.accountNumber || '—'}</span>
              </td>
            </tr>
            <tr className="border-0">
              <td className={`w-1/2 align-top border-0 ${cellPad}`}>
                <span className="font-semibold text-slate-600">Bank Name: </span>
                <span className="text-slate-900 font-medium">{data.bankName || '—'}</span>
              </td>
              <td className={`w-1/2 align-top border-0 ${cellPad}`}>
                <span className="font-semibold text-slate-600">Phone Number: </span>
                <span className="font-mono text-slate-900">{data.phoneNumber || '—'}</span>
              </td>
            </tr>
            <tr className="border-0">
              <td className={`w-1/2 align-top border-0 ${cellPad}`} colSpan={2}>
                <span className="font-semibold text-slate-600">Email Address: </span>
                <span className="text-slate-900 font-medium">{data.email || '—'}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Section 3: EXPENSES (Bordered Table) */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
          EXPENSES
        </h3>
        <table className="w-full border-collapse border border-slate-400 text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-400 px-2.5 py-1.5 text-center w-14 font-bold text-slate-900">
                S/N
              </th>
              <th className="border border-slate-400 px-2.5 py-1.5 text-left font-bold text-slate-900">
                Expense Description
              </th>
              <th className="border border-slate-400 px-2.5 py-1.5 text-center w-28 font-bold text-slate-900">
                Expense Code
              </th>
              <th className="border border-slate-400 px-2.5 py-1.5 text-right w-36 font-bold text-slate-900">
                Amount (₦)
              </th>
            </tr>
          </thead>
          <tbody>
            {data.expenses.length === 0 ? (
              <tr>
                <td colSpan={4} className="border border-slate-400 px-2.5 py-3 text-center text-slate-500">
                  No expenses recorded
                </td>
              </tr>
            ) : (
              data.expenses.map((row, idx) => (
                <tr key={idx}>
                  <td className="border border-slate-400 px-2.5 py-1.5 text-center font-mono">
                    {row.serialNumber || idx + 1}
                  </td>
                  <td className="border border-slate-400 px-2.5 py-1.5 text-slate-900">
                    {row.expenseDescription || '—'}
                  </td>
                  <td className="border border-slate-400 px-2.5 py-1.5 text-center font-mono font-semibold">
                    {row.expenseCode || '—'}
                  </td>
                  <td className="border border-slate-400 px-2.5 py-1.5 text-right font-mono font-medium">
                    {formatNaira(row.amount)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr className="bg-slate-50">
              <td colSpan={3} className="border border-slate-400 px-2.5 py-1.5 text-right font-bold text-slate-900">
                Subtotal (Figures):
              </td>
              <td className="border border-slate-400 px-2.5 py-1.5 text-right font-mono font-bold text-slate-900">
                {formatNaira(data.expensesSubtotal)}
              </td>
            </tr>
            <tr className="bg-slate-50">
              <td colSpan={4} className="border border-slate-400 px-2.5 py-1.5 text-left text-slate-800">
                <span className="font-bold">Subtotal (In Words): </span>
                <span className="italic">{data.expensesSubtotalWords || 'Zero Naira Only'}</span>
              </td>
            </tr>
            <tr>
              <td colSpan={3} className="border border-slate-400 px-2.5 py-1.5 text-right font-semibold text-slate-800">
                Cash in Hand:
              </td>
              <td className="border border-slate-400 px-2.5 py-1.5 text-right font-mono font-semibold text-slate-900">
                {formatNaira(data.cashInHand)}
              </td>
            </tr>
            <tr className="bg-slate-100">
              <td colSpan={3} className="border border-slate-400 px-2.5 py-2 text-right font-extrabold text-slate-950 uppercase">
                Grand Total:
              </td>
              <td className="border border-slate-400 px-2.5 py-2 text-right font-mono font-extrabold text-slate-950">
                {formatNaira(data.grandTotal)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

/**
 * Shared Authorization Name, Authorized Signature, Date, and Official Stamp block
 * used in both the Triplicate print copy and the Imprest Submission Detail views.
 */
export function ImprestEndorsementBlock({
  authorizationName,
  imprestHolderName,
  date,
}: {
  authorizationName?: string;
  imprestHolderName?: string;
  date?: string;
}) {
  const formattedDate = formatDisplayDate(date);
  return (
    <div className="pt-6 mt-6 border-t border-slate-300 text-xs">
      <div className="mb-4">
        <span className="font-bold uppercase text-slate-700">Authorization Name: </span>
        <span className="font-extrabold uppercase tracking-wide text-slate-950">
          {(authorizationName || imprestHolderName || '').toUpperCase()}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-6 items-end pt-6">
        <div className="col-span-2 space-y-2">
          <div className="border-b border-slate-700 h-8" />
          <div className="flex justify-between text-[11px] text-slate-700 font-medium">
            <span>Authorized Signature</span>
            <span>
              Date: <strong className="text-slate-950">{formattedDate}</strong>
            </span>
          </div>
        </div>

        <div className="border border-dashed border-slate-500 rounded h-20 flex items-center justify-center text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Official Stamp
        </div>
      </div>
    </div>
  );
}

const COPY_WATERMARKS = ['ORIGINAL', 'DUPLICATE', 'TRIPLICATE'] as const;

/**
 * Triplicate print-only document (3 single-page copies: ORIGINAL, DUPLICATE, TRIPLICATE)
 * with centered OAU branding header, borderless 2-col particulars/account tables,
 * bordered Expenses table, and Signature/Date/Stamp endorsement block.
 */
export function ImprestPrintableDocument({ data }: { data: ImprestPrintableData }) {
  return (
    <div className="hidden print:block bg-white text-slate-950">
      {COPY_WATERMARKS.map((copyLabel, index) => (
        <div
          key={copyLabel}
          className={`relative bg-white px-4 py-3 ${
            index < COPY_WATERMARKS.length - 1 ? 'break-after-page' : ''
          }`}
          style={{ minHeight: '260mm' }}
        >
          {/* Watermark overlay (z-20 so table row backgrounds never partially cover it) */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 z-20 flex items-center justify-center"
          >
            <span
              className="text-6xl font-black tracking-[0.22em] uppercase whitespace-nowrap -rotate-30"
              style={{
                color: 'rgba(100, 116, 139, 0.2)',
                WebkitPrintColorAdjust: 'exact',
                printColorAdjust: 'exact',
              }}
            >
              {copyLabel}
            </span>
          </div>

          {/* Copy Content */}
          <div className="relative z-10 flex flex-col justify-between h-full space-y-5">
            <div>
              {/* Centered OAU Branding Header in exact requested order */}
              <div className="text-center space-y-1.5 border-b-2 border-slate-800 pb-3 mb-4">
                <p className="text-sm font-extrabold uppercase tracking-wide text-slate-950">
                  OBAFEMI AWOLOWO UNIVERSITY, ILE-IFE
                </p>
                <div className="flex justify-center py-0.5">
                  <img
                    src="/oau-crest.png"
                    alt="OAU Crest"
                    className="w-12 h-12 object-contain"
                  />
                </div>
                <h1 className="text-sm font-bold uppercase tracking-wide text-slate-900">
                  IMPREST HOLDER&apos;S RECEIPTS AND PAYMENTS SUMMARY
                </h1>
                <p className="text-xs italic font-medium text-slate-700">
                  To be completed in Triplicate ({copyLabel})
                </p>
                {data.referenceNumber && (
                  <p className="text-[11px] font-mono font-bold text-slate-800 pt-0.5">
                    Ref: {data.referenceNumber}
                  </p>
                )}
              </div>

              {/* Borderless Particulars/Account Details + Bordered Expenses Table */}
              <ImprestDetailsTables data={data} compact />
            </div>

            {/* Authorization & Signature / Date / Stamp Block */}
            <ImprestEndorsementBlock
              authorizationName={data.authorizationName}
              imprestHolderName={data.imprestHolderName}
              date={data.date}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

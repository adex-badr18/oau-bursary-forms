'use client';

import React from 'react';
import { format } from 'date-fns';
import type { FormSubmission } from '@/types';

export interface DLPOItemRow {
  serialNumber: number;
  quantity: number;
  itemDescription: string;
  rate: number;
  amount: number;
  remarks?: string;
}

export interface DLPOPrintableData {
  referenceNumber?: string;
  lpNumber: string;
  supplierName: string;
  supplierCode: string;
  supplierAddress: string;
  supplierEmail: string;
  supplierPhone: string;
  supplierTin: string;
  bankNameAddress: string;
  accountNumber: string;
  bankSortCode: string;
  department: string;
  expectedSupplyDate: string;
  invoiceQuoteDate: string;
  fundCode: string;
  centreCode: string;
  expenseDescription: string;
  expenseCode: string;
  items: DLPOItemRow[];
  totalAmount: number;
}

function formatNaira(amount: number): string {
  return `₦${Number(amount || 0).toLocaleString('en-NG', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDisplayDate(dateStr?: string): string {
  if (!dateStr) return '—';
  if (dateStr.toLowerCase() === 'immediate') return 'Immediate';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return format(parsed, 'dd MMM, yyyy');
}

export function buildDLPOPrintableData(submission: FormSubmission): DLPOPrintableData {
  const fd = submission.formData || {};
  const rawItems = Array.isArray(fd.items) ? fd.items : [];
  const items: DLPOItemRow[] = rawItems.map((row: any, idx: number) => {
    const qty = Number(row.quantity ?? row.qty ?? 0);
    const rate = Number(row.rate ?? row.unitPrice ?? 0);
    const amount = Number(row.amount ?? row.total ?? qty * rate);
    return {
      serialNumber: Number(row.serialNumber) || idx + 1,
      quantity: qty,
      itemDescription: String(row.itemDescription || row.description || '—'),
      rate,
      amount,
      remarks: row.remarks ? String(row.remarks) : '',
    };
  });

  const totalAmount =
    typeof fd.totalAmount === 'number'
      ? fd.totalAmount
      : items.reduce((sum, r) => sum + r.amount, 0);

  return {
    referenceNumber: submission.referenceNumber,
    lpNumber: String(fd.lpNumber || '0000001'),
    supplierName: String(fd.supplierName || fd.supplier || '—'),
    supplierCode: String(fd.supplierCode || '—'),
    supplierAddress: String(fd.supplierAddress || '—'),
    supplierEmail: String(fd.supplierEmail || '—'),
    supplierPhone: String(fd.supplierPhone || '—'),
    supplierTin: String(fd.supplierTin || '—'),
    bankNameAddress: String(fd.bankNameAddress || '—'),
    accountNumber: String(fd.accountNumber || '—'),
    bankSortCode: String(fd.bankSortCode || '—'),
    department: String(fd.department || submission.department || '—'),
    expectedSupplyDate: String(fd.expectedSupplyDate || fd.deliveryDate || 'Immediate'),
    invoiceQuoteDate: String(fd.invoiceQuoteDate || submission.submittedDate || ''),
    fundCode: String(fd.fundCode || submission.fundCode || '01'),
    centreCode: String(fd.centreCode || submission.centreCode || '—'),
    expenseDescription: String(fd.expenseDescription || '—'),
    expenseCode: String(fd.expenseCode || '—'),
    items,
    totalAmount,
  };
}

export function DLPOEndorsementBlock() {
  return (
    <div className="pt-3 mt-3 border-t border-slate-300 text-xs">
      <table className="w-full border-collapse border-0">
        <tbody>
          <tr className="border-0">
            <td className="w-1/2 align-bottom border-0 pr-6 pt-4">
              <div className="border-b border-slate-700 h-7 mb-1.5" />
              <div className="flex justify-between text-[11px] text-slate-800 font-medium">
                <span>Head of Faculty/Department/Unit (Signature)</span>
                <span>Date: __________</span>
              </div>
            </td>
            <td className="w-1/2 align-bottom border-0 pl-6 pt-4">
              <div className="border-b border-slate-700 h-7 mb-1.5" />
              <div className="flex justify-between text-[11px] text-slate-800 font-medium">
                <span>Bursar (Signature)</span>
                <span>Date: __________</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export function DLPOSupplierAndChargeSection({
  data,
  includeExpenseDescriptionInChargeBox = false,
  compact = false,
}: {
  data: DLPOPrintableData;
  includeExpenseDescriptionInChargeBox?: boolean;
  compact?: boolean;
}) {
  const cellPad = compact ? 'py-0.5 pr-3' : 'py-1.5 pr-4';
  const expectedDateFormatted = formatDisplayDate(data.expectedSupplyDate);
  const invoiceDateFormatted = formatDisplayDate(data.invoiceQuoteDate);

  return (
    <div className={compact ? 'space-y-3 text-[11px]' : 'space-y-5 text-xs'}>
      {/* Supplier's Information (Borderless 2-column table) */}
      <div>
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 mb-1.5 border-b border-slate-300 pb-0.5">
          SUPPLIER&apos;S INFORMATION
        </h3>
        <table className="w-full border-collapse border-0">
          <tbody>
            <tr className="border-0">
              <td className={`w-1/2 align-top border-0 ${cellPad}`}>
                <span className="font-semibold text-slate-600">Supplier&apos;s Name: </span>
                <span className="text-slate-900 font-medium">{data.supplierName}</span>
              </td>
              <td className={`w-1/2 align-top border-0 ${cellPad}`}>
                <span className="font-semibold text-slate-600">Supplier&apos;s Address: </span>
                <span className="text-slate-900 font-medium">{data.supplierAddress}</span>
              </td>
            </tr>
            <tr className="border-0">
              <td className={`w-1/2 align-top border-0 ${cellPad}`}>
                <span className="font-semibold text-slate-600">Email Address: </span>
                <span className="text-slate-900">{data.supplierEmail || '—'}</span>
              </td>
              <td className={`w-1/2 align-top border-0 ${cellPad}`}>
                <span className="font-semibold text-slate-600">Mobile Phone No: </span>
                <span className="font-mono text-slate-900">{data.supplierPhone || '—'}</span>
              </td>
            </tr>
            <tr className="border-0">
              <td className={`w-1/2 align-top border-0 ${cellPad}`}>
                <span className="font-semibold text-slate-600">Tax Identification No (TIN): </span>
                <span className="font-mono font-semibold text-slate-900">{data.supplierTin || '—'}</span>
              </td>
              <td className={`w-1/2 align-top border-0 ${cellPad}`}>
                <span className="font-semibold text-slate-600">Bank Name/Address: </span>
                <span className="text-slate-900">{data.bankNameAddress || '—'}</span>
              </td>
            </tr>
            <tr className="border-0">
              <td className={`w-1/2 align-top border-0 ${cellPad}`}>
                <span className="font-semibold text-slate-600">Account No: </span>
                <span className="font-mono font-semibold text-slate-900">{data.accountNumber || '—'}</span>
              </td>
              <td className={`w-1/2 align-top border-0 ${cellPad}`}>
                <span className="font-semibold text-slate-600">Bank Sort Code: </span>
                <span className="font-mono text-slate-900">{data.bankSortCode || '—'}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Charge Box (Bordered Table) */}
      <div>
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 mb-1">
          CHARGE BOX
        </h3>
        <table className="w-full border-collapse border border-slate-400 text-[11px]">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-400 px-2 py-1 text-center font-bold">Fund Code</th>
              <th className="border border-slate-400 px-2 py-1 text-center font-bold">Centre Code</th>
              {includeExpenseDescriptionInChargeBox && (
                <th className="border border-slate-400 px-2 py-1 text-left font-bold">Expense Description</th>
              )}
              <th className="border border-slate-400 px-2 py-1 text-center font-bold">Expense Code</th>
              <th className="border border-slate-400 px-2 py-1 text-center font-bold">Supplier&apos;s Code</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-slate-400 px-2 py-1 text-center font-mono font-semibold">{data.fundCode}</td>
              <td className="border border-slate-400 px-2 py-1 text-center font-mono font-semibold">{data.centreCode}</td>
              {includeExpenseDescriptionInChargeBox && (
                <td className="border border-slate-400 px-2 py-1 text-left">{data.expenseDescription}</td>
              )}
              <td className="border border-slate-400 px-2 py-1 text-center font-mono font-semibold">{data.expenseCode}</td>
              <td className="border border-slate-400 px-2 py-1 text-center font-mono font-semibold">{data.supplierCode}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Supply Request & Note to Suppliers Paragraphs */}
      <div className="space-y-1.5 text-slate-900 leading-relaxed">
        <p className="whitespace-pre-line">
          Please supply the following goods to <strong>{data.department}</strong>, Obafemi Awolowo University, Ile-Ife, on or before{' '}
          <strong>{expectedDateFormatted}</strong>.{'\n'}
          Your Invoice/Quotation dated <strong>{invoiceDateFormatted}</strong> refers.
        </p>
        <p className="italic text-slate-800">
          <strong>Note to Suppliers:</strong> Please address Invoice and Quotation to{' '}
          <strong>{data.department}</strong>, Obafemi Awolowo University, Ile-Ife.
        </p>
      </div>
    </div>
  );
}

export function DLPOItemsTable({
  items,
  totalAmount,
  showTotal = true,
}: {
  items: DLPOItemRow[];
  totalAmount: number;
  showTotal?: boolean;
}) {
  return (
    <div>
      <table className="w-full border-collapse border border-slate-400 text-[11px]">
        <thead>
          <tr className="bg-slate-100">
            <th className="border border-slate-400 px-2 py-1 text-center w-10 font-bold">S/N</th>
            <th className="border border-slate-400 px-2 py-1 text-center w-14 font-bold">Qty</th>
            <th className="border border-slate-400 px-2 py-1 text-left font-bold">Item Description</th>
            <th className="border border-slate-400 px-2 py-1 text-right w-24 font-bold">Rate (₦)</th>
            <th className="border border-slate-400 px-2 py-1 text-right w-28 font-bold">Amount (₦:K)</th>
            <th className="border border-slate-400 px-2 py-1 text-left w-28 font-bold">Remarks</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan={6} className="border border-slate-400 px-2 py-3 text-center text-slate-500">
                No items added
              </td>
            </tr>
          ) : (
            items.map((item, idx) => (
              <tr key={idx}>
                <td className="border border-slate-400 px-2 py-1 text-center font-mono">{item.serialNumber}</td>
                <td className="border border-slate-400 px-2 py-1 text-center font-mono">{item.quantity}</td>
                <td className="border border-slate-400 px-2 py-1 text-slate-900">{item.itemDescription}</td>
                <td className="border border-slate-400 px-2 py-1 text-right font-mono">{formatNaira(item.rate)}</td>
                <td className="border border-slate-400 px-2 py-1 text-right font-mono font-semibold">{formatNaira(item.amount)}</td>
                <td className="border border-slate-400 px-2 py-1 text-slate-700">{item.remarks || '—'}</td>
              </tr>
            ))
          )}
        </tbody>
        {showTotal && (
          <tfoot>
            <tr className="bg-slate-100">
              <td colSpan={4} className="border border-slate-400 px-2 py-1.5 text-right font-extrabold uppercase text-slate-950">
                Total:
              </td>
              <td className="border border-slate-400 px-2 py-1.5 text-right font-mono font-extrabold text-slate-950">
                {formatNaira(totalAmount)}
              </td>
              <td className="border border-slate-400 px-2 py-1.5" />
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

/**
 * On-screen details view for Submission Detail pages.
 */
export function DLPODetailsTables({ data }: { data: DLPOPrintableData }) {
  return (
    <div className="space-y-5">
      <DLPOSupplierAndChargeSection data={data} includeExpenseDescriptionInChargeBox />
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">ITEMS</h3>
        <DLPOItemsTable items={data.items} totalAmount={data.totalAmount} showTotal />
      </div>
    </div>
  );
}

function DLPOPrintFooter() {
  return (
    <div className="pt-2 mt-2 border-t border-slate-300 text-[9.5px] leading-snug text-slate-800 space-y-1.5">
      <div>
        <span className="font-bold uppercase text-slate-950">NOTE: </span>
        The University accepts no liability to pay for goods or services other than those supplied under contract unless
        they are ordered on this Local Purchase Order form and countersigned by or on behalf of the Bursar.
      </div>
      <div>
        <p className="font-bold uppercase text-slate-950">SPECIAL INSTRUCTION:</p>
        <p>This special LPO is to be used for the time being for the following:</p>
        <ol className="grid grid-cols-2 gap-x-4 list-decimal list-inside mt-0.5">
          <li>Servicing of Vehicles</li>
          <li>Maintenance of Equipment not covered by the University Servicing Contracts,</li>
          <li>Provisions &amp; Foodstuffs by the Halls</li>
          <li>For Laundry</li>
          <li>Drugs &amp; Dressing</li>
          <li>Animal Feeds</li>
        </ol>
      </div>
    </div>
  );
}

const COPY_WATERMARKS = ['ORIGINAL', 'DUPLICATE', 'TRIPLICATE', 'QUADRUPLICATE'] as const;
const FIRST_PAGE_ITEMS = 8;
const CONTINUATION_PAGE_ITEMS = 16;

function paginateItems(items: DLPOItemRow[]): DLPOItemRow[][] {
  if (items.length <= FIRST_PAGE_ITEMS) return [items];
  const pages: DLPOItemRow[][] = [items.slice(0, FIRST_PAGE_ITEMS)];
  for (let i = FIRST_PAGE_ITEMS; i < items.length; i += CONTINUATION_PAGE_ITEMS) {
    pages.push(items.slice(i, i + CONTINUATION_PAGE_ITEMS));
  }
  return pages;
}

/**
 * Quadruplicate print document (4 copies: ORIGINAL, DUPLICATE, TRIPLICATE, QUADRUPLICATE).
 * Supports multi-page item lists per copy with repeating watermark and NOTE/SPECIAL INSTRUCTION footer on every page.
 */
export function DLPOPrintableDocument({
  data,
  previewMode = false,
}: {
  data: DLPOPrintableData;
  previewMode?: boolean;
}) {
  const itemPages = paginateItems(data.items);
  const totalPagesPerCopy = itemPages.length;

  return (
    <div
      className={
        previewMode
          ? 'block space-y-6 bg-slate-100 p-4 rounded-lg text-slate-950'
          : 'hidden print:block bg-white text-slate-950'
      }
    >
      {COPY_WATERMARKS.map((copyLabel, copyIdx) =>
        itemPages.map((pageItems, pageIdx) => {
          const isFirstPage = pageIdx === 0;
          const isLastPage = pageIdx === totalPagesPerCopy - 1;
          const isVeryLastOverall =
            copyIdx === COPY_WATERMARKS.length - 1 && isLastPage;

          return (
            <div
              key={`${copyLabel}-${pageIdx}`}
              className={`relative bg-white px-5 py-4 ${
                previewMode ? 'shadow-md border border-slate-200 mx-auto max-w-[210mm]' : ''
              } ${!isVeryLastOverall ? 'break-after-page' : ''}`}
              style={{ minHeight: '262mm' }}
            >
              {/* Watermark overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-0 z-20 flex items-center justify-center"
              >
                <span
                  className="text-5xl sm:text-6xl font-black tracking-[0.2em] uppercase whitespace-nowrap -rotate-30"
                  style={{
                    color: 'rgba(100, 116, 139, 0.2)',
                    WebkitPrintColorAdjust: 'exact',
                    printColorAdjust: 'exact',
                  }}
                >
                  {copyLabel}
                </span>
              </div>

              {/* Page Content */}
              <div className="relative z-10 flex flex-col justify-between min-h-[254mm]">
                <div className="space-y-3">
                  {isFirstPage ? (
                    <div className="relative border-b-2 border-slate-800 pb-2.5 mb-2">
                      {/* Top-Right Absolute Bordered LP Number Box */}
                      <div className="absolute top-0 right-0 border border-slate-700 bg-white px-2.5 py-1.5 text-left max-w-[185px]">
                        <p className="text-[11px] font-bold text-slate-950">
                          LP No: <span className="font-mono text-xs">{data.lpNumber}</span>
                        </p>
                        <p className="text-[8.5px] leading-tight text-slate-700 mt-0.5">
                          Failure to quote this order number on your invoice may delay payment.
                        </p>
                      </div>

                      {/* Centered OAU Branding Header in exact requested order */}
                      <div className="text-center space-y-1 px-44">
                        <p className="text-xs font-extrabold uppercase tracking-wide text-slate-950">
                          OBAFEMI AWOLOWO UNIVERSITY, ILE-IFE
                        </p>
                        <div className="flex justify-center py-0.5">
                          <img
                            src="/oau-crest.png"
                            alt="OAU Crest"
                            className="w-10 h-10 object-contain"
                          />
                        </div>
                        <h1 className="text-xs font-bold uppercase tracking-wide text-slate-900">
                          LOCAL PURCHASE ORDER
                        </h1>
                        <p className="text-[10px] italic text-slate-600">
                          {copyLabel}
                          {totalPagesPerCopy > 1 ? ` (Page ${pageIdx + 1} of ${totalPagesPerCopy})` : ''}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between border-b border-slate-400 pb-1.5 mb-2 text-[11px]">
                      <span className="font-bold uppercase">
                        OBAFEMI AWOLOWO UNIVERSITY, ILE-IFE — LOCAL PURCHASE ORDER ({copyLabel})
                      </span>
                      <span className="font-mono font-bold">
                        LP No: {data.lpNumber} • Page {pageIdx + 1} of {totalPagesPerCopy}
                      </span>
                    </div>
                  )}

                  {isFirstPage && (
                    <DLPOSupplierAndChargeSection
                      data={data}
                      includeExpenseDescriptionInChargeBox={false}
                      compact
                    />
                  )}

                  <div>
                    {!isFirstPage && (
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 mb-1">
                        ITEMS (CONTINUED)
                      </h3>
                    )}
                    <DLPOItemsTable
                      items={pageItems}
                      totalAmount={data.totalAmount}
                      showTotal={isLastPage}
                    />
                  </div>

                  {isLastPage && <DLPOEndorsementBlock />}
                </div>

                <DLPOPrintFooter />
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}


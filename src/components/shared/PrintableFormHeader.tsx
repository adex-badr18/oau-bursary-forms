'use client';

import React from 'react';
import { format } from 'date-fns';

interface PrintableFormHeaderProps {
  referenceNumber: string;
  formTypeTitle: string;
  submittedDate: string | Date;
  fundCentreCode?: string;
  department?: string;
  applicantName?: string;
  status?: string;
  statusColorClass?: string;
}

export function PrintableFormHeader({
  referenceNumber,
  formTypeTitle,
  submittedDate,
  fundCentreCode,
  department,
  applicantName,
  status,
  statusColorClass,
}: PrintableFormHeaderProps) {
  const formattedDate = submittedDate
    ? format(new Date(submittedDate), 'EEEE, MMMM dd, yyyy • hh:mm a')
    : '—';

  return (
    <div className="border-b-2 border-slate-900 pb-5 mb-6">
      {/* Official Stationery Letterhead */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src="/oau-crest.png"
            alt="Obafemi Awolowo University Crest"
            className="w-20 h-auto object-contain shrink-0"
          />
          <div className="text-center sm:text-left">
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-950 uppercase font-serif">
              Obafemi Awolowo University
            </h1>
            <p className="text-xs sm:text-sm font-semibold tracking-wide text-slate-700 uppercase">
              Ile-Ife, Osun State, Nigeria
            </p>
            <p className="text-sm sm:text-base font-bold text-blue-900 uppercase tracking-wider mt-0.5">
              Bursary Department
            </p>
            <p className="text-[11px] text-slate-500 font-medium">
              Digital Form Submission & Financial Processing System
            </p>
          </div>
        </div>

        {/* Reference & Fund Code Block */}
        <div className="flex flex-col sm:items-end text-center sm:text-right gap-1.5 shrink-0">
          <div className="inline-flex items-center gap-2">
            <span className="font-mono text-xs px-2.5 py-1 rounded bg-slate-900 text-white font-bold tracking-wider">
              REF: {referenceNumber}
            </span>
            {fundCentreCode && (
              <span className="font-mono text-xs px-2.5 py-1 rounded bg-blue-50 text-blue-900 font-bold border border-blue-200">
                {fundCentreCode}
              </span>
            )}
          </div>
          {status && (
            <div className="text-xs font-semibold">
              Status:{' '}
              <span
                className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                  statusColorClass || 'bg-slate-100 text-slate-800'
                }`}
              >
                {status}
              </span>
            </div>
          )}
          <p className="text-[11px] text-slate-500 font-mono">
            Generated: {format(new Date(), 'dd/MM/yyyy HH:mm')}
          </p>
        </div>
      </div>

      {/* Document Title Banner */}
      <div className="mt-4 pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/80 p-2.5 rounded-lg border border-slate-200/60">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
            Official Form Designation
          </span>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 uppercase tracking-tight">
            {formTypeTitle}
          </h2>
        </div>
        <div className="text-left sm:text-right text-xs text-slate-600">
          <div>
            <span className="text-slate-400">Date Logged:</span>{' '}
            <span className="font-semibold text-slate-800">{formattedDate}</span>
          </div>
          {(department || applicantName) && (
            <div className="text-[11px] text-slate-500 mt-0.5">
              {applicantName && <span className="font-medium text-slate-700">{applicantName}</span>}
              {applicantName && department && <span> • </span>}
              {department && <span>{department}</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PrintableFormHeader;

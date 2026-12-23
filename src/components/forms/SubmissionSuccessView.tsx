'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, usePathname } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, FileText, List, Loader2, Printer } from 'lucide-react';
import { formTypeLabels, type FormSubmission, type FormType } from '@/types';
import { getPortalRoutes } from '@/lib/utils';
import {
  ImprestPrintableDocument,
  buildImprestPrintableData,
} from '@/components/forms/ImprestPrintableDocument';
import {
  DLPOPrintableDocument,
  buildDLPOPrintableData,
} from '@/components/forms/DLPOPrintableDocument';

function SubmissionSuccessContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const formType = (searchParams.get('formType') || 'cash-advance') as FormType;
  const refParam = searchParams.get('ref');
  const subId = searchParams.get('id');

  const routes = getPortalRoutes(pathname);
  const referenceNumber = refParam || 'CA-2026-0001';
  const isImprest = formType === 'imprest-holder';
  const isDlpo = formType === 'dlpo';
  const hasCustomPrintable = isImprest || isDlpo;

  const [submission, setSubmission] = useState<FormSubmission | null>(null);
  const [isLoadingSubmission, setIsLoadingSubmission] = useState(Boolean(hasCustomPrintable && subId));

  useEffect(() => {
    if (!hasCustomPrintable || !subId) {
      setIsLoadingSubmission(false);
      return;
    }

    let isMounted = true;
    async function loadSubmission() {
      setIsLoadingSubmission(true);
      try {
        const res = await fetch(`/api/submissions/${subId}`);
        const json = await res.json();
        if (isMounted && res.ok && json.success && json.data) {
          setSubmission(json.data);
        }
      } catch {
        // Non-fatal
      } finally {
        if (isMounted) setIsLoadingSubmission(false);
      }
    }

    loadSubmission();
    return () => {
      isMounted = false;
    };
  }, [hasCustomPrintable, subId]);

  const imprestData = isImprest && submission ? buildImprestPrintableData(submission) : null;
  const dlpoData = isDlpo && submission ? buildDLPOPrintableData(submission) : null;

  const detailsHref = `${routes.mySubmissionDetailBasePath}/${subId}`;
  const trackLabel = 'Track in My Submissions';

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <>
    <div className={`w-full xl:max-w-2xl 2xl:max-w-3xl xl:mx-auto space-y-6 ${imprestData || dlpoData ? 'print:hidden' : ''}`}>
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="text-center pb-4 flex flex-col items-center">
          <img
            src="/oau-crest.png"
            alt="OAU Crest"
            className="w-16 h-auto object-contain mb-3 drop-shadow-sm"
          />
          <span className="text-[11px] font-bold tracking-wider uppercase text-blue-900 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200 mb-2">
            Obafemi Awolowo University Bursary
          </span>
          <div className="mx-auto w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-2">
            <CheckCircle2 className="w-7 h-7 text-emerald-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-slate-900">Digital Submission Complete!</CardTitle>
          <CardDescription>
            Your {formTypeLabels[formType] || 'form'} has been logged into the University Bursary system.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-center space-y-1">
            <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">University Reference Tracking Number</p>
            <p className="text-3xl font-extrabold text-blue-900 font-mono tracking-tight">{referenceNumber}</p>
            <p className="text-xs text-blue-600">Generated on {new Date().toLocaleDateString()}</p>
          </div>

          {/* Action CTAs: Immediate Print */}
          <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-3">
            <div className="flex items-start gap-3">
              <Printer className="w-5 h-5 text-amber-700 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-amber-950">Physical Endorsement Required</h4>
                <p className="text-xs text-amber-900 mt-0.5">
                  University Bursary regulations mandate physical delivery of the signed and stamped hard copy to begin processing.
                </p>
              </div>
            </div>

            <Button
              onClick={handlePrint}
              disabled={hasCustomPrintable && isLoadingSubmission}
              className="w-full bg-indigo-700 hover:bg-indigo-800 text-xs font-semibold"
            >
              {hasCustomPrintable && isLoadingSubmission ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Preparing Printable Form...
                </>
              ) : (
                <>
                  <Printer className="w-4 h-4 mr-2" /> Print Official Form for Physical Endorsement
                </>
              )}
            </Button>
          </div>

          {/* 3-Step Physical-to-Digital Flow */}
          <div className="border-t border-slate-100 pt-5 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Next Steps for Formal Processing:
            </h4>
            <ol className="space-y-2 text-xs text-slate-700">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-slate-200 font-bold flex items-center justify-center text-slate-800 shrink-0 text-[11px]">
                  1
                </span>
                <span>
                  <strong>Print this form:</strong> Use the button above to print the official university stationery layout.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-slate-200 font-bold flex items-center justify-center text-slate-800 shrink-0 text-[11px]">
                  2
                </span>
                <span>
                  <strong>Sign & Obtain HOD Stamp:</strong> Sign as applicant, and have your Head of Unit or Dean append their signature and official rubber stamp in Section C.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-slate-200 font-bold flex items-center justify-center text-slate-800 shrink-0 text-[11px]">
                  3
                </span>
                <span>
                  <strong>Deliver to Bursary:</strong> Submit the physical hard copy to the Bursary processing desk. Once received, the officer will cross-check and move status from <em>Submitted</em> to <em>In Review</em>.
                </span>
              </li>
            </ol>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            {subId && (
              <Link href={detailsHref} className="flex-1">
                <Button variant="outline" className="w-full text-xs">
                  View Submission Details
                </Button>
              </Link>
            )}
            <Link href={routes.mySubmissionsPath} className="flex-1">
              <Button variant="outline" className="w-full text-xs">
                <List className="w-3.5 h-3.5 mr-1.5" /> {trackLabel}
              </Button>
            </Link>
            <Link href={routes.availableFormsPath} className="flex-1">
              <Button className="w-full text-xs bg-slate-900 hover:bg-slate-800">
                <FileText className="w-3.5 h-3.5 mr-1.5" /> Submit Another Form
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
    {imprestData && <ImprestPrintableDocument data={imprestData} />}
    {dlpoData && <DLPOPrintableDocument data={dlpoData} />}
    </>
  );
}

export function SubmissionSuccessView() {
  return (
    <Suspense fallback={<div className="text-center py-12 text-sm text-slate-500">Loading submission summary...</div>}>
      <SubmissionSuccessContent />
    </Suspense>
  );
}

export default SubmissionSuccessView;

'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { getPortalRoutes } from '@/lib/utils';

// Lazy load form components for high performance
const CashAdvanceForm = dynamic(() => import('@/components/forms/CashAdvanceForm'), {
  loading: () => <div className="p-8 text-center text-sm text-slate-500">Loading Cash Advance Form...</div>,
});
const DLPOForm = dynamic(() => import('@/components/forms/DLPOForm'), {
  loading: () => <div className="p-8 text-center text-sm text-slate-500">Loading DLPO Form...</div>,
});
const ExpenditureAuthorizationForm = dynamic(() => import('@/components/forms/ExpenditureAuthorizationForm'), {
  loading: () => <div className="p-8 text-center text-sm text-slate-500">Loading Expenditure Form...</div>,
});
const DutyMileageForm = dynamic(() => import('@/components/forms/DutyMileageForm'), {
  loading: () => <div className="p-8 text-center text-sm text-slate-500">Loading Duty Mileage Form...</div>,
});
const ImprestHolderForm = dynamic(() => import('@/components/forms/ImprestHolderForm'), {
  loading: () => <div className="p-8 text-center text-sm text-slate-500">Loading Imprest Form...</div>,
});

interface PortalFormDispatcherProps {
  formType: string;
}

export function PortalFormDispatcher({ formType }: PortalFormDispatcherProps) {
  const pathname = usePathname();
  const routes = getPortalRoutes(pathname);

  switch (formType) {
    case 'cash-advance':
      return <CashAdvanceForm />;
    case 'dlpo':
      return <DLPOForm />;
    case 'expenditure-authorization':
      return <ExpenditureAuthorizationForm />;
    case 'duty-mileage':
      return <DutyMileageForm />;
    case 'imprest-holder':
      return <ImprestHolderForm />;
    default:
      return (
        <div className="w-full max-w-xl mx-auto py-12 text-center space-y-4">
          <Card className="border-red-200 bg-red-50/50">
            <CardHeader>
              <div className="mx-auto w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-2">
                <AlertCircle className="w-6 h-6" />
              </div>
              <CardTitle className="text-lg text-red-900 font-bold">Unknown Form Type</CardTitle>
              <CardDescription className="text-red-700 text-xs">
                The requested form identifier <span className="font-mono font-bold">&quot;{formType}&quot;</span> is not recognized by the university system.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href={routes.availableFormsPath}>
                <Button variant="outline" className="text-xs">
                  <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Return to Available Forms
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      );
  }
}

export default PortalFormDispatcher;

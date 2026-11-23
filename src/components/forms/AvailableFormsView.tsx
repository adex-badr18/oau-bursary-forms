'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, ArrowRight } from 'lucide-react';
import { formTypeLabels, formTypeDescriptions } from '@/lib/data';
import { FormType } from '@/types';
import { getPortalRoutes } from '@/lib/utils';

const formTypes: FormType[] = [
  'cash-advance',
  'dlpo',
  'expenditure-authorization',
  'duty-mileage',
  'imprest-holder',
];

interface AvailableFormsViewProps {
  title?: string;
  description?: string;
}

export function AvailableFormsView({
  title = 'Available Forms',
  description = 'Select an official university bursary form to begin submission',
}: AvailableFormsViewProps) {
  const pathname = usePathname();
  const routes = getPortalRoutes(pathname);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h2>
        <p className="text-sm text-slate-600 mt-1">{description}</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {formTypes.map((formType) => (
          <Card
            key={formType}
            className="flex flex-col justify-between hover:shadow-md hover:border-slate-300 transition-all border-slate-200"
          >
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
              </div>
              <CardTitle className="mt-4 text-base font-semibold text-slate-900">
                {formTypeLabels[formType]}
              </CardTitle>
              <CardDescription className="text-xs text-slate-500 line-clamp-3 mt-1.5 leading-relaxed">
                {formTypeDescriptions[formType]}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Link href={`${routes.formBasePath}/${formType}`} className="w-full block">
                <Button className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium h-9">
                  Fill Form
                  <ArrowRight className="w-3.5 h-3.5 ml-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default AvailableFormsView;

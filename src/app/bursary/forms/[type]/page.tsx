import PortalFormDispatcher from '@/components/forms/PortalFormDispatcher';

interface BursaryFormPageProps {
  params: Promise<{ type: string }>;
}

export const metadata = {
  title: 'Fill University Form | Bursary Portal',
  description: 'Submit an official university bursary form as a Bursary officer',
};

export default async function BursaryFormPage({ params }: BursaryFormPageProps) {
  const { type } = await params;
  return <PortalFormDispatcher formType={type} />;
}

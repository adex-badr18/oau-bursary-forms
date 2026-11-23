import PortalFormDispatcher from '@/components/forms/PortalFormDispatcher';

interface AdminFormPageProps {
  params: Promise<{ type: string }>;
}

export const metadata = {
  title: 'Fill University Form | Superadmin Portal',
  description: 'Submit an official university bursary form as an administrator',
};

export default async function AdminFormPage({ params }: AdminFormPageProps) {
  const { type } = await params;
  return <PortalFormDispatcher formType={type} />;
}

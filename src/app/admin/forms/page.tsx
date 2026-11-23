import AvailableFormsView from '@/components/forms/AvailableFormsView';

export const metadata = {
  title: 'Available Forms | Superadmin Portal',
  description: 'View and submit university bursary digital forms as administrator',
};

export default function AdminAvailableFormsPage() {
  return (
    <div className="w-full 2xl:max-w-7xl 2xl:mx-auto space-y-6">
      <AvailableFormsView
        title="Available Forms"
        description="Select an official university bursary form to fill and submit on behalf of administrative offices"
      />
    </div>
  );
}

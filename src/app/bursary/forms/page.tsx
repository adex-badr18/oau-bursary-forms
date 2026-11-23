import AvailableFormsView from '@/components/forms/AvailableFormsView';

export const metadata = {
  title: 'Available Forms | Bursary Portal',
  description: 'View and submit university bursary digital forms as Bursary officer',
};

export default function BursaryAvailableFormsPage() {
  return (
    <div className="w-full 2xl:max-w-7xl 2xl:mx-auto space-y-6">
      <AvailableFormsView
        title="Available Forms"
        description="Select an official university bursary form to fill and submit for bursary operations"
      />
    </div>
  );
}

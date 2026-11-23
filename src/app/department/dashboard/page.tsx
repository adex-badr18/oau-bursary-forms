import AvailableFormsView from '@/components/forms/AvailableFormsView';

export const metadata = {
  title: 'Available Forms | Department Portal',
  description: 'Select a form to begin departmental submission',
};

export default function AvailableFormsPage() {
  return (
    <div className="w-full 2xl:max-w-7xl 2xl:mx-auto space-y-6">
      <AvailableFormsView
        title="Available Forms"
        description="Select an official university bursary form to begin submission"
      />
    </div>
  );
}

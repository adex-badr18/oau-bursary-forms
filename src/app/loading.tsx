export default function RootLoading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
      <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      <div className="text-center">
        <p className="text-sm font-semibold text-slate-800">Obafemi Awolowo University</p>
        <p className="text-xs text-slate-500">Loading Bursary Digital Forms Portal...</p>
      </div>
    </div>
  );
}

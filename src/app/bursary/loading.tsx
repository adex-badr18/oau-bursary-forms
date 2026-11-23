export default function BursaryLoading() {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center p-12 gap-3 min-h-[400px]">
      <div className="w-9 h-9 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
      <p className="text-xs font-semibold text-slate-700 tracking-wide uppercase">
        Loading Bursary Processing...
      </p>
    </div>
  );
}

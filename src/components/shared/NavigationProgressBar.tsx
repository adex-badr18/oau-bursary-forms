'use client';

import { useEffect, useState, useTransition } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export function NavigationProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isNavigating, setIsNavigating] = useState(false);
  const [, startTransition] = useTransition();

  // Reset navigation indicator whenever the path or search params change
  useEffect(() => {
    setIsNavigating(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    // Intercept internal link clicks to trigger instant visual feedback
    const handleClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a');
      if (!target) return;

      const href = target.getAttribute('href');
      if (!href) return;

      // Ignore external links, anchor fragments, new tabs, and downloads
      if (
        href.startsWith('http') ||
        href.startsWith('//') ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        target.getAttribute('target') === '_blank' ||
        target.hasAttribute('download') ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      // Check if navigating to a different page or query
      const currentUrl = window.location.pathname + window.location.search;
      if (href !== currentUrl) {
        startTransition(() => {
          setIsNavigating(true);
        });

        // Safety fallback: reset after 6 seconds in case navigation is interrupted
        const timer = setTimeout(() => {
          setIsNavigating(false);
        }, 6000);

        return () => clearTimeout(timer);
      }
    };

    document.addEventListener('click', handleClick, { capture: true });
    return () => {
      document.removeEventListener('click', handleClick, { capture: true });
    };
  }, []);

  if (!isNavigating) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] pointer-events-none">
      {/* Top progress bar with pulse animation */}
      <div className="h-1 w-full bg-indigo-100 overflow-hidden">
        <div className="h-full bg-indigo-600 animate-[progress_1.5s_ease-in-out_infinite]" />
      </div>

      {/* Floating spinner chip in top right corner */}
      <div className="absolute top-3 right-4 bg-white/95 backdrop-blur-sm border border-slate-200/80 shadow-md rounded-full px-3 py-1.5 flex items-center gap-2 text-xs font-medium text-slate-700 animate-in fade-in duration-200">
        <div className="w-3.5 h-3.5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <span>Loading...</span>
      </div>

      <style jsx global>{`
        @keyframes progress {
          0% {
            transform: translateX(-100%);
          }
          50% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
}

export default NavigationProgressBar;

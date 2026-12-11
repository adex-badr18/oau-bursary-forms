'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formTypeLabels } from '@/types';
import type { FormSubmission } from '@/types';
import { Eye, Search, Loader2, ChevronLeft, ChevronRight, FilterX } from 'lucide-react';
import { useUrlFilterParams } from '@/hooks/useUrlFilterParams';
import { getPortalRoutes } from '@/lib/utils';

const statusColors: Record<string, string> = {
  Submitted: 'bg-blue-100 text-blue-800 border-blue-200',
  'In Review': 'bg-amber-100 text-amber-800 border-amber-200',
  Approved: 'bg-green-100 text-green-800 border-green-200',
  Processed: 'bg-green-100 text-green-800 border-green-200',
  Rejected: 'bg-red-100 text-red-800 border-red-200',
};

interface MySubmissionsViewProps {
  detailBasePath?: string;
}

function MySubmissionsContent({ detailBasePath }: MySubmissionsViewProps) {
  const pathname = usePathname();
  const routes = getPortalRoutes(pathname);
  const resolvedDetailBase = detailBasePath ?? routes.mySubmissionDetailBasePath;

  const { getParam, getNumberParam, updateUrlParams } = useUrlFilterParams();

  const currentSearch = getParam('search', '');
  const currentStatus = getParam('status', 'all');
  const currentPage = getNumberParam('page', 1);

  const [searchInput, setSearchInput] = useState(currentSearch);
  const [submissionsList, setSubmissionsList] = useState<FormSubmission[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSearchInput(currentSearch);
  }, [currentSearch]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchInput !== currentSearch) {
        updateUrlParams({ search: searchInput }, { resetPage: true });
      }
    }, 350);
    return () => clearTimeout(handler);
  }, [searchInput, currentSearch, updateUrlParams]);

  useEffect(() => {
    let isMounted = true;
    const fetchSubmissions = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const q = new URLSearchParams({
          page: String(currentPage),
          limit: '10',
          mine: 'true',
        });
        if (currentSearch) q.set('search', currentSearch);
        if (currentStatus !== 'all') q.set('status', currentStatus);

        const res = await fetch(`/api/submissions?${q.toString()}`);
        const json = await res.json();
        if (isMounted && json.success && json.data) {
          setSubmissionsList(json.data.data);
          setTotal(json.data.total);
          setTotalPages(json.data.totalPages || 1);
          setIsLoading(false);
          return;
        }
        if (isMounted) {
          setError(json.error || 'Failed to load submissions.');
          setSubmissionsList([]);
          setTotal(0);
          setTotalPages(1);
        }
      } catch {
        if (isMounted) {
          setError('Unable to load submissions. Please try again.');
          setSubmissionsList([]);
          setTotal(0);
          setTotalPages(1);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchSubmissions();
    return () => {
      isMounted = false;
    };
  }, [currentPage, currentSearch, currentStatus]);

  const handleStatusChange = (val: string) => {
    updateUrlParams({ status: val }, { resetPage: true });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    updateUrlParams({ search: '', status: 'all', page: 1 }, { resetPage: true });
  };

  const handlePageChange = (newPage: number) => {
    updateUrlParams({ page: newPage }, { resetPage: false });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const hasActiveFilters = Boolean(currentSearch || currentStatus !== 'all');

  return (
    <div className="w-full 2xl:max-w-7xl 2xl:mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">My Form Submissions</h2>
          <p className="text-sm text-slate-500 mt-1">
            Track the status of your digital forms as they are processed by the University Bursary
          </p>
        </div>
        <Link href={routes.availableFormsPath}>
          <Button size="sm" variant="outline" className="text-xs">
            Submit New Form
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Submitted Forms History</CardTitle>
          <div className="flex flex-col sm:flex-row gap-4 mt-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by reference number or keyword..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-10 text-xs"
              />
            </div>
            <div className="flex items-center gap-2">
              <Select value={currentStatus} onValueChange={handleStatusChange}>
                <SelectTrigger className="w-full sm:w-48 text-xs">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="Submitted">Submitted (Wait at Counter)</SelectItem>
                  <SelectItem value="In Review">In Review (Verified)</SelectItem>
                  <SelectItem value="Approved">Approved</SelectItem>
                  <SelectItem value="Processed">Processed</SelectItem>
                  <SelectItem value="Rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleClearFilters}
                  className="text-slate-500 hover:text-slate-800 hover:bg-slate-100 shrink-0"
                  title="Clear filters"
                >
                  <FilterX className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="text-xs font-semibold">Reference</TableHead>
                  <TableHead className="text-xs font-semibold">Form Type</TableHead>
                  <TableHead className="text-xs font-semibold">Fund-Centre</TableHead>
                  <TableHead className="text-xs font-semibold">Date Submitted</TableHead>
                  <TableHead className="text-xs font-semibold">Status</TableHead>
                  <TableHead className="text-xs font-semibold text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-slate-400 text-xs">
                      <Loader2 className="w-5 h-5 mx-auto animate-spin mb-1 text-blue-600" />
                      Loading submissions...
                    </TableCell>
                  </TableRow>
                ) : error ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-red-600 text-xs">
                      {error}
                    </TableCell>
                  </TableRow>
                ) : submissionsList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-slate-500 text-xs">
                      {hasActiveFilters
                        ? 'No submissions found matching criteria.'
                        : 'You have not submitted any forms yet.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  submissionsList.map((sub) => {
                    const fundCentre =
                      sub.formattedFundCentreCode ||
                      (sub.fundCode && sub.centreCode ? `${sub.fundCode}-${sub.centreCode}` : '01-694');
                    return (
                      <TableRow key={sub.id} className="text-xs hover:bg-slate-50/70">
                        <TableCell className="font-mono font-bold text-blue-700">
                          {sub.referenceNumber}
                        </TableCell>
                        <TableCell className="font-medium text-slate-900">
                          {formTypeLabels[sub.formType] || sub.formType}
                        </TableCell>
                        <TableCell className="font-mono text-indigo-700 font-semibold">
                          {fundCentre}
                        </TableCell>
                        <TableCell className="text-slate-500 whitespace-nowrap">
                          {new Date(sub.submittedDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`text-[10px] ${statusColors[sub.status] || ''}`}>
                            {sub.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Link href={`${resolvedDetailBase}/${sub.id}`}>
                            <Button size="sm" variant="ghost" className="h-7 text-xs text-blue-700 hover:text-blue-900">
                              <Eye className="w-3.5 h-3.5 mr-1" /> View
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 text-xs text-slate-500">
            <div>
              Showing page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({total} submissions)
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage <= 1 || isLoading}
                className="h-8 px-2 text-xs"
              >
                <ChevronLeft className="w-4 h-4 mr-1" /> Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= totalPages || isLoading}
                className="h-8 px-2 text-xs"
              >
                Next <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function MySubmissionsView(props: MySubmissionsViewProps) {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-slate-500 flex flex-col items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600 mb-2" />
          Loading your submissions history...
        </div>
      }
    >
      <MySubmissionsContent {...props} />
    </Suspense>
  );
}


'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FormSubmission, FormType, SubmissionStatus, OrgUnit } from '@/types';
import { formTypeLabels } from '@/lib/data';
import { Eye, Search, ChevronLeft, ChevronRight, Loader2, FilterX } from 'lucide-react';
import { format } from 'date-fns';
import { useUrlFilterParams } from '@/hooks/useUrlFilterParams';

interface SubmissionsTableProps {
  submissions?: FormSubmission[];
  formType?: FormType;
  title: string;
}

const statusColors: Record<SubmissionStatus, string> = {
  Submitted: 'bg-blue-100 text-blue-800',
  'In Review': 'bg-amber-100 text-amber-800 border-amber-200',
  Approved: 'bg-green-100 text-green-800 border-green-200',
  Processed: 'bg-green-100 text-green-800 border-green-200',
  Rejected: 'bg-red-100 text-red-800 border-red-200',
};

function SubmissionsTableInner({ submissions: fallbackSubmissions = [], formType, title }: SubmissionsTableProps) {
  const { getParam, getNumberParam, updateUrlParams } = useUrlFilterParams();

  const currentSearch = getParam('search', '');
  const currentDepartment = getParam('department', 'all');
  const currentStatus = getParam('status', 'all');
  const currentPage = getNumberParam('page', 1);

  const [searchInput, setSearchInput] = useState(currentSearch);
  const [dataList, setDataList] = useState<FormSubmission[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [departments, setDepartments] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Sync search input if URL changes externally
  useEffect(() => {
    setSearchInput(currentSearch);
  }, [currentSearch]);

  // Debounced search to URL
  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchInput !== currentSearch) {
        updateUrlParams({ search: searchInput }, { resetPage: true });
      }
    }, 350);
    return () => clearTimeout(handler);
  }, [searchInput, currentSearch, updateUrlParams]);

  // Load departments list for dropdown
  useEffect(() => {
    fetch('/api/org-units')
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          const names = Array.from(new Set(json.data.map((u: OrgUnit) => u.name))).sort() as string[];
          setDepartments(names);
        }
      })
      .catch(() => {
        if (fallbackSubmissions.length > 0) {
          const names = Array.from(new Set(fallbackSubmissions.map((s) => s.department))).sort();
          setDepartments(names);
        }
      });
  }, [fallbackSubmissions]);

  // Server-side fetch on URL param change
  useEffect(() => {
    let isMounted = true;
    const fetchSubmissions = async () => {
      setIsLoading(true);
      try {
        const q = new URLSearchParams({
          page: String(currentPage),
          limit: '10',
        });
        if (formType) q.set('formType', formType);
        if (currentSearch) q.set('search', currentSearch);
        if (currentStatus !== 'all') q.set('status', currentStatus);

        const res = await fetch(`/api/submissions?${q.toString()}`);
        const json = await res.json();
        if (isMounted && json.success && json.data) {
          let rows: FormSubmission[] = json.data.data;
          // Apply department filter client-side if departmentId is name
          if (currentDepartment !== 'all') {
            rows = rows.filter((s) => s.department.toLowerCase() === currentDepartment.toLowerCase());
          }
          setDataList(rows);
          setTotal(json.data.total);
          setTotalPages(json.data.totalPages);
          return;
        }
      } catch {
        // Fallback to static props if server error
      }

      if (isMounted) {
        // Fallback filter
        let filtered = fallbackSubmissions.filter((sub) => {
          if (formType && sub.formType !== formType) return false;
          const matchesSearch =
            !currentSearch ||
            sub.referenceNumber.toLowerCase().includes(currentSearch.toLowerCase()) ||
            (sub.applicantName || sub.submittedByName || '').toLowerCase().includes(currentSearch.toLowerCase()) ||
            sub.department.toLowerCase().includes(currentSearch.toLowerCase());
          const matchesDepartment = currentDepartment === 'all' || sub.department === currentDepartment;
          const matchesStatus = currentStatus === 'all' || sub.status === currentStatus;
          return matchesSearch && matchesDepartment && matchesStatus;
        });
        setDataList(filtered.slice((currentPage - 1) * 10, currentPage * 10));
        setTotal(filtered.length);
        setTotalPages(Math.ceil(filtered.length / 10) || 1);
        setIsLoading(false);
      }
    };

    fetchSubmissions().finally(() => {
      if (isMounted) setIsLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [currentPage, currentSearch, currentStatus, currentDepartment, formType, fallbackSubmissions]);

  const handlePageChange = (page: number) => {
    updateUrlParams({ page }, { resetPage: false });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleDepartmentChange = (val: string) => {
    updateUrlParams({ department: val }, { resetPage: true });
  };

  const handleStatusChange = (val: string) => {
    updateUrlParams({ status: val }, { resetPage: true });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    updateUrlParams({ search: '', department: 'all', status: 'all', page: 1 }, { resetPage: true });
  };

  const hasActiveFilters = Boolean(currentSearch || currentDepartment !== 'all' || currentStatus !== 'all');

  return (
    <div className="w-full 2xl:max-w-7xl 2xl:mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">{title}</h2>
        <p className="text-gray-600 mt-1">
          Showing {total} submission{total !== 1 ? 's' : ''} logged in university queue
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Filter Submissions</CardTitle>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-2">
            <div className="relative md:col-span-1 lg:col-span-2">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search reference, applicant, or department..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={currentDepartment} onValueChange={handleDepartmentChange}>
              <SelectTrigger>
                <SelectValue placeholder="All Departments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map((dept) => (
                  <SelectItem key={dept} value={dept}>
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex items-center gap-2">
              <Select value={currentStatus} onValueChange={handleStatusChange}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="Submitted">Submitted (Awaiting Counter)</SelectItem>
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

        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Form Type</TableHead>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-slate-400">
                      <Loader2 className="w-5 h-5 mx-auto animate-spin mb-1 text-blue-600" />
                      Loading records...
                    </TableCell>
                  </TableRow>
                ) : dataList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-slate-400">
                      No matching submissions found.
                    </TableCell>
                  </TableRow>
                ) : (
                  dataList.map((submission) => {
                    const statusClass =
                      statusColors[submission.status as SubmissionStatus] || 'bg-slate-100 text-slate-800';
                    return (
                      <TableRow key={submission.id} className="hover:bg-slate-50/70">
                        <TableCell className="font-mono font-bold text-blue-700">
                          {submission.referenceNumber}
                        </TableCell>
                        <TableCell>{formTypeLabels[submission.formType] || submission.formType}</TableCell>
                        <TableCell className="font-medium text-slate-900">
                          {submission.applicantName || submission.submittedByName || 'Staff'}
                        </TableCell>
                        <TableCell className="text-sm text-slate-700">{submission.department}</TableCell>
                        <TableCell className="text-slate-500 whitespace-nowrap">
                          {format(new Date(submission.submittedDate), 'MMM dd, yyyy')}
                        </TableCell>
                        <TableCell>
                          <Badge className={statusClass} variant="secondary">
                            {submission.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Link href={`/bursary/submission/${submission.id}`}>
                            <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-700 hover:bg-blue-50">
                              <Eye className="w-3.5 h-3.5 mr-1" />
                              View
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

          {/* Pagination Footer */}
          <div className="flex items-center justify-between mt-6 text-xs text-slate-500">
            <p>
              Showing page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({total} total records)
            </p>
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

export default function SubmissionsTable(props: SubmissionsTableProps) {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-slate-500 flex flex-col items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600 mb-2" />
          Loading table...
        </div>
      }
    >
      <SubmissionsTableInner {...props} />
    </Suspense>
  );
}

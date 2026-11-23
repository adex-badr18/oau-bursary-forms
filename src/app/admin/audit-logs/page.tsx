'use client';

import { useState, useEffect, Suspense } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  History,
  Search,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  User,
  Clock,
  Layers,
  Globe,
  FileText,
  FilterX,
} from 'lucide-react';
import type { AuditLog } from '@/types';
import { useUrlFilterParams } from '@/hooks/useUrlFilterParams';

function AdminAuditLogsContent() {
  const { getParam, getNumberParam, updateUrlParams } = useUrlFilterParams();

  const currentSearch = getParam('search', '');
  const currentAction = getParam('action', 'all');
  const currentPage = getNumberParam('page', 1);

  const [searchInput, setSearchInput] = useState(currentSearch);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // Details Dialog State
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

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

  const fetchLogs = async (page = currentPage, search = currentSearch, action = currentAction) => {
    setIsLoading(true);
    try {
      const q = new URLSearchParams({
        page: String(page),
        limit: '20',
      });
      if (search) q.set('search', search);
      if (action !== 'all') q.set('action', action);

      const res = await fetch(`/api/audit-logs?${q.toString()}`);
      const json = await res.json();
      if (json.success && json.data) {
        setLogs(json.data.data);
        setTotal(json.data.total);
        setTotalPages(json.data.totalPages);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(currentPage, currentSearch, currentAction);
  }, [currentPage, currentSearch, currentAction]);

  const actions = [
    'USER_LOGIN',
    'USER_LOGOUT',
    'USER_PASSWORD_CHANGED',
    'STAFF_REGISTERED',
    'STAFF_BULK_UPLOADED',
    'STAFF_UPDATED',
    'STAFF_STATUS_UPDATED',
    'STAFF_PASSWORD_RESET',
    'ORG_UNIT_CREATED',
    'ORG_UNIT_BULK_UPLOADED',
    'ORG_UNIT_UPDATED',
    'EXPENSE_CODE_CREATED',
    'EXPENSE_CODE_BULK_UPLOADED',
    'EXPENSE_CODE_UPDATED',
    'FORM_SUBMITTED',
    'FORM_STATUS_UPDATED',
    'FORM_APPROVED',
    'FORM_REJECTED',
  ];

  const getActionBadgeColor = (action: string) => {
    if (action.includes('REJECTED') || action.includes('DEACTIVATED')) return 'bg-red-100 text-red-800 border-red-200';
    if (action.includes('APPROVED')) return 'bg-green-100 text-green-800 border-green-200';
    if (action.includes('BULK')) return 'bg-purple-100 text-purple-800 border-purple-200';
    if (action.includes('LOGIN') || action.includes('LOGOUT')) return 'bg-blue-100 text-blue-800 border-blue-200';
    if (action.includes('STATUS')) return 'bg-amber-100 text-amber-800 border-amber-200';
    return 'bg-slate-100 text-slate-800 border-slate-200';
  };

  return (
    <div className="w-full 2xl:max-w-7xl 2xl:mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Site-Wide Security & Audit Trail</h1>
        <p className="text-sm text-slate-500">
          Immutable event log of all administrative creations, logins, form submissions, and Bursary review decisions ({total.toLocaleString()} total logged events)
        </p>
      </div>

      {/* Filter and Search Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <Input
                placeholder="Search audit trail by actor, email, keyword or details..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="w-full sm:w-64 flex items-center gap-2">
              <Select value={currentAction} onValueChange={(val) => updateUrlParams({ action: val }, { resetPage: true })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All Actions" />
                </SelectTrigger>
                <SelectContent className="max-h-60 overflow-y-auto">
                  <SelectItem value="all">All Actions</SelectItem>
                  {actions.map((act) => (
                    <SelectItem key={act} value={act}>{act}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {(currentSearch || currentAction !== 'all') && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setSearchInput('');
                    updateUrlParams({ search: '', action: 'all', page: 1 }, { resetPage: true });
                  }}
                  className="text-slate-500 hover:text-slate-800 hover:bg-slate-100 shrink-0"
                  title="Clear filters"
                >
                  <FilterX className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold">Timestamp</th>
                  <th className="px-4 py-3 font-semibold">Action Event</th>
                  <th className="px-4 py-3 font-semibold">Actor / Initiator</th>
                  <th className="px-4 py-3 font-semibold">Target Entity</th>
                  <th className="px-4 py-3 font-semibold">Event Details</th>
                  <th className="px-4 py-3 font-semibold">Client IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      <Loader2 className="w-5 h-5 mx-auto animate-spin mb-1 text-indigo-600" />
                      Loading audit records...
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      No audit events recorded for current filters.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr
                      key={log.id}
                      onClick={() => {
                        setSelectedLog(log);
                        setIsDetailsOpen(true);
                      }}
                      className="hover:bg-slate-100/70 cursor-pointer transition-colors group"
                      title="Click to view full event inspection"
                    >
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={`font-mono text-[10px] ${getActionBadgeColor(log.action)}`}>
                          {log.action}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                          {log.actorName}
                        </div>
                        <div className="text-slate-500 font-mono text-[10px]">{log.actorEmail} ({log.actorRole})</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-600 capitalize">
                        {log.entityType}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800 max-w-md truncate">
                        {log.details}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                        {log.ipAddress}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 text-xs text-slate-500">
            <div>
              Showing page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({total} audit events)
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateUrlParams({ page: currentPage - 1 }, { resetPage: false })}
                disabled={currentPage <= 1 || isLoading}
                className="h-8 px-2 text-xs"
              >
                <ChevronLeft className="w-4 h-4 mr-1" /> Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateUrlParams({ page: currentPage + 1 }, { resetPage: false })}
                disabled={currentPage >= totalPages || isLoading}
                className="h-8 px-2 text-xs"
              >
                Next <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Log Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              <DialogTitle className="text-lg font-bold text-slate-900">
                Audit Trail Event Inspection
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs">
              Cryptographically timestamped administrative and system activity record.
            </DialogDescription>
          </DialogHeader>

          {selectedLog && (
            <div className="space-y-4 py-2 text-xs">
              {/* Event Badge & Timestamp Card */}
              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block mb-1">
                      Action Executed
                    </span>
                    <Badge variant="outline" className={`font-mono text-xs px-2.5 py-0.5 ${getActionBadgeColor(selectedLog.action)}`}>
                      {selectedLog.action}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block mb-1">
                      Event ID
                    </span>
                    <span className="font-mono text-[11px] text-slate-600">{selectedLog.id}</span>
                  </div>
                </div>
              </div>

              {/* Event Attributes */}
              <div className="divide-y divide-slate-100">
                <div className="flex justify-between py-2">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" /> Exact Timestamp
                  </span>
                  <span className="font-mono font-medium text-slate-800">
                    {new Date(selectedLog.timestamp).toISOString()}
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-400" /> Initiator / Actor
                  </span>
                  <div className="text-right">
                    <span className="font-semibold text-slate-900 block">{selectedLog.actorName}</span>
                    <span className="font-mono text-[11px] text-slate-500">{selectedLog.actorEmail} ({selectedLog.actorRole})</span>
                  </div>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-slate-400" /> Target Entity
                  </span>
                  <div className="text-right">
                    <Badge variant="secondary" className="capitalize text-[10px] mr-1.5">
                      {selectedLog.entityType}
                    </Badge>
                    <span className="font-mono text-[11px] text-slate-600">{selectedLog.entityId}</span>
                  </div>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-slate-400" /> Client Origin IP
                  </span>
                  <span className="font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                    {selectedLog.ipAddress}
                  </span>
                </div>
              </div>

              {/* Event Narrative Details Box */}
              <div className="space-y-1.5">
                <span className="text-slate-600 font-semibold flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-500" /> Narrative Details
                </span>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 font-mono text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {selectedLog.details}
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsDetailsOpen(false)}>
              Close Inspection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function AdminAuditLogsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-slate-500 flex flex-col items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-600 mb-2" />
          Loading security audit logs...
        </div>
      }
    >
      <AdminAuditLogsContent />
    </Suspense>
  );
}

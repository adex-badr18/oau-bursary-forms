'use client';

import { useState, useEffect, useMemo, useRef, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import * as XLSX from 'xlsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Users,
  Upload,
  UserPlus,
  Download,
  Search,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  FilterX,
} from 'lucide-react';
import type { StaffProfile, OrgUnit, StaffTitle, SalaryType, UserRole, BursaryUnit, PaginatedResponse } from '@/types';
import { useUrlFilterParams } from '@/hooks/useUrlFilterParams';

function AdminStaffContent() {
  const router = useRouter();
  const { getParam, getNumberParam, updateUrlParams } = useUrlFilterParams();

  const currentSearch = getParam('search', '');
  const currentStatus = getParam('status', 'all');
  const currentPage = getNumberParam('page', 1);

  const [searchInput, setSearchInput] = useState(currentSearch);
  const [staffList, setStaffList] = useState<Omit<StaffProfile, 'passwordHash'>[]>([]);
  const [totalStaff, setTotalStaff] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [orgUnits, setOrgUnits] = useState<OrgUnit[]>([]);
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

  // Single Register Modal State
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const [formStaff, setFormStaff] = useState({
    title: 'MR.',
    staffName: '',
    staffCode: '',
    email: '',
    phoneNumber: '',
    designation: '',
    sex: 'Male',
    grade: '08',
    step: '01',
    faculty: '',
    dept: '',
    bankName: '',
    accountNo: '',
    orgUnitId: '',
    role: 'staff' as UserRole,
    bursaryUnit: undefined as BursaryUnit | undefined,
  });

  // Bulk Ingestion State
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [validationReport, setValidationReport] = useState<{
    total: number;
    valid: number;
    invalid: number;
    results: any[];
  } | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestProgress, setIngestProgress] = useState(0);
  const [ingestStatusText, setIngestStatusText] = useState('');
  const [ingestSummary, setIngestSummary] = useState<{ inserted: number; skipped: number; errors: any[] } | null>(null);
  const cancelIngestRef = useRef(false);

  // Load Org Units for dropdowns
  useEffect(() => {
    fetch('/api/org-units')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && Array.isArray(d.data)) {
          setOrgUnits(d.data);
          if (d.data.length > 0 && !formStaff.orgUnitId) {
            setFormStaff((prev) => ({ ...prev, orgUnitId: d.data[0].id }));
          }
        }
      });
  }, []);

  // Fetch Staff Paginated
  const fetchStaff = async (page = currentPage, search = currentSearch, status = currentStatus) => {
    setIsLoading(true);
    try {
      const q = new URLSearchParams({
        page: String(page),
        limit: '10',
      });
      if (search) q.set('search', search);
      if (status && status !== 'all') q.set('status', status);

      const res = await fetch(`/api/staff?${q.toString()}`);
      const json = await res.json();
      if (json.success && json.data) {
        setStaffList(json.data.data);
        setTotalStaff(json.data.total);
        setTotalPages(json.data.totalPages);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff(currentPage, currentSearch, currentStatus);
  }, [currentPage, currentSearch, currentStatus]);

  // Handle Single Register Submit
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError('');
    setRegisterLoading(true);

    try {
      const res = await fetch('/api/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formStaff),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setIsRegisterOpen(false);
        setFormStaff({
          title: 'MR.',
          staffName: '',
          staffCode: '',
          email: '',
          phoneNumber: '',
          designation: '',
          sex: 'Male',
          grade: '08',
          step: '01',
          faculty: '',
          dept: '',
          bankName: '',
          accountNo: '',
          orgUnitId: orgUnits[0]?.id || '',
          role: 'staff',
          bursaryUnit: undefined,
        });
        fetchStaff(1);
      } else {
        setRegisterError(json.error || 'Failed to create staff record');
      }
    } catch {
      setRegisterError('Network error while creating staff record');
    } finally {
      setRegisterLoading(false);
    }
  };

  // Bulk Upload File Parse
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBulkFile(file);
    setValidationReport(null);
    setIngestSummary(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as any[];

        // Normalize headers (supports bursary_form_staff_list.csv columns)
        const normalized = data.map((row) => ({
          title: String(row['Title'] || row['title'] || 'MR.').trim(),
          staffName: String(row['Staff Name'] || row['staffName'] || row['Full Name'] || '').trim(),
          staffCode: String(row['StaffCode'] || row['staffCode'] || row['StaffID'] || '').trim(),
          email: String(row['Email'] || row['email'] || '').trim().toLowerCase(),
          phoneNumber: String(row['Phone Number'] || row['phoneNumber'] || row['Phone'] || '').trim(),
          designation: String(row['Designation'] || row['designation'] || '').trim(),
          sex: String(row['Sex'] || row['sex'] || '').trim(),
          grade: String(row['Grade'] || row['grade'] || '08').trim(),
          step: String(row['Step'] || row['step'] || '01').trim(),
          faculty: String(row['Faculty'] || row['faculty'] || '').trim(),
          dept: String(row['Dept'] || row['dept'] || '').trim(),
          bankName: String(row['Bank Name'] || row['bankName'] || '').trim(),
          accountNo: String(row['Account No'] || row['accountNo'] || '').trim(),
          orgUnitId: row['OrgUnitId'] || row['orgUnitId'] || orgUnits[0]?.id || '',
        }));

        setParsedRows(normalized);
      } catch (err) {
        alert('Failed to parse Excel file. Please ensure it is a valid .xlsx or .csv.');
      }
    };
    reader.readAsBinaryString(file);
  };

  // Dry-run validate against DB
  const handleValidateBulk = async () => {
    if (parsedRows.length === 0) return;
    setIsValidating(true);
    try {
      const res = await fetch('/api/staff/bulk-upload/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ records: parsedRows }),
      });
      const json = await res.json();
      if (json.success) {
        setValidationReport(json.data);
      } else {
        alert(json.error || 'Validation failed');
      }
    } catch {
      alert('Error connecting to validation service');
    } finally {
      setIsValidating(false);
    }
  };

  // Chunked batch ingestion (250 rows per batch)
  const handleStartIngestion = async () => {
    if (!validationReport) return;
    const validRecords = validationReport.results.filter((r) => r.valid).map((r) => r.data);
    if (validRecords.length === 0) {
      alert('No valid records to ingest');
      return;
    }

    setIsIngesting(true);
    cancelIngestRef.current = false;
    const CHUNK_SIZE = 250;
    const totalBatches = Math.ceil(validRecords.length / CHUNK_SIZE);
    let totalInserted = 0;
    let totalSkipped = 0;
    const allErrors: any[] = [];

    for (let i = 0; i < totalBatches; i++) {
      if (cancelIngestRef.current) {
        setIngestStatusText('Ingestion cancelled by user.');
        break;
      }

      const chunk = validRecords.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
      const batchNumber = i + 1;
      const progressPercent = Math.round((batchNumber / totalBatches) * 100);
      setIngestProgress(progressPercent);
      setIngestStatusText(`Importing batch ${batchNumber} of ${totalBatches} (${chunk.length} records)...`);

      try {
        const res = await fetch('/api/staff/bulk-upload/batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            records: chunk,
            batchNumber,
            totalBatches,
          }),
        });
        const json = await res.json();
        if (json.success && json.data) {
          totalInserted += json.data.inserted;
          totalSkipped += json.data.skipped;
          if (json.data.errors) allErrors.push(...json.data.errors);
        }
      } catch (err) {
        console.error(`Batch ${batchNumber} failed`, err);
      }
    }

    setIsIngesting(false);
    setIngestStatusText('Completed');
    setIngestSummary({
      inserted: totalInserted,
      skipped: totalSkipped,
      errors: allErrors,
    });
    fetchStaff(1);
  };

  // Download Sample Template
  const handleDownloadTemplate = () => {
    const sample = [
      {
        Title: 'DR.',
        'Staff Name': 'ADEWALE OLUWASEUN ADEYEMI',
        StaffCode: 'TI18901',
        Email: 'oluwaseun.adeyemi@oauife.edu.ng',
        'Phone Number': '08031234567',
        Designation: 'SENIOR LECTURER',
        Sex: 'Male',
        Grade: '05',
        Step: '03',
        Faculty: 'TECHNOLOGY',
        Dept: 'COMPUTER SCIENCE',
        'Bank Name': 'First Bank of Nigeria Plc',
        'Account No': '2001234567',
        OrgUnitId: orgUnits[0]?.id || 'org-csc-dept',
      },
      {
        Title: 'MR.',
        'Staff Name': 'BABATUNDE OJO',
        StaffCode: 'TI18902',
        Email: 'babatunde.ojo@oauife.edu.ng',
        'Phone Number': '08039876543',
        Sex: 'Male',
        Designation: 'SENIOR EXECUTIVE OFFICER',
        Grade: '09',
        Step: '04',
        Faculty: 'BURSARY',
        Dept: 'EXPENDITURE',
        'Bank Name': 'Guaranty Trust Bank Plc',
        'Account No': '0037321049',
        OrgUnitId: orgUnits[1]?.id || 'org-phy-dept',
      },
    ];

    const ws = XLSX.utils.json_to_sheet(sample);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Staff_Template');
    XLSX.writeFile(wb, 'OAU_Staff_Directory_Template.xlsx');
  };

  // Download Discrepancy Error Excel
  const handleDownloadErrors = () => {
    if (!validationReport) return;
    const invalidRows = validationReport.results.filter((r) => !r.valid);
    const exportData = invalidRows.map((r) => ({
      Row: r.row,
      Errors: Array.isArray(r.errors) ? r.errors.join('; ') : JSON.stringify(r.errors),
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Discrepancies');
    XLSX.writeFile(wb, 'OAU_Staff_Import_Errors.xlsx');
  };

  const getUnitName = (id: string) => {
    return orgUnits.find((u) => u.id === id)?.name || id;
  };

  return (
    <div className="w-full 2xl:max-w-7xl 2xl:mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">University Staff Directory</h1>
          <p className="text-sm text-slate-500">
            Total Workforce: <strong>{totalStaff.toLocaleString()}</strong> registered staff across all university units
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Download Sample */}
          <Button variant="outline" size="sm" onClick={handleDownloadTemplate} className="text-xs">
            <Download className="w-4 h-4 mr-1.5" /> Template
          </Button>

          {/* Bulk Ingest Modal */}
          <Dialog open={isBulkOpen} onOpenChange={setIsBulkOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="border-indigo-300 text-indigo-700 hover:bg-indigo-50 text-xs">
                <Upload className="w-4 h-4 mr-1.5" /> Excel Bulk Import
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
                  High-Capacity Staff Bulk Ingestion (~4,000 Capacity)
                </DialogTitle>
                <DialogDescription>
                  Upload an Excel (.xlsx / .csv) roster. The client pre-validates rows and streams sequential chunks of 250 records to prevent UI locking and timeouts.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-3">
                {/* File picker */}
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center hover:border-indigo-400 transition-colors">
                  <Upload className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                  <p className="text-sm font-medium text-slate-700 mb-1">
                    {bulkFile ? bulkFile.name : 'Click to select or drag and drop staff workbook'}
                  </p>
                  <p className="text-xs text-slate-400 mb-3">Accepts .xlsx or .csv containing university workforce rows</p>
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileChange}
                    className="block mx-auto text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                  />
                </div>

                {/* Validation Summary Card */}
                {parsedRows.length > 0 && !validationReport && (
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded border text-xs">
                    <span>
                      Detected <strong>{parsedRows.length.toLocaleString()}</strong> rows in workbook.
                    </span>
                    <Button size="sm" onClick={handleValidateBulk} disabled={isValidating} className="bg-indigo-600 hover:bg-indigo-700 text-xs">
                      {isValidating ? <><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Checking...</> : 'Run Dry-Run Pre-Validation'}
                    </Button>
                  </div>
                )}

                {validationReport && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="p-3 bg-slate-50 rounded border">
                        <div className="text-xs text-slate-500">Total Rows</div>
                        <div className="text-lg font-bold text-slate-900">{validationReport.total.toLocaleString()}</div>
                      </div>
                      <div className="p-3 bg-emerald-50 rounded border border-emerald-100">
                        <div className="text-xs text-emerald-700">Ready to Ingest</div>
                        <div className="text-lg font-bold text-emerald-800">{validationReport.valid.toLocaleString()}</div>
                      </div>
                      <div className="p-3 bg-red-50 rounded border border-red-100">
                        <div className="text-xs text-red-700">Errors / Duplicates</div>
                        <div className="text-lg font-bold text-red-800">{validationReport.invalid.toLocaleString()}</div>
                      </div>
                    </div>

                    {validationReport.invalid > 0 && (
                      <div className="flex items-center justify-between p-3 bg-amber-50 border border-amber-200 rounded text-xs text-amber-800">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>{validationReport.invalid} row(s) failed institutional email or database collision checks.</span>
                        </div>
                        <Button variant="outline" size="sm" onClick={handleDownloadErrors} className="text-xs border-amber-300">
                          <Download className="w-3.5 h-3.5 mr-1" /> Export Errors (.xlsx)
                        </Button>
                      </div>
                    )}

                    {/* Ingestion Progress */}
                    {isIngesting && (
                      <div className="space-y-2 p-4 bg-indigo-50 border border-indigo-100 rounded-lg">
                        <div className="flex justify-between text-xs font-medium text-indigo-950">
                          <span>{ingestStatusText}</span>
                          <span>{ingestProgress}%</span>
                        </div>
                        <Progress value={ingestProgress} className="h-2" />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            cancelIngestRef.current = true;
                          }}
                          className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          Cancel Ingestion
                        </Button>
                      </div>
                    )}

                    {/* Final Result */}
                    {ingestSummary && (
                      <Alert className="bg-emerald-50 border-emerald-200">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <AlertTitle className="text-emerald-900 font-semibold">Bulk Ingestion Finished</AlertTitle>
                        <AlertDescription className="text-emerald-800 text-xs">
                          Successfully onboarded <strong>{ingestSummary.inserted.toLocaleString()}</strong> staff members into the central directory. ({ingestSummary.skipped} skipped).
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsBulkOpen(false)} disabled={isIngesting}>
                  Close
                </Button>
                {validationReport && validationReport.valid > 0 && !ingestSummary && (
                  <Button onClick={handleStartIngestion} disabled={isIngesting} className="bg-indigo-600 hover:bg-indigo-700">
                    {isIngesting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Ingesting Batches...</> : `Commit Import (${validationReport.valid} Records)`}
                  </Button>
                )}
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Single Register Modal */}
          <Dialog open={isRegisterOpen} onOpenChange={setIsRegisterOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-xs">
                <UserPlus className="w-4 h-4 mr-1.5" /> Register Staff
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[95vw] sm:w-[85vw] md:w-[70vw] lg:w-[40vw] sm:max-w-none max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Register University Staff Member</DialogTitle>
                <DialogDescription>
                  Add a verified staff record. Their institutional credentials will instantly auto-fill on all digital forms.
                </DialogDescription>
              </DialogHeader>

              {registerError && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{registerError}</AlertDescription>
                </Alert>
              )}

              <form onSubmit={handleRegisterSubmit} className="space-y-4 py-2">
                <div className="grid grid-cols-4 gap-3">
                  <div>
                    <Label htmlFor="title" className="text-xs">Title</Label>
                    <Select value={formStaff.title} onValueChange={(v) => setFormStaff({ ...formStaff, title: v })}>
                      <SelectTrigger id="title">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {['PROF.', 'DR.', 'MR.', 'MRS.', 'MISS.', 'MS.', 'ENGR.', 'PHARM.'].map((t) => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-3">
                    <Label htmlFor="staffName" className="text-xs">Staff Name (Full Name) *</Label>
                    <Input id="staffName" placeholder="e.g. ADEYEMI BABATUNDE" value={formStaff.staffName} onChange={(e) => setFormStaff({ ...formStaff, staffName: e.target.value })} required />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="staffCode" className="text-xs">Staff Code *</Label>
                    <Input id="staffCode" placeholder="e.g. TI168438" value={formStaff.staffCode} onChange={(e) => setFormStaff({ ...formStaff, staffCode: e.target.value })} required />
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-xs">Institutional Email (@oauife.edu.ng) *</Label>
                    <Input id="email" type="email" placeholder="username@oauife.edu.ng" value={formStaff.email} onChange={(e) => setFormStaff({ ...formStaff, email: e.target.value })} required />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label htmlFor="phoneNumber" className="text-xs">Phone Number *</Label>
                    <Input id="phoneNumber" placeholder="0803..." value={formStaff.phoneNumber} onChange={(e) => setFormStaff({ ...formStaff, phoneNumber: e.target.value })} required />
                  </div>
                  <div>
                    <Label htmlFor="sex" className="text-xs">Sex</Label>
                    <Select value={formStaff.sex} onValueChange={(v) => setFormStaff({ ...formStaff, sex: v })}>
                      <SelectTrigger id="sex"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="designation" className="text-xs">Designation / Post *</Label>
                    <Input id="designation" placeholder="e.g. LECTURER I" value={formStaff.designation} onChange={(e) => setFormStaff({ ...formStaff, designation: e.target.value })} required />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-3">
                  <div>
                    <Label htmlFor="grade" className="text-xs">Grade *</Label>
                    <Input id="grade" value={formStaff.grade} onChange={(e) => setFormStaff({ ...formStaff, grade: e.target.value })} required />
                  </div>
                  <div>
                    <Label htmlFor="step" className="text-xs">Step *</Label>
                    <Input id="step" value={formStaff.step} onChange={(e) => setFormStaff({ ...formStaff, step: e.target.value })} required />
                  </div>
                  <div>
                    <Label htmlFor="bankName" className="text-xs">Bank Name</Label>
                    <Input id="bankName" placeholder="e.g. First Bank Plc" value={formStaff.bankName} onChange={(e) => setFormStaff({ ...formStaff, bankName: e.target.value })} />
                  </div>
                  <div>
                    <Label htmlFor="accountNo" className="text-xs">Account No</Label>
                    <Input id="accountNo" maxLength={10} placeholder="10 digits" value={formStaff.accountNo} onChange={(e) => setFormStaff({ ...formStaff, accountNo: e.target.value })} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="orgUnit" className="text-xs">Affiliated Organizational Unit *</Label>
                    <Select value={formStaff.orgUnitId} onValueChange={(v) => setFormStaff({ ...formStaff, orgUnitId: v })}>
                      <SelectTrigger id="orgUnit"><SelectValue placeholder="Select unit" /></SelectTrigger>
                      <SelectContent>
                        {orgUnits.map((u) => (
                          <SelectItem key={u.id} value={u.id}>
                            {u.name} ({u.centreCode})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="role" className="text-xs">Portal Access Role</Label>
                    <Select value={formStaff.role} onValueChange={(v) => setFormStaff({ ...formStaff, role: v as UserRole })}>
                      <SelectTrigger id="role"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="staff">Staff (Standard)</SelectItem>
                        <SelectItem value="bursary">Bursary Officer</SelectItem>
                        <SelectItem value="superadmin">Superadmin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {formStaff.role === 'bursary' && (
                  <div>
                    <Label htmlFor="bursaryUnit" className="text-xs">Bursary Processing Unit</Label>
                    <Select value={formStaff.bursaryUnit} onValueChange={(v) => setFormStaff({ ...formStaff, bursaryUnit: v as BursaryUnit })}>
                      <SelectTrigger id="bursaryUnit"><SelectValue placeholder="Select processing desk" /></SelectTrigger>
                      <SelectContent>
                        {['Audit', 'Expenditure', 'Treasury', 'Advances', 'Final Accounts'].map((b) => (
                          <SelectItem key={b} value={b}>{b}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <DialogFooter className="pt-3">
                  <Button variant="outline" type="button" onClick={() => setIsRegisterOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={registerLoading} className="bg-indigo-600 hover:bg-indigo-700">
                    {registerLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Registering...</> : 'Save Staff Record'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <Input
                placeholder="Search staff by name, email, ID, or salary type (CONTISS, CONUASS)..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="w-full sm:w-48 flex items-center gap-2">
              <Select value={currentStatus} onValueChange={(val) => updateUrlParams({ status: val }, { resetPage: true })}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Filter status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              {(currentSearch || currentStatus !== 'all') && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setSearchInput('');
                    updateUrlParams({ search: '', status: 'all', page: 1 }, { resetPage: true });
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

      {/* Staff Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold">Staff Particulars</th>
                  <th className="px-4 py-3 font-semibold">Staff ID</th>
                  <th className="px-4 py-3 font-semibold">Designation</th>
                  <th className="px-4 py-3 font-semibold">Department / Unit</th>
                  <th className="px-4 py-3 font-semibold">Salary Grade</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-slate-400">
                      <Loader2 className="w-5 h-5 mx-auto animate-spin mb-1 text-indigo-600" />
                      Loading staff records...
                    </td>
                  </tr>
                ) : staffList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-slate-400">
                      No staff records found.
                    </td>
                  </tr>
                ) : (
                  staffList.map((staff) => {
                    const isActive = staff.status?.toUpperCase() === 'ACTIVE';
                    return (
                      <tr
                        key={staff.id}
                        onClick={() => router.push(`/admin/staff/${staff.id}`)}
                        className="hover:bg-indigo-50/60 cursor-pointer transition-colors group"
                        title="Click to view staff details"
                      >
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                            {staff.fullName}
                          </div>
                          <div className="text-slate-500 font-mono text-[11px]">{staff.email}</div>
                        </td>
                        <td className="px-4 py-3 font-mono font-medium text-slate-800">{staff.staffId}</td>
                        <td className="px-4 py-3 text-slate-700">{staff.designation}</td>
                        <td className="px-4 py-3 text-slate-600">{getUnitName(staff.orgUnitId)}</td>
                        <td className="px-4 py-3 text-slate-600">
                          GL {staff.grade} (Step {staff.step})
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="capitalize text-[10px]">
                            {staff.role}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            className={`text-[10px] font-semibold uppercase ${
                              isActive
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                : 'bg-red-100 text-red-800 border-red-200'
                            }`}
                          >
                            {staff.status?.toUpperCase() || 'ACTIVE'}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 text-xs text-slate-500">
            <div>
              Showing page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({totalStaff} records)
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
    </div>
  );
}

export default function AdminStaffPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-slate-500 flex flex-col items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-600 mb-2" />
          Loading staff directory...
        </div>
      }
    >
      <AdminStaffContent />
    </Suspense>
  );
}

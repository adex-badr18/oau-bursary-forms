'use client';

import { useState, useEffect, Suspense } from 'react';
import * as XLSX from 'xlsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Truck,
  Plus,
  Upload,
  Download,
  Search,
  Loader2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Power,
  Eye,
  Pencil,
  AlertCircle,
  FilterX,
  Building2,
  CreditCard,
  Phone,
} from 'lucide-react';
import type { Supplier, EntityStatus } from '@/types';
import { useUrlFilterParams } from '@/hooks/useUrlFilterParams';

interface SupplierFormState {
  name: string;
  code: string;
  address: string;
  category: string;
  effectiveDate: string;
  expiringDate: string;
  email: string;
  phoneNumber: string;
  taxId: string;
  bankName: string;
  bankAddress: string;
  bankAccountNumber: string;
  bankSortCode: string;
  status: 'ACTIVE' | 'INACTIVE';
}

const EMPTY_SUPPLIER_FORM: SupplierFormState = {
  name: '',
  code: '',
  address: '',
  category: 'E',
  effectiveDate: '',
  expiringDate: '',
  email: '',
  phoneNumber: '',
  taxId: '',
  bankName: '',
  bankAddress: '',
  bankAccountNumber: '',
  bankSortCode: '',
  status: 'ACTIVE',
};

function SupplierFormFields({
  form,
  onChange,
  isEdit = false,
}: {
  form: SupplierFormState;
  onChange: (next: SupplierFormState) => void;
  isEdit?: boolean;
}) {
  const set = (key: keyof SupplierFormState, val: string) => onChange({ ...form, [key]: val });
  return (
    <div className="space-y-4 text-xs">
      <div className="space-y-3">
        <h4 className="font-bold uppercase tracking-wider text-slate-700 border-b pb-1">
          1. Supplier / Contractor Particulars
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 space-y-1">
            <Label className="text-xs">Supplier Name *</Label>
            <Input
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="e.g. ANCHOR PRINT LIMITED"
              required
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Supplier Code *</Label>
            <Input
              value={form.code}
              onChange={(e) => set('code', e.target.value.toUpperCase())}
              placeholder="e.g. 2A004"
              className="font-mono"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 space-y-1">
            <Label className="text-xs">Supplier Address *</Label>
            <Input
              value={form.address}
              onChange={(e) => set('address', e.target.value)}
              placeholder="Full business address"
              required
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Category</Label>
            <Select value={form.category} onValueChange={(v) => set('category', v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {['A', 'B', 'C', 'D', 'E'].map((c) => (
                  <SelectItem key={c} value={c}>Category {c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <Label className="text-xs">Effective Date</Label>
            <Input
              value={form.effectiveDate}
              onChange={(e) => set('effectiveDate', e.target.value)}
              placeholder="e.g. 4/23/2025"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Expiring Date</Label>
            <Input
              value={form.expiringDate}
              onChange={(e) => set('expiringDate', e.target.value)}
              placeholder="e.g. 4/22/2027"
            />
          </div>
          {isEdit && (
            <div className="space-y-1">
              <Label className="text-xs">Status</Label>
              <Select value={form.status} onValueChange={(v) => set('status', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                  <SelectItem value="INACTIVE">INACTIVE</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="font-bold uppercase tracking-wider text-slate-700 border-b pb-1">
          2. Contact & Tax Information
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <Label className="text-xs">Email Address</Label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              placeholder="contact@supplier.com"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Mobile Phone Number</Label>
            <Input
              value={form.phoneNumber}
              onChange={(e) => set('phoneNumber', e.target.value)}
              placeholder="0803..."
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Tax Identification Number (TIN)</Label>
            <Input
              value={form.taxId}
              onChange={(e) => set('taxId', e.target.value)}
              placeholder="12345678-0001"
              className="font-mono"
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="font-bold uppercase tracking-wider text-slate-700 border-b pb-1">
          3. Bank Details
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs">Bank Name</Label>
            <Input
              value={form.bankName}
              onChange={(e) => set('bankName', e.target.value)}
              placeholder="e.g. First Bank of Nigeria Plc"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Bank Address</Label>
            <Input
              value={form.bankAddress}
              onChange={(e) => set('bankAddress', e.target.value)}
              placeholder="Branch address"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Bank Account Number</Label>
            <Input
              value={form.bankAccountNumber}
              maxLength={10}
              onChange={(e) => set('bankAccountNumber', e.target.value.replace(/\D/g, ''))}
              placeholder="10-digit NUBAN"
              className="font-mono"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Bank Sort Code</Label>
            <Input
              value={form.bankSortCode}
              onChange={(e) => set('bankSortCode', e.target.value)}
              placeholder="e.g. 011151003"
              className="font-mono"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminSuppliersContent() {
  const { getParam, getNumberParam, updateUrlParams } = useUrlFilterParams();

  const currentSearch = getParam('search', '');
  const currentCategory = getParam('category', 'all');
  const currentStatus = getParam('status', 'all');
  const currentPage = getNumberParam('page', 1);

  const [searchInput, setSearchInput] = useState(currentSearch);
  const [suppliersList, setSuppliersList] = useState<Supplier[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // Add Modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');
  const [newSupplier, setNewSupplier] = useState<SupplierFormState>(EMPTY_SUPPLIER_FORM);

  // View Modal
  const [viewingSupplier, setViewingSupplier] = useState<Supplier | null>(null);

  // Edit Modal
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [editForm, setEditForm] = useState<SupplierFormState>(EMPTY_SUPPLIER_FORM);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  // Bulk Upload Modal
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSummary, setUploadSummary] = useState<{ inserted: number; skipped: number } | null>(null);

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

  const fetchSuppliers = async (page = currentPage) => {
    setIsLoading(true);
    try {
      const q = new URLSearchParams({
        page: String(page),
        limit: '15',
      });
      if (currentSearch) q.set('search', currentSearch);
      if (currentCategory !== 'all') q.set('category', currentCategory);
      if (currentStatus !== 'all') q.set('status', currentStatus);

      const res = await fetch(`/api/suppliers?${q.toString()}`);
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        setSuppliersList(json.data.data);
        setTotal(json.data.total);
        setTotalPages(json.data.totalPages || 1);
      }
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers(currentPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, currentSearch, currentCategory, currentStatus]);

  const handleClearFilters = () => {
    setSearchInput('');
    updateUrlParams({ search: '', category: 'all', status: 'all', page: 1 }, { resetPage: true });
  };

  const handlePageChange = (newPage: number) => {
    updateUrlParams({ page: newPage }, { resetPage: false });
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError('');
    setAddLoading(true);
    try {
      const res = await fetch('/api/suppliers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSupplier),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setIsAddOpen(false);
        setNewSupplier(EMPTY_SUPPLIER_FORM);
        fetchSuppliers(1);
      } else {
        setAddError(json.error || 'Failed to add supplier');
      }
    } catch {
      setAddError('Network error while adding supplier');
    } finally {
      setAddLoading(false);
    }
  };

  const openEditModal = (sup: Supplier) => {
    setEditingSupplier(sup);
    setEditError('');
    setEditForm({
      name: sup.name,
      code: sup.code,
      address: sup.address,
      category: sup.category || 'E',
      effectiveDate: sup.effectiveDate || '',
      expiringDate: sup.expiringDate || '',
      email: sup.email || '',
      phoneNumber: sup.phoneNumber || '',
      taxId: sup.taxId || '',
      bankName: sup.bankName || '',
      bankAddress: sup.bankAddress || '',
      bankAccountNumber: sup.bankAccountNumber || '',
      bankSortCode: sup.bankSortCode || '',
      status: (sup.status?.toUpperCase() === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE'),
    });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSupplier) return;
    setEditError('');
    setEditLoading(true);
    try {
      const res = await fetch(`/api/suppliers/${editingSupplier.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setEditingSupplier(null);
        fetchSuppliers(currentPage);
      } else {
        setEditError(json.error || 'Failed to update supplier');
      }
    } catch {
      setEditError('Network error while updating supplier');
    } finally {
      setEditLoading(false);
    }
  };

  const handleToggleStatus = async (sup: Supplier) => {
    const isCurrentlyActive = sup.status?.toUpperCase() === 'ACTIVE';
    const nextStatus: EntityStatus = isCurrentlyActive ? 'INACTIVE' : 'ACTIVE';
    try {
      const res = await fetch(`/api/suppliers/${sup.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        fetchSuppliers(currentPage);
      }
    } catch {
      // ignore
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBulkFile(file);
    setUploadSummary(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(ws) as any[];

        const normalized = data
          .map((row) => {
            const get = (...keys: string[]) => {
              for (const k of keys) {
                if (row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== '') {
                  return String(row[k]).trim();
                }
              }
              return '';
            };
            return {
              name: get('NAME', 'NAME ', 'Name', 'name', 'Supplier Name'),
              code: get("SUPPLIERS' CODE", "SUPPLIERS'  CODE", 'Supplier Code', 'Code', 'code').toUpperCase(),
              address: get("SUPPLIERS' ADDRESS", 'Supplier Address', 'Address', 'address'),
              category: get('CATEGORY', 'Category', 'category') || 'E',
              effectiveDate: get('EFFECTIVE DATE', 'Effective Date', 'effectiveDate'),
              expiringDate: get('EXPIRING DATE', 'Expiring Date', 'expiringDate'),
              email: get('Email Address', 'Email', 'email'),
              phoneNumber: get('Mobile Phone Number', 'Phone Number', 'Phone', 'phoneNumber'),
              taxId: get('Tax Identification Number', 'TIN', 'taxId'),
              bankName: get('Bank Name', 'bankName'),
              bankAddress: get('Bank Address', 'bankAddress'),
              bankAccountNumber: get('Bank Account Number', 'Account Number', 'bankAccountNumber'),
              bankSortCode: get('Bank Sort Code', 'Sort Code', 'bankSortCode'),
              status: 'ACTIVE',
            };
          })
          .filter((r) => r.name && r.code && r.address);

        setParsedRows(normalized);
      } catch {
        alert('Failed to parse file. Please upload a valid .xlsx or .csv file.');
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleBulkUpload = async () => {
    if (parsedRows.length === 0) return;
    setIsUploading(true);
    try {
      const res = await fetch('/api/suppliers/bulk-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ records: parsedRows }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setUploadSummary(json.data);
        fetchSuppliers(1);
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownloadTemplate = () => {
    const sample = [
      {
        NAME: 'SAMPLE ENGINEERING LIMITED',
        CATEGORY: 'E',
        "SUPPLIERS' ADDRESS": '12 Ibadan Road, Ile-Ife, Osun State',
        "SUPPLIERS' CODE": '2A999',
        'EFFECTIVE DATE': '1/1/2026',
        'EXPIRING DATE': '12/31/2028',
        'Email Address': 'info@sampleengineering.ng',
        'Mobile Phone Number': '08031234567',
        'Tax Identification Number': '12345678-0001',
        'Bank Name': 'First Bank of Nigeria Plc',
        'Bank Address': 'OAU Campus Branch, Ile-Ife',
        'Bank Account Number': '2001234567',
        'Bank Sort Code': '011151003',
      },
    ];
    const ws = XLSX.utils.json_to_sheet(sample);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Suppliers_Template');
    XLSX.writeFile(wb, 'OAU_Approved_Suppliers_Template.xlsx');
  };

  const hasActiveFilters = Boolean(currentSearch || currentCategory !== 'all' || currentStatus !== 'all');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Truck className="w-6 h-6 text-indigo-600" /> Approved Suppliers &amp; Contractors
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage approved university contractors, contact details, tax IDs, and bank particulars
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Bulk Upload */}
          <Dialog
            open={isBulkOpen}
            onOpenChange={(open) => {
              setIsBulkOpen(open);
              if (!open) {
                setBulkFile(null);
                setParsedRows([]);
                setUploadSummary(null);
              }
            }}
          >
            <DialogTrigger asChild>
              <Button variant="outline" className="border-indigo-200 text-indigo-700 hover:bg-indigo-50 text-xs">
                <Upload className="w-4 h-4 mr-1.5" /> Bulk Import Suppliers
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Bulk Upload Approved Suppliers (Excel / CSV)</DialogTitle>
                <DialogDescription>
                  Upload an Excel (.xlsx) or CSV file containing supplier particulars. Existing supplier codes are skipped.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-2">
                <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                  <div>
                    <p className="font-semibold text-slate-800">Download Sample Template</p>
                    <p className="text-slate-500">Supports CSV contractor columns plus contact, TIN, and bank fields.</p>
                  </div>
                  <Button type="button" variant="outline" size="sm" onClick={handleDownloadTemplate} className="text-xs">
                    <Download className="w-3.5 h-3.5 mr-1.5" /> Template
                  </Button>
                </div>

                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-lg p-6 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-colors">
                  <Upload className="w-6 h-6 text-slate-400 mb-2" />
                  <span className="text-xs font-medium text-slate-700">
                    {bulkFile ? bulkFile.name : 'Click to choose .xlsx or .csv file'}
                  </span>
                  <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileChange} className="hidden" />
                </label>

                {parsedRows.length > 0 && (
                  <div className="border rounded-lg overflow-hidden">
                    <div className="px-3 py-2 bg-slate-50 border-b text-xs font-semibold text-slate-700">
                      Parsed {parsedRows.length} valid supplier records (showing first 5)
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead className="bg-slate-50/50 border-b">
                          <tr>
                            <th className="p-2 text-left">Code</th>
                            <th className="p-2 text-left">Name</th>
                            <th className="p-2 text-left">Category</th>
                            <th className="p-2 text-left">Address</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {parsedRows.slice(0, 5).map((r, i) => (
                            <tr key={i}>
                              <td className="p-2 font-mono font-semibold">{r.code}</td>
                              <td className="p-2 font-medium">{r.name}</td>
                              <td className="p-2">{r.category}</td>
                              <td className="p-2 truncate max-w-[200px]">{r.address}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {uploadSummary && (
                  <Alert className="bg-emerald-50 border-emerald-200 text-emerald-900">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <AlertDescription className="text-xs">
                      Import complete: <strong>{uploadSummary.inserted}</strong> inserted,{' '}
                      <strong>{uploadSummary.skipped}</strong> skipped (duplicate codes).
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsBulkOpen(false)}>Close</Button>
                <Button onClick={handleBulkUpload} disabled={parsedRows.length === 0 || isUploading}>
                  {isUploading ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : null}
                  Import {parsedRows.length} Suppliers
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Add Single Supplier */}
          <Dialog
            open={isAddOpen}
            onOpenChange={(open) => {
              setIsAddOpen(open);
              if (!open) setAddError('');
            }}
          >
            <DialogTrigger asChild>
              <Button className="bg-indigo-600 hover:bg-indigo-700 text-xs">
                <Plus className="w-4 h-4 mr-1.5" /> Add Supplier
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Register Approved Supplier / Contractor</DialogTitle>
                <DialogDescription>
                  Add a new contractor with particulars, tax ID, contact details, and bank information.
                </DialogDescription>
              </DialogHeader>
              {addError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="text-xs">{addError}</AlertDescription>
                </Alert>
              )}
              <form onSubmit={handleAddSubmit} className="space-y-4">
                <SupplierFormFields form={newSupplier} onChange={setNewSupplier} />
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={addLoading} className="bg-indigo-600 hover:bg-indigo-700">
                    {addLoading ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : null}
                    Save Supplier
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters & Table */}
      <Card>
        <CardHeader className="pb-3 border-b border-slate-100">
          <div className="flex flex-col md:flex-row gap-3 justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search by supplier name, code, address, TIN, or email..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-9 text-xs"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={currentCategory}
                onValueChange={(v) => updateUrlParams({ category: v }, { resetPage: true })}
              >
                <SelectTrigger className="w-36 text-xs">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {['A', 'B', 'C', 'D', 'E'].map((c) => (
                    <SelectItem key={c} value={c}>Category {c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={currentStatus}
                onValueChange={(v) => updateUrlParams({ status: v }, { resetPage: true })}
              >
                <SelectTrigger className="w-36 text-xs">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleClearFilters}
                  title="Clear filters"
                  className="text-slate-500 hover:text-slate-800"
                >
                  <FilterX className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Supplier Name &amp; Address</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Contact &amp; TIN</th>
                  <th className="px-4 py-3">Bank Account</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-600" />
                      Loading suppliers...
                    </td>
                  </tr>
                ) : suppliersList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                      No suppliers found matching criteria.
                    </td>
                  </tr>
                ) : (
                  suppliersList.map((sup) => {
                    const isActive = sup.status?.toUpperCase() === 'ACTIVE';
                    return (
                      <tr key={sup.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-mono font-bold text-indigo-700 whitespace-nowrap">
                          {sup.code}
                        </td>
                        <td className="px-4 py-3 max-w-xs">
                          <div className="font-semibold text-slate-900">{sup.name}</div>
                          <div className="text-[11px] text-slate-500 truncate">{sup.address}</div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="text-[10px]">
                            Cat {sup.category || '—'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-[11px] text-slate-600">
                          <div>{sup.phoneNumber || '—'}</div>
                          <div className="font-mono text-slate-500">TIN: {sup.taxId || '—'}</div>
                        </td>
                        <td className="px-4 py-3 text-[11px] text-slate-600">
                          <div className="truncate max-w-[160px]">{sup.bankName || '—'}</div>
                          <div className="font-mono text-slate-500">{sup.bankAccountNumber || '—'}</div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            className={`text-[10px] uppercase ${
                              isActive
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                          >
                            {isActive ? 'ACTIVE' : 'INACTIVE'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setViewingSupplier(sup)}
                            className="h-7 px-2 text-xs text-slate-600 hover:text-slate-900"
                            title="View Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEditModal(sup)}
                            className="h-7 px-2 text-xs text-indigo-600 hover:text-indigo-900"
                            title="Edit Supplier"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleToggleStatus(sup)}
                            className={`h-7 px-2 text-xs ${
                              isActive ? 'text-amber-600 hover:text-amber-800' : 'text-emerald-600 hover:text-emerald-800'
                            }`}
                            title={isActive ? 'Deactivate Supplier' : 'Activate Supplier'}
                          >
                            <Power className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 text-xs text-slate-500">
            <div>
              Showing page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({total} suppliers)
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

      {/* View Supplier Details Dialog */}
      <Dialog open={Boolean(viewingSupplier)} onOpenChange={(open) => !open && setViewingSupplier(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-600" />
              {viewingSupplier?.name}
            </DialogTitle>
            <DialogDescription>
              Supplier Code: <span className="font-mono font-bold">{viewingSupplier?.code}</span> • Category{' '}
              {viewingSupplier?.category || '—'}
            </DialogDescription>
          </DialogHeader>
          {viewingSupplier && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-lg border">
                <div>
                  <span className="text-slate-500 block">Address</span>
                  <span className="font-medium text-slate-900">{viewingSupplier.address}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Status</span>
                  <Badge variant="outline" className="mt-0.5 uppercase text-[10px]">
                    {viewingSupplier.status}
                  </Badge>
                </div>
                <div>
                  <span className="text-slate-500 block">Effective Date</span>
                  <span className="font-medium">{viewingSupplier.effectiveDate || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Expiring Date</span>
                  <span className="font-medium">{viewingSupplier.expiringDate || '—'}</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border space-y-2">
                <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-indigo-600" /> Contact &amp; Tax Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-slate-500 block">Email Address</span>
                    <span className="font-medium break-all">{viewingSupplier.email || '—'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Mobile Phone</span>
                    <span className="font-mono font-medium">{viewingSupplier.phoneNumber || '—'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">TIN</span>
                    <span className="font-mono font-semibold">{viewingSupplier.taxId || '—'}</span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border space-y-2">
                <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-emerald-600" /> Bank Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-500 block">Bank Name</span>
                    <span className="font-medium">{viewingSupplier.bankName || '—'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Bank Address</span>
                    <span className="font-medium">{viewingSupplier.bankAddress || '—'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Account Number</span>
                    <span className="font-mono font-semibold">{viewingSupplier.bankAccountNumber || '—'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Sort Code</span>
                    <span className="font-mono font-medium">{viewingSupplier.bankSortCode || '—'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewingSupplier(null)}>Close</Button>
            {viewingSupplier && (
              <Button
                onClick={() => {
                  const target = viewingSupplier;
                  setViewingSupplier(null);
                  openEditModal(target);
                }}
              >
                <Pencil className="w-3.5 h-3.5 mr-1.5" /> Edit Supplier
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Supplier Dialog */}
      <Dialog open={Boolean(editingSupplier)} onOpenChange={(open) => !open && setEditingSupplier(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Supplier Details</DialogTitle>
            <DialogDescription>
              Update particulars, contact details, TIN, bank information, and activation status.
            </DialogDescription>
          </DialogHeader>
          {editError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">{editError}</AlertDescription>
            </Alert>
          )}
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <SupplierFormFields form={editForm} onChange={setEditForm} isEdit />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingSupplier(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={editLoading} className="bg-indigo-600 hover:bg-indigo-700">
                {editLoading ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : null}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function AdminSuppliersPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-slate-500 flex flex-col items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-600 mb-2" />
          Loading suppliers directory...
        </div>
      }
    >
      <AdminSuppliersContent />
    </Suspense>
  );
}

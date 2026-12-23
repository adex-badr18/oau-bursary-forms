'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/context/AuthContext';
import {
  cn,
  getPortalRoutes,
  formatCurrencyInput,
  parseCurrencyInput,
} from '@/lib/utils';
import { dlpoSchema } from '@/lib/validations/dlpo';
import type { ExpenseCode, OrgUnit, StaffProfile, Supplier } from '@/types';
import {
  DLPOEndorsementBlock,
  DLPOPrintableDocument,
  type DLPOPrintableData,
} from './DLPOPrintableDocument';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Printer,
  Eye,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ChevronsUpDown,
  Check,
} from 'lucide-react';

interface DLPOItemState {
  quantityText: string;
  itemDescription: string;
  rateText: string;
  remarks: string;
}

export default function DLPOForm() {
  const { session, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const routes = getPortalRoutes(pathname);

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [orgUnits, setOrgUnits] = useState<OrgUnit[]>([]);
  const [expenseCodes, setExpenseCodes] = useState<ExpenseCode[]>([]);
  const [isLoadingMeta, setIsLoadingMeta] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [supplierOpen, setSupplierOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const [formState, setFormState] = useState({
    supplierId: '',
    supplierName: '',
    supplierCode: '',
    supplierAddress: '',
    supplierEmail: '',
    supplierPhone: '',
    supplierTin: '',
    bankNameAddress: '',
    accountNumber: '',
    bankSortCode: '',
    orgUnitId: '',
    department: '',
    centreCode: '160',
    expectedSupplyMode: 'immediate' as 'immediate' | 'date',
    expectedSupplyDateValue: todayIso,
    invoiceQuoteDate: todayIso,
    fundCode: '01',
    expenseDescription: '',
    expenseCode: '',
  });

  const [items, setItems] = useState<DLPOItemState[]>([
    { quantityText: '1', itemDescription: '', rateText: '', remarks: '' },
  ]);

  useEffect(() => {
    let isMounted = true;
    const email = session?.email || user?.email;

    async function loadInitialData() {
      setIsLoadingMeta(true);
      try {
        const [supRes, unitsRes, codesRes, lookupRes] = await Promise.all([
          fetch('/api/suppliers?status=ACTIVE&limit=500'),
          fetch('/api/org-units?status=ACTIVE'),
          fetch('/api/expense-codes?status=ACTIVE&limit=100'),
          email ? fetch(`/api/staff/lookup?email=${encodeURIComponent(email)}`) : Promise.resolve(null),
        ]);

        const [supJson, unitsJson, codesJson, lookupJson] = await Promise.all([
          supRes.json(),
          unitsRes.json(),
          codesRes.json(),
          lookupRes ? lookupRes.json() : Promise.resolve(null),
        ]);

        if (!isMounted) return;

        const loadedSuppliers: Supplier[] =
          supJson.success && supJson.data?.data ? supJson.data.data : [];
        setSuppliers(loadedSuppliers);

        const loadedUnits: OrgUnit[] =
          unitsJson.success && Array.isArray(unitsJson.data) ? unitsJson.data : [];
        setOrgUnits(loadedUnits);

        const loadedCodes: ExpenseCode[] =
          codesJson.success && codesJson.data?.data ? codesJson.data.data : [];
        setExpenseCodes(loadedCodes);

        const staff: Omit<StaffProfile, 'passwordHash'> | null =
          lookupJson?.success && lookupJson.data?.staff ? lookupJson.data.staff : null;
        const staffUnit: OrgUnit | null =
          lookupJson?.success && lookupJson.data?.orgUnit ? lookupJson.data.orgUnit : null;

        const defaultUnit =
          staffUnit ||
          loadedUnits.find((u) => u.id === (staff?.orgUnitId || session?.orgUnitId)) ||
          loadedUnits[0];

        setFormState((prev) => ({
          ...prev,
          orgUnitId: defaultUnit?.id || prev.orgUnitId,
          department: defaultUnit?.name || prev.department,
          centreCode: defaultUnit?.centreCode || prev.centreCode,
        }));
      } catch {
        // Non-fatal
      } finally {
        if (isMounted) setIsLoadingMeta(false);
      }
    }

    loadInitialData();
    return () => {
      isMounted = false;
    };
  }, [session?.email, session?.orgUnitId, user?.email]);

  const handleFieldChange = (field: keyof typeof formState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleSelectSupplier = (sup: Supplier) => {
    const bankNameAddress = [sup.bankName, sup.bankAddress].filter(Boolean).join(' — ');
    setFormState((prev) => ({
      ...prev,
      supplierId: sup.id,
      supplierName: sup.name,
      supplierCode: sup.code,
      supplierAddress: sup.address || '',
      supplierEmail: sup.email || '',
      supplierPhone: sup.phoneNumber || '',
      supplierTin: sup.taxId || '',
      bankNameAddress,
      accountNumber: sup.bankAccountNumber || '',
      bankSortCode: sup.bankSortCode || '',
    }));
    setSupplierOpen(false);
  };

  const handleOrgUnitChange = (unitId: string) => {
    const selected = orgUnits.find((u) => u.id === unitId);
    setFormState((prev) => ({
      ...prev,
      orgUnitId: unitId,
      department: selected?.name || '',
      centreCode: selected?.centreCode || '160',
    }));
  };

  const handleExpenseDescriptionChange = (description: string) => {
    const matched = expenseCodes.find((ec) => ec.description === description);
    setFormState((prev) => ({
      ...prev,
      expenseDescription: description,
      expenseCode: matched?.code || '',
    }));
  };

  const addItemRow = () => {
    setItems((prev) => [...prev, { quantityText: '1', itemDescription: '', rateText: '', remarks: '' }]);
  };

  const removeItemRow = (index: number) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  const updateItemRow = (index: number, field: keyof DLPOItemState, value: string) => {
    setItems((prev) =>
      prev.map((row, i) => {
        if (i !== index) return row;
        if (field === 'rateText') {
          return { ...row, rateText: formatCurrencyInput(value) };
        }
        if (field === 'quantityText') {
          return { ...row, quantityText: value.replace(/[^0-9.]/g, '') };
        }
        return { ...row, [field]: value };
      })
    );
  };

  const parsedItems = useMemo(
    () =>
      items.map((row, idx) => {
        const quantity = Number(row.quantityText) || 0;
        const rate = parseCurrencyInput(row.rateText);
        return {
          serialNumber: idx + 1,
          quantity,
          itemDescription: row.itemDescription,
          rate,
          amount: quantity * rate,
          remarks: row.remarks,
        };
      }),
    [items]
  );

  const totalAmount = useMemo(
    () => parsedItems.reduce((sum, item) => sum + item.amount, 0),
    [parsedItems]
  );

  const expectedSupplyDate =
    formState.expectedSupplyMode === 'immediate' ? 'Immediate' : formState.expectedSupplyDateValue;

  const printableData: DLPOPrintableData = {
    lpNumber: 'PREVIEW',
    supplierName: formState.supplierName,
    supplierCode: formState.supplierCode,
    supplierAddress: formState.supplierAddress,
    supplierEmail: formState.supplierEmail,
    supplierPhone: formState.supplierPhone,
    supplierTin: formState.supplierTin,
    bankNameAddress: formState.bankNameAddress,
    accountNumber: formState.accountNumber,
    bankSortCode: formState.bankSortCode,
    department: formState.department,
    expectedSupplyDate,
    invoiceQuoteDate: formState.invoiceQuoteDate,
    fundCode: formState.fundCode,
    centreCode: formState.centreCode,
    expenseDescription: formState.expenseDescription,
    expenseCode: formState.expenseCode,
    items: parsedItems,
    totalAmount,
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const payload = {
      supplierId: formState.supplierId || undefined,
      supplierName: formState.supplierName.trim(),
      supplierCode: formState.supplierCode.trim(),
      supplierAddress: formState.supplierAddress.trim(),
      supplierEmail: formState.supplierEmail.trim(),
      supplierPhone: formState.supplierPhone.trim(),
      supplierTin: formState.supplierTin.trim(),
      bankNameAddress: formState.bankNameAddress.trim(),
      accountNumber: formState.accountNumber.trim(),
      bankSortCode: formState.bankSortCode.trim(),
      orgUnitId: formState.orgUnitId,
      department: formState.department,
      expectedSupplyMode: formState.expectedSupplyMode,
      expectedSupplyDate,
      invoiceQuoteDate: formState.invoiceQuoteDate,
      fundCode: formState.fundCode,
      centreCode: formState.centreCode,
      expenseDescription: formState.expenseDescription,
      expenseCode: formState.expenseCode,
      items: parsedItems,
      totalAmount,
    };

    const parsed = dlpoSchema.safeParse(payload);
    if (!parsed.success) {
      setValidationError(parsed.error.errors[0]?.message || 'Please check all required fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      const submitterEmail = session?.email || user?.email || payload.supplierEmail;
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formType: 'dlpo',
          submittedByEmail: submitterEmail,
          fundCode: '01',
          formData: payload,
          supportingDocuments: [],
        }),
      });

      const json = await res.json();
      if (res.ok && json.success && json.data) {
        router.push(
          `${routes.submissionSuccessPath}?formType=dlpo&ref=${json.data.referenceNumber}&id=${json.data.id}`
        );
      } else {
        setValidationError(json.error || 'Failed to submit Local Purchase Order.');
      }
    } catch {
      setValidationError('Network error submitting form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="print:hidden w-full xl:max-w-6xl 2xl:max-w-7xl xl:mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <Link
            href={routes.availableFormsPath}
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Available Forms
          </Link>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsPreviewOpen(true)}
            className="text-xs"
          >
            <Eye className="w-4 h-4 mr-1.5" /> Preview Print Copy (Quadruplicate)
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Departmental Local Purchase Order (DLPO)</CardTitle>
            <CardDescription>
              To be completed in Quadruplicate • LP Number is generated automatically upon submission
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingMeta ? (
              <div className="py-12 flex flex-col items-center justify-center text-slate-500 text-sm">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600 mb-2" />
                Loading approved suppliers, organizational units, and expense codes...
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Select an approved supplier to auto-populate particulars, TIN, bank details, and Supplier Code
                  </span>
                  <span className="font-mono font-bold text-emerald-800">
                    Fund-Centre: {formState.fundCode}-{formState.centreCode}
                  </span>
                </div>

                {validationError && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{validationError}</AlertDescription>
                  </Alert>
                )}

                {/* 1. SUPPLIER'S INFORMATION */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 border-b pb-2">
                    1. Supplier&apos;s Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label>Supplier&apos;s Name *</Label>
                      <Popover open={supplierOpen} onOpenChange={setSupplierOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            role="combobox"
                            aria-expanded={supplierOpen}
                            className="w-full justify-between font-normal text-left"
                          >
                            <span className="truncate">
                              {formState.supplierName || 'Search and select approved supplier...'}
                            </span>
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                          <Command>
                            <CommandInput placeholder="Search supplier name or code..." />
                            <CommandList>
                              <CommandEmpty>No approved supplier found.</CommandEmpty>
                              <CommandGroup>
                                {suppliers.map((sup) => (
                                  <CommandItem
                                    key={sup.id}
                                    value={`${sup.name} ${sup.code}`}
                                    onSelect={() => handleSelectSupplier(sup)}
                                  >
                                    <Check
                                      className={cn(
                                        'mr-2 h-4 w-4',
                                        formState.supplierId === sup.id ? 'opacity-100' : 'opacity-0'
                                      )}
                                    />
                                    <div className="flex flex-col min-w-0">
                                      <span className="font-medium truncate">{sup.name}</span>
                                      <span className="text-[11px] text-slate-500 font-mono">
                                        Code: {sup.code}
                                      </span>
                                    </div>
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="supplierAddress">Supplier&apos;s Address *</Label>
                      <Input
                        id="supplierAddress"
                        value={formState.supplierAddress}
                        onChange={(e) => handleFieldChange('supplierAddress', e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="supplierEmail">Email Address</Label>
                      <Input
                        id="supplierEmail"
                        type="email"
                        value={formState.supplierEmail}
                        onChange={(e) => handleFieldChange('supplierEmail', e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="supplierPhone">Mobile Phone No *</Label>
                      <Input
                        id="supplierPhone"
                        value={formState.supplierPhone}
                        onChange={(e) => handleFieldChange('supplierPhone', e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="supplierTin">Tax Identification No (TIN) *</Label>
                      <Input
                        id="supplierTin"
                        value={formState.supplierTin}
                        onChange={(e) => handleFieldChange('supplierTin', e.target.value)}
                        className="font-mono"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="bankNameAddress">Bank Name / Address *</Label>
                      <Input
                        id="bankNameAddress"
                        value={formState.bankNameAddress}
                        onChange={(e) => handleFieldChange('bankNameAddress', e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="accountNumber">Account No (10 Digits) *</Label>
                      <Input
                        id="accountNumber"
                        maxLength={10}
                        value={formState.accountNumber}
                        onChange={(e) =>
                          handleFieldChange('accountNumber', e.target.value.replace(/\D/g, ''))
                        }
                        className="font-mono"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="bankSortCode">Bank Sort Code *</Label>
                      <Input
                        id="bankSortCode"
                        value={formState.bankSortCode}
                        onChange={(e) => handleFieldChange('bankSortCode', e.target.value)}
                        className="font-mono"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* 2. REQUESTING UNIT INFORMATION */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 border-b pb-2">
                    2. Requesting Unit Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="orgUnitId">Faculty/Department/Unit Name *</Label>
                      <Select value={formState.orgUnitId} onValueChange={handleOrgUnitChange}>
                        <SelectTrigger id="orgUnitId">
                          <SelectValue placeholder="Select Faculty / Dept / Unit" />
                        </SelectTrigger>
                        <SelectContent>
                          {orgUnits.map((unit) => (
                            <SelectItem key={unit.id} value={unit.id}>
                              {unit.name} ({unit.centreCode})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label>Expected Date of Supply *</Label>
                      <div className="flex gap-2">
                        <Select
                          value={formState.expectedSupplyMode}
                          onValueChange={(v) =>
                            handleFieldChange('expectedSupplyMode', v as 'immediate' | 'date')
                          }
                        >
                          <SelectTrigger className="w-36">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="immediate">Immediate</SelectItem>
                            <SelectItem value="date">Specific Date</SelectItem>
                          </SelectContent>
                        </Select>
                        {formState.expectedSupplyMode === 'date' && (
                          <Input
                            type="date"
                            value={formState.expectedSupplyDateValue}
                            onChange={(e) =>
                              handleFieldChange('expectedSupplyDateValue', e.target.value)
                            }
                            required
                          />
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="invoiceQuoteDate">Date to be Quoted on Invoice *</Label>
                      <Input
                        id="invoiceQuoteDate"
                        type="date"
                        value={formState.invoiceQuoteDate}
                        onChange={(e) => handleFieldChange('invoiceQuoteDate', e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* 3. CHARGE BOX */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 border-b pb-2">
                    3. Charge Box
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="fundCode">Fund Code</Label>
                      <Input
                        id="fundCode"
                        value={formState.fundCode}
                        readOnly
                        className="bg-slate-50 font-mono font-semibold"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="centreCode">Centre Code</Label>
                      <Input
                        id="centreCode"
                        value={formState.centreCode}
                        readOnly
                        className="bg-slate-50 font-mono font-semibold"
                      />
                    </div>

                    <div className="space-y-1.5 lg:col-span-1">
                      <Label>Expense Description *</Label>
                      <Select
                        value={formState.expenseDescription}
                        onValueChange={handleExpenseDescriptionChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Expense" />
                        </SelectTrigger>
                        <SelectContent>
                          {expenseCodes.map((ec) => (
                            <SelectItem key={ec.id} value={ec.description}>
                              {ec.description}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="expenseCode">Expense Code</Label>
                      <Input
                        id="expenseCode"
                        value={formState.expenseCode}
                        readOnly
                        placeholder="Auto"
                        className="bg-slate-50 font-mono font-semibold"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="supplierCode">Supplier&apos;s Code</Label>
                      <Input
                        id="supplierCode"
                        value={formState.supplierCode}
                        readOnly
                        placeholder="Auto"
                        className="bg-slate-50 font-mono font-semibold"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. ITEMS */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-2">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                      4. Items to be Supplied
                    </h3>
                    <Button type="button" onClick={addItemRow} size="sm" variant="outline" className="text-xs">
                      <Plus className="w-4 h-4 mr-1" /> Add Item
                    </Button>
                  </div>

                  <div className="border rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm border-collapse">
                        <thead className="bg-slate-50 border-b">
                          <tr>
                            <th className="px-2.5 py-2.5 text-center font-semibold text-xs text-slate-700 w-12">
                              S/N
                            </th>
                            <th className="px-2.5 py-2.5 text-left font-semibold text-xs text-slate-700 w-24">
                              Quantity *
                            </th>
                            <th className="px-2.5 py-2.5 text-left font-semibold text-xs text-slate-700 min-w-[200px]">
                              Item Description *
                            </th>
                            <th className="px-2.5 py-2.5 text-left font-semibold text-xs text-slate-700 w-36">
                              Rate (₦) *
                            </th>
                            <th className="px-2.5 py-2.5 text-right font-semibold text-xs text-slate-700 w-36">
                              Amount (₦:K)
                            </th>
                            <th className="px-2.5 py-2.5 text-left font-semibold text-xs text-slate-700 w-40">
                              Remarks
                            </th>
                            <th className="px-2.5 py-2.5 text-center font-semibold text-xs text-slate-700 w-12" />
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {items.map((row, index) => {
                            const amount = parsedItems[index]?.amount || 0;
                            return (
                              <tr key={index} className="hover:bg-slate-50/50">
                                <td className="px-2.5 py-2 text-center font-mono font-semibold text-slate-700">
                                  {index + 1}
                                </td>
                                <td className="px-2.5 py-2">
                                  <Input
                                    value={row.quantityText}
                                    onChange={(e) => updateItemRow(index, 'quantityText', e.target.value)}
                                    inputMode="decimal"
                                    className="font-mono text-xs"
                                    required
                                  />
                                </td>
                                <td className="px-2.5 py-2">
                                  <Input
                                    value={row.itemDescription}
                                    onChange={(e) => updateItemRow(index, 'itemDescription', e.target.value)}
                                    placeholder="Item description"
                                    className="text-xs"
                                    required
                                  />
                                </td>
                                <td className="px-2.5 py-2">
                                  <div className="relative">
                                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-500">
                                      ₦
                                    </span>
                                    <Input
                                      value={row.rateText}
                                      onChange={(e) => updateItemRow(index, 'rateText', e.target.value)}
                                      placeholder="0.00"
                                      inputMode="decimal"
                                      className="pl-6 text-right font-mono text-xs"
                                      required
                                    />
                                  </div>
                                </td>
                                <td className="px-2.5 py-2 text-right font-mono font-semibold text-xs text-slate-900 whitespace-nowrap">
                                  ₦{amount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </td>
                                <td className="px-2.5 py-2">
                                  <Input
                                    value={row.remarks}
                                    onChange={(e) => updateItemRow(index, 'remarks', e.target.value)}
                                    placeholder="Optional"
                                    className="text-xs"
                                  />
                                </td>
                                <td className="px-2.5 py-2 text-center">
                                  {items.length > 1 && (
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => removeItemRow(index)}
                                      className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                                      title="Remove item"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    <div className="bg-slate-50 border-t px-4 py-3 flex items-center justify-between text-xs">
                      <span className="font-bold uppercase text-slate-700">Total (₦:K):</span>
                      <span className="font-mono font-extrabold text-base text-slate-950">
                        ₦{totalAmount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 5. AUTHORIZATION */}
                <div className="space-y-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 border-b pb-2">
                    5. Authorization (Physical Endorsement on Printed Copy)
                  </h3>
                  <DLPOEndorsementBlock />
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setIsPreviewOpen(true)}>
                    <Eye className="w-4 h-4 mr-2" /> Preview Print Copy
                  </Button>
                  <Button type="button" variant="outline" onClick={() => router.back()}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...
                      </>
                    ) : (
                      'Submit Local Purchase Order'
                    )}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>

      {/* On-Screen Print Preview Modal before Submission */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto print:hidden">
          <DialogHeader>
            <div className="flex items-center justify-between pr-6">
              <div>
                <DialogTitle>DLPO Print Preview (Quadruplicate)</DialogTitle>
                <DialogDescription>
                  Preview of all 4 copies (ORIGINAL, DUPLICATE, TRIPLICATE, QUADRUPLICATE). Final LP Number is assigned on submission.
                </DialogDescription>
              </div>
              <Button type="button" size="sm" onClick={handlePrint} className="text-xs">
                <Printer className="w-4 h-4 mr-1.5" /> Print Now
              </Button>
            </div>
          </DialogHeader>
          <DLPOPrintableDocument data={printableData} previewMode />
        </DialogContent>
      </Dialog>

      {/* Native Print Output */}
      <DLPOPrintableDocument data={printableData} />
    </>
  );
}

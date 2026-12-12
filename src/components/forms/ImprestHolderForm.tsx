'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/context/AuthContext';
import {
  getPortalRoutes,
  formatCurrencyInput,
  parseCurrencyInput,
  numberToNairaWords,
} from '@/lib/utils';
import { imprestSchema } from '@/lib/validations/imprest';
import type { ExpenseCode, OrgUnit, StaffProfile } from '@/types';
import { ImprestPrintableDocument, type ImprestPrintableData } from './ImprestPrintableDocument';
import { ArrowLeft, Plus, Trash2, Printer, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

interface ExpenseRowState {
  expenseCode: string;
  expenseDescription: string;
  amountText: string;
}

const MONTHS = [
  { value: '01', label: 'January' },
  { value: '02', label: 'February' },
  { value: '03', label: 'March' },
  { value: '04', label: 'April' },
  { value: '05', label: 'May' },
  { value: '06', label: 'June' },
  { value: '07', label: 'July' },
  { value: '08', label: 'August' },
  { value: '09', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

function formatMonthYear(month: string, year: string): string {
  const m = MONTHS.find((item) => item.value === month)?.label;
  if (!m || !year) return '';
  return `${m}, ${year}`;
}

export default function ImprestHolderForm() {
  const { session, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const routes = getPortalRoutes(pathname);

  const [orgUnits, setOrgUnits] = useState<OrgUnit[]>([]);
  const [expenseCodes, setExpenseCodes] = useState<ExpenseCode[]>([]);
  const [isLoadingMeta, setIsLoadingMeta] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const currentMonth = useMemo(() => String(new Date().getMonth() + 1).padStart(2, '0'), []);
  const yearOptions = useMemo(
    () => Array.from({ length: 11 }, (_, idx) => String(currentYear - 5 + idx)),
    [currentYear]
  );

  const [formState, setFormState] = useState({
    orgUnitId: '',
    department: '',
    periodFromMonth: currentMonth,
    periodFromYear: String(currentYear),
    periodToMonth: currentMonth,
    periodToYear: String(currentYear),
    imprestHolderName: '',
    fundCentreCode: '01-160',
    accountName: '',
    accountNumber: '',
    bankName: '',
    phoneNumber: '',
    email: '',
    cashInHandText: '',
    authorizationName: '',
    date: todayIso,
  });

  const periodCovered = useMemo(() => {
    const fromLabel = formatMonthYear(formState.periodFromMonth, formState.periodFromYear);
    const toLabel = formatMonthYear(formState.periodToMonth, formState.periodToYear);
    if (!fromLabel || !toLabel) return '';
    return `${fromLabel} to ${toLabel}`;
  }, [
    formState.periodFromMonth,
    formState.periodFromYear,
    formState.periodToMonth,
    formState.periodToYear,
  ]);

  const [expenses, setExpenses] = useState<ExpenseRowState[]>([
    { expenseCode: '', expenseDescription: '', amountText: '' },
  ]);

  useEffect(() => {
    let isMounted = true;
    const email = session?.email || user?.email;

    async function loadInitialData() {
      setIsLoadingMeta(true);
      try {
        const [unitsRes, codesRes, lookupRes] = await Promise.all([
          fetch('/api/org-units?status=ACTIVE'),
          fetch('/api/expense-codes?status=ACTIVE&limit=100'),
          email ? fetch(`/api/staff/lookup?email=${encodeURIComponent(email)}`) : Promise.resolve(null),
        ]);

        const unitsJson = await unitsRes.json();
        const codesJson = await codesRes.json();
        const lookupJson = lookupRes ? await lookupRes.json() : null;

        if (!isMounted) return;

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

        const fullName = staff?.fullName || session?.fullName || user?.name || '';
        const accountNameDefault = staff?.staffName || fullName;

        setFormState((prev) => ({
          ...prev,
          orgUnitId: defaultUnit?.id || prev.orgUnitId,
          department: defaultUnit?.name || prev.department,
          fundCentreCode: `01-${defaultUnit?.centreCode || '160'}`,
          imprestHolderName: fullName,
          accountName: accountNameDefault,
          accountNumber: staff?.accountNo || '',
          bankName: staff?.bankName || '',
          phoneNumber: staff?.phoneNumber || staff?.phone || '',
          email: staff?.email || email || '',
          authorizationName: fullName.toUpperCase(),
        }));
      } catch {
        // Non-fatal; user can still fill fields manually
      } finally {
        if (isMounted) setIsLoadingMeta(false);
      }
    }

    loadInitialData();
    return () => {
      isMounted = false;
    };
  }, [session?.email, session?.fullName, session?.orgUnitId, user?.email, user?.name]);

  const handleOrgUnitChange = (unitId: string) => {
    const selected = orgUnits.find((u) => u.id === unitId);
    setFormState((prev) => ({
      ...prev,
      orgUnitId: unitId,
      department: selected?.name || '',
      fundCentreCode: `01-${selected?.centreCode || '160'}`,
    }));
  };

  const handleFieldChange = (field: keyof typeof formState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const addExpenseRow = () => {
    setExpenses((prev) => [...prev, { expenseCode: '', expenseDescription: '', amountText: '' }]);
  };

  const removeExpenseRow = (index: number) => {
    setExpenses((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  const handleExpenseDescriptionChange = (index: number, description: string) => {
    const matched = expenseCodes.find((ec) => ec.description === description);
    setExpenses((prev) =>
      prev.map((row, i) =>
        i === index
          ? {
              ...row,
              expenseDescription: description,
              expenseCode: matched?.code || '',
            }
          : row
      )
    );
  };

  const handleExpenseAmountChange = (index: number, raw: string) => {
    const formatted = formatCurrencyInput(raw);
    setExpenses((prev) =>
      prev.map((row, i) => (i === index ? { ...row, amountText: formatted } : row))
    );
  };

  const parsedExpenses = useMemo(
    () =>
      expenses.map((row, index) => ({
        serialNumber: index + 1,
        expenseDescription: row.expenseDescription,
        expenseCode: row.expenseCode,
        amount: parseCurrencyInput(row.amountText),
      })),
    [expenses]
  );

  const expensesSubtotal = useMemo(
    () => parsedExpenses.reduce((sum, item) => sum + item.amount, 0),
    [parsedExpenses]
  );

  const expensesSubtotalWords = useMemo(
    () => numberToNairaWords(expensesSubtotal),
    [expensesSubtotal]
  );

  const cashInHand = useMemo(
    () => parseCurrencyInput(formState.cashInHandText),
    [formState.cashInHandText]
  );

  const grandTotal = useMemo(() => expensesSubtotal + cashInHand, [expensesSubtotal, cashInHand]);

  const printableData: ImprestPrintableData = {
    department: formState.department,
    periodCovered,
    imprestHolderName: formState.imprestHolderName,
    fundCentreCode: formState.fundCentreCode,
    accountName: formState.accountName,
    accountNumber: formState.accountNumber,
    bankName: formState.bankName,
    phoneNumber: formState.phoneNumber,
    email: formState.email,
    expenses: parsedExpenses,
    expensesSubtotal,
    expensesSubtotalWords,
    cashInHand,
    grandTotal,
    authorizationName: formState.authorizationName,
    date: formState.date,
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const periodFrom = `${formState.periodFromYear}-${formState.periodFromMonth}`;
    const periodTo = `${formState.periodToYear}-${formState.periodToMonth}`;

    const payload = {
      orgUnitId: formState.orgUnitId,
      department: formState.department,
      fundCentreCode: formState.fundCentreCode,
      periodFrom,
      periodTo,
      periodCovered,
      imprestHolderName: formState.imprestHolderName.trim(),
      accountName: formState.accountName.trim(),
      accountNumber: formState.accountNumber.trim(),
      bankName: formState.bankName.trim(),
      phoneNumber: formState.phoneNumber.trim(),
      email: formState.email.trim(),
      expenses: parsedExpenses,
      expensesSubtotal,
      expensesSubtotalWords,
      cashInHand,
      grandTotal,
      authorizationName: formState.authorizationName.trim().toUpperCase(),
      date: formState.date,
    };

    const parsed = imprestSchema.safeParse(payload);
    if (!parsed.success) {
      setValidationError(parsed.error.errors[0]?.message || 'Please check all required fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formType: 'imprest-holder',
          submittedByEmail: payload.email,
          fundCode: '01',
          formData: {
            ...payload,
            totalAmount: payload.grandTotal,
          },
          supportingDocuments: [],
        }),
      });

      const json = await res.json();
      if (res.ok && json.success && json.data) {
        router.push(
          `${routes.submissionSuccessPath}?formType=imprest-holder&ref=${json.data.referenceNumber}&id=${json.data.id}`
        );
      } else {
        setValidationError(json.error || 'Failed to submit Imprest Holder form.');
      }
    } catch {
      setValidationError('Network error submitting form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Interactive Screen Form */}
      <div className="print:hidden w-full xl:max-w-6xl 2xl:max-w-7xl xl:mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <Link
            href={routes.availableFormsPath}
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Available Forms
          </Link>
          <Button type="button" variant="outline" size="sm" onClick={handlePrint} className="text-xs">
            <Printer className="w-4 h-4 mr-1.5" /> Print Preview (Triplicate)
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Imprest Holder&apos;s Receipts and Payments Summary</CardTitle>
            <CardDescription>
              To be completed in Triplicate • Fund Code 01 combined with your Organizational Unit Centre Code
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingMeta ? (
              <div className="py-12 flex flex-col items-center justify-center text-slate-500 text-sm">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600 mb-2" />
                Loading staff credentials, organizational units, and expense codes...
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Staff particulars and bank details pre-populated from OAU records
                  </span>
                  <span className="font-mono font-bold text-emerald-800">
                    Fund/Centre Code: {formState.fundCentreCode}
                  </span>
                </div>

                {validationError && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{validationError}</AlertDescription>
                  </Alert>
                )}

                {/* 1. IMPREST HOLDER'S PARTICULARS */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 border-b pb-2">
                    1. Imprest Holder&apos;s Particulars
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="orgUnitId">Faculty/Department/Unit *</Label>
                      <Select value={formState.orgUnitId} onValueChange={handleOrgUnitChange}>
                        <SelectTrigger id="orgUnitId">
                          <SelectValue placeholder="Select Faculty / Department / Unit" />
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

                    <div className="space-y-1.5 md:col-span-2">
                      <Label>Period Covered by the Imprest *</Label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <span className="text-xs font-medium text-slate-600">From (Month &amp; Year)</span>
                          <div className="grid grid-cols-2 gap-2">
                            <Select
                              value={formState.periodFromMonth}
                              onValueChange={(val) => handleFieldChange('periodFromMonth', val)}
                            >
                              <SelectTrigger aria-label="Period From Month">
                                <SelectValue placeholder="Month" />
                              </SelectTrigger>
                              <SelectContent>
                                {MONTHS.map((m) => (
                                  <SelectItem key={m.value} value={m.value}>
                                    {m.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Select
                              value={formState.periodFromYear}
                              onValueChange={(val) => handleFieldChange('periodFromYear', val)}
                            >
                              <SelectTrigger aria-label="Period From Year">
                                <SelectValue placeholder="Year" />
                              </SelectTrigger>
                              <SelectContent>
                                {yearOptions.map((y) => (
                                  <SelectItem key={y} value={y}>
                                    {y}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="text-xs font-medium text-slate-600">To (Month &amp; Year)</span>
                          <div className="grid grid-cols-2 gap-2">
                            <Select
                              value={formState.periodToMonth}
                              onValueChange={(val) => handleFieldChange('periodToMonth', val)}
                            >
                              <SelectTrigger aria-label="Period To Month">
                                <SelectValue placeholder="Month" />
                              </SelectTrigger>
                              <SelectContent>
                                {MONTHS.map((m) => (
                                  <SelectItem key={m.value} value={m.value}>
                                    {m.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Select
                              value={formState.periodToYear}
                              onValueChange={(val) => handleFieldChange('periodToYear', val)}
                            >
                              <SelectTrigger aria-label="Period To Year">
                                <SelectValue placeholder="Year" />
                              </SelectTrigger>
                              <SelectContent>
                                {yearOptions.map((y) => (
                                  <SelectItem key={y} value={y}>
                                    {y}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>
                      {periodCovered && (
                        <p className="text-xs text-slate-500">
                          Selected Period: <span className="font-medium text-slate-700">{periodCovered}</span>
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="imprestHolderName">Name of Imprest Holder *</Label>
                      <Input
                        id="imprestHolderName"
                        value={formState.imprestHolderName}
                        onChange={(e) => handleFieldChange('imprestHolderName', e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="fundCentreCode">Fund/Centre Code</Label>
                      <Input
                        id="fundCentreCode"
                        value={formState.fundCentreCode}
                        readOnly
                        className="bg-slate-50 font-mono font-semibold"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. ACCOUNT DETAILS */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 border-b pb-2">
                    2. Account Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="accountName">Account Name *</Label>
                      <Input
                        id="accountName"
                        value={formState.accountName}
                        onChange={(e) => handleFieldChange('accountName', e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="accountNumber">Account Number *</Label>
                      <Input
                        id="accountNumber"
                        maxLength={10}
                        value={formState.accountNumber}
                        onChange={(e) =>
                          handleFieldChange('accountNumber', e.target.value.replace(/\D/g, ''))
                        }
                        placeholder="10-digit NUBAN"
                        className="font-mono"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="bankName">Bank Name *</Label>
                      <Input
                        id="bankName"
                        value={formState.bankName}
                        onChange={(e) => handleFieldChange('bankName', e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="phoneNumber">Phone Number *</Label>
                      <Input
                        id="phoneNumber"
                        value={formState.phoneNumber}
                        onChange={(e) => handleFieldChange('phoneNumber', e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1.5 md:col-span-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formState.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* 3. EXPENSES */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-2">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                      3. Expenses
                    </h3>
                    <Button type="button" onClick={addExpenseRow} size="sm" variant="outline" className="text-xs">
                      <Plus className="w-4 h-4 mr-1" /> Add Expense
                    </Button>
                  </div>

                  <div className="border rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm border-collapse">
                        <thead className="bg-slate-50 border-b">
                          <tr>
                            <th className="px-3 py-2.5 text-center font-semibold text-xs text-slate-700 w-14">
                              S/N
                            </th>
                            <th className="px-3 py-2.5 text-left font-semibold text-xs text-slate-700">
                              Expense Description *
                            </th>
                            <th className="px-3 py-2.5 text-left font-semibold text-xs text-slate-700 w-36">
                              Expense Code
                            </th>
                            <th className="px-3 py-2.5 text-left font-semibold text-xs text-slate-700 w-48">
                              Amount (₦) *
                            </th>
                            <th className="px-3 py-2.5 text-center font-semibold text-xs text-slate-700 w-14">
                              {/* Action */}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {expenses.map((row, index) => (
                            <tr key={index} className="hover:bg-slate-50/50">
                              <td className="px-3 py-2.5 text-center font-mono font-semibold text-slate-700">
                                {index + 1}
                              </td>
                              <td className="px-3 py-2.5 min-w-[220px]">
                                <Select
                                  value={row.expenseDescription}
                                  onValueChange={(val) => handleExpenseDescriptionChange(index, val)}
                                >
                                  <SelectTrigger className="text-xs">
                                    <SelectValue placeholder="Select Expense Description" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {expenseCodes.map((ec) => (
                                      <SelectItem key={ec.id} value={ec.description}>
                                        {ec.description}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </td>
                              <td className="px-3 py-2.5">
                                <Input
                                  value={row.expenseCode}
                                  readOnly
                                  placeholder="Auto"
                                  className="bg-slate-50 font-mono text-xs font-semibold"
                                />
                              </td>
                              <td className="px-3 py-2.5">
                                <div className="relative">
                                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-500">
                                    ₦
                                  </span>
                                  <Input
                                    value={row.amountText}
                                    onChange={(e) => handleExpenseAmountChange(index, e.target.value)}
                                    placeholder="0.00"
                                    className="pl-6 text-right font-mono text-xs"
                                    inputMode="decimal"
                                    required
                                  />
                                </div>
                              </td>
                              <td className="px-3 py-2.5 text-center">
                                {expenses.length > 1 && (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => removeExpenseRow(index)}
                                    className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                                    title="Remove row"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="bg-slate-50 border-t px-4 py-3 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-700">Subtotal (Figures):</span>
                        <span className="font-mono font-bold text-sm text-slate-950">
                          ₦{expensesSubtotal.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                        <span className="font-semibold text-slate-700">Subtotal (In Words):</span>
                        <span className="italic font-medium text-slate-800">{expensesSubtotalWords}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. CASH IN HAND & 5. GRAND TOTAL */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="cashInHand">4. Cash in Hand (₦) *</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                        ₦
                      </span>
                      <Input
                        id="cashInHand"
                        value={formState.cashInHandText}
                        onChange={(e) =>
                          handleFieldChange('cashInHandText', formatCurrencyInput(e.target.value))
                        }
                        placeholder="0.00"
                        className="pl-7 font-mono text-right"
                        inputMode="decimal"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="grandTotal">5. Grand Total (Subtotal + Cash in Hand)</Label>
                    <Input
                      id="grandTotal"
                      value={`₦${grandTotal.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                      readOnly
                      className="bg-blue-50/70 border-blue-200 font-mono font-extrabold text-right text-blue-950"
                    />
                  </div>
                </div>

                {/* 6. AUTHORIZATION NAME & 7. DATE */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t">
                  <div className="space-y-1.5">
                    <Label htmlFor="authorizationName">6. Authorization Name</Label>
                    <Input
                      id="authorizationName"
                      value={formState.authorizationName}
                      readOnly
                      className="bg-slate-50 font-semibold uppercase"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="date">7. Date (For Printed Signature) *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formState.date}
                      onChange={(e) => handleFieldChange('date', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t">
                  <Button type="button" variant="outline" onClick={handlePrint}>
                    <Printer className="w-4 h-4 mr-2" /> Print Preview (Triplicate)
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
                      'Submit Imprest Summary'
                    )}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Print-Only Triplicate Document */}
      <ImprestPrintableDocument data={printableData} />
    </>
  );
}

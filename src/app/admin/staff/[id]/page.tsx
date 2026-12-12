'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
  ArrowLeft,
  User,
  Building2,
  CreditCard,
  ShieldCheck,
  Edit,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Power,
  Mail,
  Phone,
  FileBadge,
} from 'lucide-react';
import type { StaffProfile, OrgUnit, StaffTitle, SalaryType, UserRole, BursaryUnit, EntityStatus } from '@/types';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function StaffDetailsPage({ params }: PageProps) {
  const [resolvedId, setResolvedId] = useState<string>('');
  const [staff, setStaff] = useState<StaffProfile | null>(null);
  const [orgUnits, setOrgUnits] = useState<OrgUnit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Status Toggle Action
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState('');

  // Password Reset Action
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [resetPassword, setResetPassword] = useState('Staff@1234');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState('');
  const [resetError, setResetError] = useState('');

  // Edit Staff Information Action
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');
  const [editForm, setEditForm] = useState({
    title: 'MR.',
    staffName: '',
    email: '',
    phoneNumber: '',
    sex: 'Male',
    designation: '',
    grade: '',
    step: '',
    bankName: '',
    accountNo: '',
    orgUnitId: '',
    role: 'staff' as UserRole,
    bursaryUnit: '' as BursaryUnit | '',
    status: 'ACTIVE' as EntityStatus,
  });

  useEffect(() => {
    params.then((p) => setResolvedId(p.id));
  }, [params]);

  const loadData = async (id: string) => {
    setIsLoading(true);
    setError('');
    try {
      const [staffRes, unitsRes] = await Promise.all([
        fetch(`/api/staff/${id}`),
        fetch('/api/org-units'),
      ]);

      const staffJson = await staffRes.json();
      if (!staffRes.ok || !staffJson.success) {
        setError(staffJson.error || 'Failed to load staff record');
        return;
      }
      setStaff(staffJson.data);

      const unitsJson = await unitsRes.json();
      if (unitsJson.success && Array.isArray(unitsJson.data)) {
        setOrgUnits(unitsJson.data);
      }
    } catch {
      setError('Network error while loading staff details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (resolvedId) {
      loadData(resolvedId);
    }
  }, [resolvedId]);

  // Sync edit form when staff loads or edit modal opens
  const openEditModal = () => {
    if (!staff) return;
    setEditError('');
    setEditForm({
      title: staff.title,
      staffName: staff.staffName,
      email: staff.email,
      phoneNumber: staff.phoneNumber || staff.phone,
      sex: staff.sex || 'Male',
      designation: staff.designation,
      grade: staff.grade,
      step: staff.step,
      bankName: staff.bankName || '',
      accountNo: staff.accountNo || '',
      orgUnitId: staff.orgUnitId,
      role: staff.role,
      bursaryUnit: staff.bursaryUnit || '',
      status: (staff.status?.toUpperCase() as EntityStatus) || 'ACTIVE',
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedId) return;
    setEditError('');
    setEditLoading(true);

    try {
      const payload: Record<string, unknown> = {
        title: editForm.title,
        staffName: editForm.staffName.trim(),
        email: editForm.email.trim().toLowerCase(),
        phoneNumber: editForm.phoneNumber.trim(),
        sex: editForm.sex,
        designation: editForm.designation.trim(),
        grade: editForm.grade.trim(),
        step: editForm.step.trim(),
        bankName: editForm.bankName.trim(),
        accountNo: editForm.accountNo.trim(),
        orgUnitId: editForm.orgUnitId,
        role: editForm.role,
        status: editForm.status,
      };

      if (editForm.role === 'bursary' && editForm.bursaryUnit) {
        payload.bursaryUnit = editForm.bursaryUnit;
      }

      const res = await fetch(`/api/staff/${resolvedId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setStaff(json.data);
        setIsEditOpen(false);
      } else {
        setEditError(json.error || 'Failed to update staff particulars');
      }
    } catch {
      setEditError('Network error while saving changes');
    } finally {
      setEditLoading(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!staff || !resolvedId) return;
    setStatusError('');
    setStatusLoading(true);

    const isCurrentlyActive = staff.status?.toUpperCase() === 'ACTIVE';
    const newStatus: EntityStatus = isCurrentlyActive ? 'INACTIVE' : 'ACTIVE';

    try {
      const res = await fetch(`/api/staff/${resolvedId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setStaff(json.data);
        setIsStatusDialogOpen(false);
      } else {
        setStatusError(json.error || 'Failed to update staff status');
      }
    } catch {
      setStatusError('Network error while updating status');
    } finally {
      setStatusLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staff) return;
    setResetError('');
    setResetSuccess('');
    setResetLoading(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staffId: staff.id,
          newPassword: resetPassword,
        }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setResetSuccess(json.data?.message || 'Password reset successfully.');
        setTimeout(() => {
          setIsResetDialogOpen(false);
          setResetSuccess('');
        }, 2000);
      } else {
        setResetError(json.error || 'Failed to reset password');
      }
    } catch {
      setResetError('Network error while resetting password');
    } finally {
      setResetLoading(false);
    }
  };

  const currentOrgUnit = orgUnits.find((u) => u.id === staff?.orgUnitId);
  const isStaffActive = staff?.status?.toUpperCase() === 'ACTIVE';

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <p className="text-sm text-slate-500 font-medium">Loading staff profile...</p>
      </div>
    );
  }

  if (error || !staff) {
    return (
      <div className="space-y-4">
        <Link href="/admin/staff" className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900">
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Staff Directory
        </Link>
        <Alert variant="destructive">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription>{error || 'Staff record could not be found'}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="w-full 2xl:max-w-7xl 2xl:mx-auto space-y-6">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/admin/staff"
          className="inline-flex items-center text-xs font-medium text-slate-600 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Staff Directory
        </Link>

        <div className="flex items-center gap-2">
          {/* Status Toggle Action Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setStatusError('');
              setIsStatusDialogOpen(true);
            }}
            className={`text-xs ${
              isStaffActive
                ? 'border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800'
                : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800'
            }`}
          >
            <Power className="w-3.5 h-3.5 mr-1.5" />
            {isStaffActive ? 'Deactivate (Set INACTIVE)' : 'Activate (Set ACTIVE)'}
          </Button>

          {/* Edit Information Action Button */}
          <Button size="sm" onClick={openEditModal} className="bg-indigo-600 hover:bg-indigo-700 text-xs">
            <Edit className="w-3.5 h-3.5 mr-1.5" /> Edit Staff Information
          </Button>

          {/* Reset Password Action Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setResetError('');
              setResetSuccess('');
              setResetPassword('Staff@1234');
              setIsResetDialogOpen(true);
            }}
            className="text-xs border-amber-300 text-amber-800 hover:bg-amber-50"
          >
            <KeyRound className="w-3.5 h-3.5 mr-1.5" /> Reset Password
          </Button>
        </div>
      </div>

      {/* Main Profile Header Banner */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-6 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-indigo-500/20 border-2 border-indigo-400 flex items-center justify-center text-xl font-bold">
                {(staff.staffName || staff.fullName)
                  .split(' ')
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join('')}
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">{staff.fullName}</h1>
                  <Badge
                    className={`font-semibold text-[11px] px-2.5 py-0.5 uppercase ${
                      isStaffActive
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-red-500/20 text-red-300 border-red-500/30'
                    }`}
                  >
                    {staff.status?.toUpperCase() || 'ACTIVE'}
                  </Badge>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 mt-1 flex items-center gap-3">
                  <span>{staff.designation}</span>
                  <span className="text-slate-500">•</span>
                  <span>{currentOrgUnit?.name || 'Department / Unit'}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-1.5 text-xs text-slate-300">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Staff ID:</span>
                <span className="font-mono font-bold text-white bg-white/10 px-2 py-0.5 rounded">{staff.staffId}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">System Role:</span>
                <Badge variant="outline" className="capitalize text-slate-200 border-slate-700 bg-slate-800 text-[10px]">
                  {staff.role}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Grid of Profile Detail Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal & Contact Particulars */}
        <Card>
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-900">
              <User className="w-4 h-4 text-indigo-600" /> Personal Particulars & Contact
            </CardTitle>
            <CardDescription className="text-xs">Staff identity and contact details on record</CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-3 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Title</span>
              <span className="font-semibold text-slate-900">{staff.title}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Staff Name</span>
              <span className="font-medium text-slate-900">{staff.staffName}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Sex</span>
              <span className="font-medium text-slate-900">{staff.sex || '—'}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" /> Institutional Email
              </span>
              <span className="font-mono text-indigo-700 font-medium">{staff.email}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" /> Phone Number
              </span>
              <span className="font-mono text-slate-900">{staff.phoneNumber || staff.phone}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500 flex items-center gap-1.5">
                <FileBadge className="w-3.5 h-3.5 text-slate-400" /> Staff Code
              </span>
              <span className="font-mono font-semibold text-slate-900 tracking-wider">{staff.staffCode || staff.staffId}</span>
            </div>
          </CardContent>
        </Card>

        {/* Institutional Placement Card */}
        <Card>
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-900">
              <Building2 className="w-4 h-4 text-emerald-600" /> Institutional & Academic Placement
            </CardTitle>
            <CardDescription className="text-xs">University organizational unit and Centre Code assignment</CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-3 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Organizational Unit</span>
              <span className="font-semibold text-slate-900 text-right">{currentOrgUnit?.name || 'Unknown Unit'}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Unit Short Code</span>
              <span className="font-mono font-bold text-slate-800">{currentOrgUnit?.code || '—'}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Unit Centre Code</span>
              <span className="font-mono font-bold text-emerald-700 text-sm">
                {currentOrgUnit?.centreCode || '—'}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Official Designation</span>
              <span className="font-semibold text-slate-900">{staff.designation}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">System Access Role</span>
              <Badge variant="outline" className="capitalize text-[10px]">
                {staff.role}
              </Badge>
            </div>
            {staff.role === 'bursary' && (
              <div className="flex justify-between py-1.5">
                <span className="text-slate-500">Bursary Processing Unit</span>
                <span className="font-semibold text-indigo-700">{staff.bursaryUnit || 'General'}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Remuneration & Payroll Structure */}
        <Card>
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-900">
              <CreditCard className="w-4 h-4 text-blue-600" /> Remuneration & Payroll Structure
            </CardTitle>
            <CardDescription className="text-xs">Federal salary scale classification and step increment</CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-3 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Salary Group</span>
              <Badge className="font-mono font-bold bg-blue-100 text-blue-800 border-blue-200 text-[11px]">
                {staff.salaryGroup || 'MAIN CAMPUS'}
              </Badge>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Grade / Step</span>
              <span className="font-semibold text-slate-900">GL {staff.grade} (Step {staff.step})</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Bank Name</span>
              <span className="font-medium text-slate-900">{staff.bankName || '—'}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">Account Number</span>
              <span className="font-mono font-semibold text-slate-900">{staff.accountNo || '—'}</span>
            </div>
          </CardContent>
        </Card>

        {/* Security & Account Lifecycle Card */}
        <Card>
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-900">
              <ShieldCheck className="w-4 h-4 text-purple-600" /> Security, Governance & Status
            </CardTitle>
            <CardDescription className="text-xs">Account lifecycle and administrative timestamps</CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-3 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Current Account Status</span>
              <Badge
                className={`text-[10px] uppercase font-bold ${
                  isStaffActive
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    : 'bg-red-100 text-red-800 border-red-200'
                }`}
              >
                {staff.status?.toUpperCase() || 'ACTIVE'}
              </Badge>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Password Change Enforced</span>
              <span className={`font-semibold ${staff.mustChangePassword ? 'text-amber-600' : 'text-slate-700'}`}>
                {staff.mustChangePassword ? 'Yes (Pending change)' : 'No (Password active)'}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-50">
              <span className="text-slate-500">Profile Created</span>
              <span className="font-mono text-slate-600">
                {staff.createdAt ? new Date(staff.createdAt).toLocaleString() : 'System Seed'}
              </span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">Last Modified</span>
              <span className="font-mono text-slate-600">
                {staff.updatedAt ? new Date(staff.updatedAt).toLocaleString() : '—'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Edit Staff Information Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="w-[95vw] sm:w-[85vw] md:w-[70vw] lg:w-[40vw] sm:max-w-none max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Staff Member Information</DialogTitle>
            <DialogDescription>
              Update institutional credentials, departmental assignment, remuneration, and account status.
            </DialogDescription>
          </DialogHeader>

          {editError && (
            <Alert variant="destructive">
              <AlertCircle className="w-4 h-4" />
              <AlertDescription>{editError}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleEditSubmit} className="space-y-4 py-2 text-xs">
            {/* Section 1: Personal Details */}
            <div>
              <h3 className="font-bold text-slate-900 border-b border-slate-200 pb-1 mb-2.5">1. Personal Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <Label htmlFor="edit-title" className="text-xs">Title *</Label>
                  <Select
                    value={editForm.title}
                    onValueChange={(v) => setEditForm({ ...editForm, title: v as StaffTitle })}
                  >
                    <SelectTrigger id="edit-title"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['PROF.', 'DR.', 'MR.', 'MRS.', 'MISS.', 'MS.', 'ENGR.', 'PHARM.'].map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-3">
                  <Label htmlFor="edit-staffName" className="text-xs">Staff Name (Full Name) *</Label>
                  <Input
                    id="edit-staffName"
                    value={editForm.staffName}
                    onChange={(e) => setEditForm({ ...editForm, staffName: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
                <div>
                  <Label htmlFor="edit-email" className="text-xs">Institutional Email *</Label>
                  <Input
                    id="edit-email"
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit-phone" className="text-xs">Phone Number *</Label>
                  <Input
                    id="edit-phone"
                    value={editForm.phoneNumber}
                    onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit-sex" className="text-xs">Sex</Label>
                  <Select value={editForm.sex} onValueChange={(v) => setEditForm({ ...editForm, sex: v })}>
                    <SelectTrigger id="edit-sex"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Section 2: Institutional Placement */}
            <div>
              <h3 className="font-bold text-slate-900 border-b border-slate-200 pb-1 mb-2.5">2. Institutional Placement & Role</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="edit-orgUnit" className="text-xs">Department / Unit *</Label>
                  <Select
                    value={editForm.orgUnitId}
                    onValueChange={(v) => setEditForm({ ...editForm, orgUnitId: v })}
                  >
                    <SelectTrigger id="edit-orgUnit"><SelectValue placeholder="Select Unit" /></SelectTrigger>
                    <SelectContent>
                      {orgUnits.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.name} ({u.code} - Centre: {u.centreCode})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-designation" className="text-xs">Official Designation *</Label>
                  <Input
                    id="edit-designation"
                    value={editForm.designation}
                    onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
                <div>
                  <Label htmlFor="edit-role" className="text-xs">Access Role *</Label>
                  <Select
                    value={editForm.role}
                    onValueChange={(v) => setEditForm({ ...editForm, role: v as UserRole })}
                  >
                    <SelectTrigger id="edit-role"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="staff">Staff (Form Submitter)</SelectItem>
                      <SelectItem value="bursary">Bursary Processing Officer</SelectItem>
                      <SelectItem value="superadmin">Superadmin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {editForm.role === 'bursary' && (
                  <div>
                    <Label htmlFor="edit-bursaryUnit" className="text-xs">Bursary Unit *</Label>
                    <Select
                      value={editForm.bursaryUnit}
                      onValueChange={(v) => setEditForm({ ...editForm, bursaryUnit: v as BursaryUnit })}
                    >
                      <SelectTrigger id="edit-bursaryUnit"><SelectValue placeholder="Select Unit" /></SelectTrigger>
                      <SelectContent>
                        {['Audit', 'Expenditure', 'Treasury', 'Advances', 'Final Accounts'].map((b) => (
                          <SelectItem key={b} value={b}>{b}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div>
                  <Label htmlFor="edit-status" className="text-xs">Account Status *</Label>
                  <Select
                    value={editForm.status}
                    onValueChange={(v) => setEditForm({ ...editForm, status: v as EntityStatus })}
                  >
                    <SelectTrigger id="edit-status"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                      <SelectItem value="INACTIVE">INACTIVE</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Section 3: Remuneration Structure */}
            <div>
              <h3 className="font-bold text-slate-900 border-b border-slate-200 pb-1 mb-2.5">3. Remuneration & Bank Details</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <Label htmlFor="edit-grade" className="text-xs">Grade *</Label>
                  <Input
                    id="edit-grade"
                    value={editForm.grade}
                    onChange={(e) => setEditForm({ ...editForm, grade: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit-step" className="text-xs">Step *</Label>
                  <Input
                    id="edit-step"
                    value={editForm.step}
                    onChange={(e) => setEditForm({ ...editForm, step: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="edit-bankName" className="text-xs">Bank Name</Label>
                  <Input
                    id="edit-bankName"
                    value={editForm.bankName}
                    onChange={(e) => setEditForm({ ...editForm, bankName: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-accountNo" className="text-xs">Account Number</Label>
                  <Input
                    id="edit-accountNo"
                    maxLength={10}
                    value={editForm.accountNo}
                    onChange={(e) => setEditForm({ ...editForm, accountNo: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <DialogFooter className="pt-3 border-t border-slate-100">
              <Button variant="outline" type="button" onClick={() => setIsEditOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={editLoading} className="bg-indigo-600 hover:bg-indigo-700">
                {editLoading ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : 'Save Changes'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Status Toggle Confirmation Modal */}
      <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {isStaffActive ? 'Deactivate Staff Account?' : 'Activate Staff Account?'}
            </DialogTitle>
            <DialogDescription>
              {isStaffActive
                ? `Deactivating ${staff.fullName} (${staff.staffId}) will prevent them from signing in or submitting institutional digital forms. Their account status will be set to INACTIVE.`
                : `Activating ${staff.fullName} (${staff.staffId}) will restore their ability to sign in and submit digital forms. Their status will be set to ACTIVE.`}
            </DialogDescription>
          </DialogHeader>

          {statusError && (
            <Alert variant="destructive">
              <AlertCircle className="w-4 h-4" />
              <AlertDescription>{statusError}</AlertDescription>
            </Alert>
          )}

          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setIsStatusDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleToggleStatus}
              disabled={statusLoading}
              className={isStaffActive ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}
            >
              {statusLoading ? (
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
              ) : isStaffActive ? (
                'Confirm Deactivation'
              ) : (
                'Confirm Activation'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Password Reset Modal */}
      <Dialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Staff Password</DialogTitle>
            <DialogDescription>
              Set a temporary password for {staff.fullName} ({staff.staffId}). They will be required to change it upon next sign in.
            </DialogDescription>
          </DialogHeader>

          {resetError && (
            <Alert variant="destructive">
              <AlertCircle className="w-4 h-4" />
              <AlertDescription>{resetError}</AlertDescription>
            </Alert>
          )}

          {resetSuccess && (
            <Alert className="bg-emerald-50 border-emerald-200 text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <AlertDescription>{resetSuccess}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handlePasswordReset} className="space-y-3 py-2 text-xs">
            <div>
              <Label htmlFor="tempPassword">Temporary Password (minimum 8 characters) *</Label>
              <Input
                id="tempPassword"
                value={resetPassword}
                onChange={(e) => setResetPassword(e.target.value)}
                required
                minLength={8}
                className="font-mono text-sm"
              />
              <p className="text-[11px] text-slate-500 mt-1">Default suggested: Staff@1234</p>
            </div>

            <DialogFooter className="pt-2">
              <Button variant="outline" type="button" onClick={() => setIsResetDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={resetLoading} className="bg-amber-600 hover:bg-amber-700 text-white">
                {resetLoading ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : 'Reset Password'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

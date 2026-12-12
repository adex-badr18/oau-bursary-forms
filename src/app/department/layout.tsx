'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { LogoutConfirmationDialog } from '@/components/shared/LogoutConfirmationDialog';
import {
  FileText,
  List,
  LogOut,
  User,
  ChevronLeft,
  ChevronRight,
  Menu,
} from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

export default function DepartmentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout('/');
    } finally {
      setIsLoggingOut(false);
      setShowLogoutConfirm(false);
    }
  };

  const navItems = [
    { path: '/department/dashboard', label: 'Available Forms', icon: FileText },
    { path: '/department/submissions', label: 'My Submissions', icon: List },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white text-slate-800 select-none">
      <div className={`p-3 border-b border-slate-200 shrink-0 flex items-center ${collapsed ? 'flex-col gap-2' : 'justify-between'}`}>
        {!collapsed ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/oau-crest.png"
              alt="OAU Crest"
              className="w-8 h-auto object-contain shrink-0"
            />
            <div className="min-w-0">
              <h1 className="text-sm font-bold tracking-tight text-slate-900 leading-tight">Staff Portal</h1>
              <p className="text-[11px] text-slate-500 truncate">Obafemi Awolowo Univ.</p>
            </div>
          </div>
        ) : (
          <img
            src="/favicon/favicon-32x32.png"
            alt="OAU Favicon"
            className="w-7 h-7 object-contain"
            title="OAU Department Portal"
          />
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="hidden md:flex text-slate-400 hover:text-slate-700 hover:bg-slate-100 h-7 w-7"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </Button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.path ||
            (item.path === '/department/dashboard' && pathname.startsWith('/department/forms'));

          return (
            <Link
              key={item.path}
              href={item.path}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              } ${collapsed ? 'justify-center px-2' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200 shrink-0">
        <div className={`flex items-center gap-3 px-2 py-2 mb-2 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <User className="w-4 h-4" />
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-900 truncate">{user?.name || 'Staff'}</p>
              <p className="text-[11px] text-slate-500 truncate">{user?.department || user?.email || 'Department Staff'}</p>
            </div>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowLogoutConfirm(true)}
          className={`w-full border-slate-200 hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-slate-700 ${
            collapsed ? 'px-0 justify-center' : ''
          }`}
          title="Sign Out"
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && <span className="ml-2">Sign Out</span>}
        </Button>
      </div>
    </div>
  );

  return (
    <ProtectedRoute allowedRoles={['department', 'staff', 'bursary', 'superadmin']}>
      <div className="fixed inset-0 w-full flex overflow-hidden bg-slate-50 print:static print:inset-auto print:h-auto print:overflow-visible print:bg-white">
        {/* Desktop Sidebar: full viewport height, never scrolls with page */}
        <aside
          className={`hidden md:flex flex-col shrink-0 h-full border-r border-slate-200 bg-white transition-all duration-300 overflow-hidden print:hidden no-print ${
            collapsed ? 'w-16' : 'w-64'
          }`}
        >
          {sidebarContent}
        </aside>

        {/* Main Viewport Container */}
        <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden print:h-auto print:overflow-visible">
          <header className="md:hidden shrink-0 bg-white border-b border-slate-200 p-4 flex items-center justify-between print:hidden no-print">
            <div className="flex items-center gap-3">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-slate-700 hover:bg-slate-100">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-72 bg-white">
                  {sidebarContent}
                </SheetContent>
              </Sheet>
              <div className="flex items-center gap-2">
                <img src="/oau-crest.png" alt="OAU Crest" className="w-6 h-auto object-contain" />
                <span className="font-semibold text-sm text-slate-900">OAU Department Portal</span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowLogoutConfirm(true)}
              className="text-xs text-slate-500 hover:text-red-600"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </header>

          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 print:p-0 print:overflow-visible">
            <div className="w-full 2xl:max-w-7xl 2xl:mx-auto print:max-w-none print:w-full">{children}</div>
          </main>
        </div>
      </div>

      <LogoutConfirmationDialog
        open={showLogoutConfirm}
        onOpenChange={setShowLogoutConfirm}
        onConfirm={handleConfirmLogout}
        isLoading={isLoggingOut}
      />
    </ProtectedRoute>
  );
}

"use client";

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { getGreeting } from '@/lib/types';
import { 
  LogOut, 
  ShieldCheck, 
  User, 
  Users, 
  ClipboardList, 
  Building2, 
  Home,
  Scan,
  FileText
} from 'lucide-react';
import Link from 'next/link';

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push('/');
    }
  }, [user, router]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const getRoleIcon = () => {
    switch (user.role) {
      case 'student': return <User className="w-5 h-5" />;
      case 'advisor': return <Users className="w-5 h-5" />;
      case 'hod': return <Building2 className="w-5 h-5" />;
      case 'warden': 
      case 'deputy_warden': return <Home className="w-5 h-5" />;
      case 'principal': return <ClipboardList className="w-5 h-5" />;
      case 'security': return <Scan className="w-5 h-5" />;
      default: return <User className="w-5 h-5" />;
    }
  };

  const getRoleName = () => {
    switch (user.role) {
      case 'student': return 'Student';
      case 'advisor': return 'Advisor';
      case 'hod': return 'Head of Department';
      case 'warden': return 'Warden';
      case 'deputy_warden': return 'Deputy Warden';
      case 'principal': return 'Principal';
      case 'security': return 'Security';
      default: return user.role;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-card">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/dashboard" className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary text-primary-foreground">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg font-semibold text-foreground">Gate Pass System</h1>
                <p className="text-xs text-muted-foreground">College Management</p>
              </div>
            </Link>

            {/* User Info & Logout */}
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-3 px-4 py-2 rounded-lg bg-muted">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground">
                  {getRoleIcon()}
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{getRoleName()}</p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleLogout}
                className="gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Greeting Banner */}
      <div className="bg-primary text-primary-foreground py-3">
        <div className="container mx-auto px-4">
          <p className="text-sm text-center font-medium">
            {getGreeting(user.name.split(' ')[0])}
          </p>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-4 mt-auto">
        <div className="container mx-auto px-4">
          <p className="text-center text-sm text-muted-foreground">
            College Gate Pass System - Secure & Efficient Pass Management
          </p>
        </div>
      </footer>
    </div>
  );
}

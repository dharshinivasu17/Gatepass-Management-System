"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Link from 'next/link';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { UserRole, Department, Year, HostelType } from '@/lib/types';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    rollNo: '',
    name: '',
    password: '',
    confirmPassword: '',
    role: '' as UserRole,
    department: '' as Department,
    year: '' as Year,
    hostel: '' as HostelType,
    roomNo: '',
    parentPhone: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const result = register({
        rollNo: formData.rollNo,
        name: formData.name,
        password: formData.password,
        role: formData.role,
        department: formData.department || undefined,
        year: formData.year || undefined,
        hostel: formData.hostel || undefined,
        roomNo: formData.roomNo || undefined,
        parentPhone: formData.parentPhone || undefined,
      });

      if (result) {
        setSuccess(true);
        setTimeout(() => router.push('/'), 2000);
      } else {
        setError('Roll Number already exists');
      }
      setIsLoading(false);
    }, 500);
  };

  const isStudent = formData.role === 'student';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 py-8">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-1 bg-primary" />
      </div>

      <div className="w-full max-w-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary text-primary-foreground mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Create Account
          </h1>
          <p className="text-muted-foreground">
            Register to access the Gate Pass System
          </p>
        </div>

        <Card className="border-border shadow-lg">
          <CardHeader>
            <CardTitle>Registration Form</CardTitle>
            <CardDescription>
              Fill in your details to create an account
            </CardDescription>
          </CardHeader>
          <CardContent>
            {success ? (
              <div className="p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-[#22CFCD] mx-auto mb-4 flex items-center justify-center">
                  <svg className="w-8 h-8 text-[#1C1C1C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2">Registration Successful!</h3>
                <p className="text-muted-foreground">Redirecting to login...</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="rollNo">Roll Number / ID *</Label>
                    <Input
                      id="rollNo"
                      placeholder="e.g., STU001"
                      value={formData.rollNo}
                      onChange={(e) => setFormData(prev => ({ ...prev, rollNo: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">Role *</Label>
                  <Select
                    value={formData.role}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, role: value as UserRole }))}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select your role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">Student</SelectItem>
                      <SelectItem value="advisor">Advisor</SelectItem>
                      <SelectItem value="hod">HOD</SelectItem>
                      <SelectItem value="warden">Warden</SelectItem>
                      <SelectItem value="deputy_warden">Deputy Warden</SelectItem>
                      <SelectItem value="principal">Principal</SelectItem>
                      <SelectItem value="security">Security</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {isStudent && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="department">Department *</Label>
                        <Select
                          value={formData.department}
                          onValueChange={(value) => setFormData(prev => ({ ...prev, department: value as Department }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select department" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="CSE">CSE</SelectItem>
                            <SelectItem value="CCE">CCE</SelectItem>
                            <SelectItem value="AIML">AIML</SelectItem>
                            <SelectItem value="AIDS">AIDS</SelectItem>
                            <SelectItem value="MECH">MECH</SelectItem>
                            <SelectItem value="CIVIL">CIVIL</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="year">Year *</Label>
                        <Select
                          value={formData.year}
                          onValueChange={(value) => setFormData(prev => ({ ...prev, year: value as Year }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select year" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1st">1st Year</SelectItem>
                            <SelectItem value="2nd">2nd Year</SelectItem>
                            <SelectItem value="3rd">3rd Year</SelectItem>
                            <SelectItem value="4th">4th Year</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="hostel">Hostel / Day Scholar *</Label>
                        <Select
                          value={formData.hostel}
                          onValueChange={(value) => setFormData(prev => ({ ...prev, hostel: value as HostelType }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select hostel" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="G">Girls Hostel (G)</SelectItem>
                            <SelectItem value="BH1">Boys Hostel 1 (BH1)</SelectItem>
                            <SelectItem value="BH2">Boys Hostel 2 (BH2)</SelectItem>
                            <SelectItem value="BH3">Boys Hostel 3 (BH3)</SelectItem>
                            <SelectItem value="dayscholar">Day Scholar</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {formData.hostel && formData.hostel !== 'dayscholar' && (
                        <div className="space-y-2">
                          <Label htmlFor="roomNo">Room Number *</Label>
                          <Input
                            id="roomNo"
                            placeholder="e.g., 101"
                            value={formData.roomNo}
                            onChange={(e) => setFormData(prev => ({ ...prev, roomNo: e.target.value }))}
                          />
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="parentPhone">Parent Phone Number *</Label>
                      <Input
                        id="parentPhone"
                        type="tel"
                        placeholder="Enter parent's phone number"
                        value={formData.parentPhone}
                        onChange={(e) => setFormData(prev => ({ ...prev, parentPhone: e.target.value }))}
                      />
                    </div>
                  </>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="password">Password *</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Min 6 characters"
                      value={formData.password}
                      onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm Password *</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="Re-enter password"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20">
                    <p className="text-sm text-destructive text-center">{error}</p>
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={isLoading || !formData.role}
                >
                  {isLoading ? 'Creating Account...' : 'Create Account'}
                </Button>
              </form>
            )}

            <div className="mt-6 text-center">
              <Link 
                href="/" 
                className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Login
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

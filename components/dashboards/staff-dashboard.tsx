"use client";

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { GatePass, getStatusText, getStatusColor, Department, Year, HostelType } from '@/lib/types';
import { 
  CheckCircle2, 
  XCircle, 
  Clock,
  User,
  MapPin,
  Calendar,
  Phone,
  Building2,
  Home,
  AlertTriangle,
  FileText,
  Filter
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function StaffDashboard() {
  const { user, gatePasses, approvePass, rejectPass, getPassesForRole } = useAuth();
  const [selectedPass, setSelectedPass] = useState<GatePass | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [filterDept, setFilterDept] = useState<string>('all');
  const [filterYear, setFilterYear] = useState<string>('all');
  const [filterHostel, setFilterHostel] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const pendingPasses = getPassesForRole().filter(p => {
    // Filter by status based on role
    let matchesRole = false;
    switch (user?.role) {
      case 'advisor':
        matchesRole = p.status === 'pending_advisor';
        break;
      case 'hod':
        matchesRole = p.status === 'pending_hod';
        break;
      case 'principal':
        matchesRole = p.status === 'pending_principal';
        break;
      case 'warden':
      case 'deputy_warden':
        matchesRole = p.status === `pending_${user.role}` || p.status === 'approved';
        break;
      default:
        matchesRole = true;
    }

    // Apply filters
    const matchesDept = filterDept === 'all' || p.student.department === filterDept;
    const matchesYear = filterYear === 'all' || p.student.year === filterYear;
    const matchesHostel = filterHostel === 'all' || p.student.hostel === filterHostel;
    const matchesSearch = searchTerm === '' || 
      p.student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.student.rollNo.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesRole && matchesDept && matchesYear && matchesHostel && matchesSearch;
  });

  const handleApprove = (pass: GatePass) => {
    approvePass(pass.id);
    setSelectedPass(null);
  };

  const handleReject = () => {
    if (selectedPass && rejectReason) {
      rejectPass(selectedPass.id, rejectReason);
      setSelectedPass(null);
      setRejectReason('');
      setShowRejectDialog(false);
    }
  };

  const getRoleTitle = () => {
    switch (user?.role) {
      case 'advisor': return 'Advisor Dashboard';
      case 'hod': return 'HOD Dashboard';
      case 'principal': return 'Principal Dashboard';
      case 'warden': return 'Warden Dashboard';
      case 'deputy_warden': return 'Deputy Warden Dashboard';
      default: return 'Staff Dashboard';
    }
  };

  const getRoleDescription = () => {
    switch (user?.role) {
      case 'advisor': return 'Review and approve student gate pass requests';
      case 'hod': return 'Approve passes forwarded by advisors';
      case 'principal': return 'Final approval for all departments';
      case 'warden': return 'Manage hostel student passes and view reports';
      case 'deputy_warden': return 'Override powers and final hostel approval';
      default: return 'Manage gate pass requests';
    }
  };

  const needsPendingAction = (pass: GatePass) => {
    return pass.status === `pending_${user?.role}`;
  };

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">{getRoleTitle()}</h2>
        <p className="text-muted-foreground">{getRoleDescription()}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-[#F59E0B]/10">
                <Clock className="w-6 h-6 text-[#F59E0B]" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {pendingPasses.filter(p => needsPendingAction(p)).length}
                </p>
                <p className="text-sm text-muted-foreground">Pending Review</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-[#FF4444]/10">
                <AlertTriangle className="w-6 h-6 text-[#FF4444]" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {pendingPasses.filter(p => p.passType === 'emergency' && needsPendingAction(p)).length}
                </p>
                <p className="text-sm text-muted-foreground">Emergency</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-[#22CFCD]/10">
                <CheckCircle2 className="w-6 h-6 text-[#22CFCD]" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {gatePasses.filter(p => 
                    p.approvals.some(a => a.userId === user?.id && a.status === 'approved')
                  ).length}
                </p>
                <p className="text-sm text-muted-foreground">Approved Today</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Filters:</span>
            </div>
            <Input
              placeholder="Search by name or roll no..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64"
            />
            <Select value={filterDept} onValueChange={setFilterDept}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Depts</SelectItem>
                <SelectItem value="CSE">CSE</SelectItem>
                <SelectItem value="CCE">CCE</SelectItem>
                <SelectItem value="AIML">AIML</SelectItem>
                <SelectItem value="AIDS">AIDS</SelectItem>
                <SelectItem value="MECH">MECH</SelectItem>
                <SelectItem value="CIVIL">CIVIL</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterYear} onValueChange={setFilterYear}>
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                <SelectItem value="1st">1st Year</SelectItem>
                <SelectItem value="2nd">2nd Year</SelectItem>
                <SelectItem value="3rd">3rd Year</SelectItem>
                <SelectItem value="4th">4th Year</SelectItem>
              </SelectContent>
            </Select>
            {(user?.role === 'warden' || user?.role === 'deputy_warden') && (
              <Select value={filterHostel} onValueChange={setFilterHostel}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Hostel" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Hostels</SelectItem>
                  <SelectItem value="G">Girls (G)</SelectItem>
                  <SelectItem value="BH1">Boys (BH1)</SelectItem>
                  <SelectItem value="BH2">Boys (BH2)</SelectItem>
                  <SelectItem value="BH3">Boys (BH3)</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Pending Requests */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Pending Requests
          </CardTitle>
          <CardDescription>
            {pendingPasses.filter(p => needsPendingAction(p)).length} requests awaiting your review
          </CardDescription>
        </CardHeader>
        <CardContent>
          {pendingPasses.filter(p => needsPendingAction(p)).length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No pending requests</p>
              <p className="text-sm">All caught up!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingPasses
                .filter(p => needsPendingAction(p))
                .sort((a, b) => {
                  // Emergency passes first
                  if (a.passType === 'emergency' && b.passType !== 'emergency') return -1;
                  if (b.passType === 'emergency' && a.passType !== 'emergency') return 1;
                  return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                })
                .map((pass) => (
                  <div 
                    key={pass.id} 
                    className={`p-4 rounded-lg border ${
                      pass.passType === 'emergency' 
                        ? 'border-[#FF4444] bg-[#FF4444]/5' 
                        : 'border-border bg-card'
                    } hover:bg-muted/50 transition-colors`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-3 flex-1">
                        {/* Student Info */}
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={pass.passType === 'emergency' ? 'destructive' : 'secondary'}>
                            {pass.passType === 'emergency' ? 'EMERGENCY' : 'Casual'}
                          </Badge>
                          <Badge className={getStatusColor(pass.status)}>
                            {getStatusText(pass.status)}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="flex items-center gap-2 text-sm">
                            <User className="w-4 h-4 text-muted-foreground" />
                            <span className="font-medium">{pass.student.name}</span>
                            <span className="text-muted-foreground">({pass.student.rollNo})</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Building2 className="w-4 h-4 text-muted-foreground" />
                            <span>{pass.student.department} - {pass.student.year}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Home className="w-4 h-4 text-muted-foreground" />
                            <span>
                              {pass.student.hostel === 'dayscholar' 
                                ? 'Day Scholar' 
                                : `${pass.student.hostel} - Room ${pass.student.roomNo}`}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="w-4 h-4 text-muted-foreground" />
                            <span>{pass.student.parentPhone}</span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-border">
                          <p className="font-medium">{pass.purpose}</p>
                          <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              <span>{pass.native}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              <span>
                                {new Date(pass.outDateTime).toLocaleDateString()} - {new Date(pass.inDateTime).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Approval History */}
                        {pass.approvals.length > 0 && (
                          <div className="pt-2 text-sm">
                            <span className="text-muted-foreground">Previous approvals: </span>
                            {pass.approvals.map((a, i) => (
                              <span key={i} className="text-[#22CFCD]">
                                {a.role.replace('_', ' ')}
                                {i < pass.approvals.length - 1 ? ' → ' : ''}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col gap-2">
                        <Button 
                          size="sm" 
                          className="bg-[#22CFCD] hover:bg-[#22CFCD]/90 text-[#1C1C1C] gap-2"
                          onClick={() => handleApprove(pass)}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Approve
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          className="text-[#FF4444] border-[#FF4444] hover:bg-[#FF4444]/10 gap-2"
                          onClick={() => {
                            setSelectedPass(pass);
                            setShowRejectDialog(true);
                          }}
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Approved Passes (for Warden/Deputy Warden) */}
      {(user?.role === 'warden' || user?.role === 'deputy_warden') && (
        <Card>
          <CardHeader>
            <CardTitle>Students Currently Out</CardTitle>
            <CardDescription>Students with approved passes who are outside campus</CardDescription>
          </CardHeader>
          <CardContent>
            {gatePasses.filter(p => p.status === 'approved' && !p.scannedIn).length === 0 ? (
              <p className="text-center py-4 text-muted-foreground">No students currently out</p>
            ) : (
              <div className="space-y-2">
                {gatePasses
                  .filter(p => p.status === 'approved' && !p.scannedIn)
                  .map((pass) => (
                    <div key={pass.id} className="flex items-center justify-between p-3 rounded-lg bg-muted">
                      <div>
                        <p className="font-medium">{pass.student.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {pass.student.hostel} - {pass.native}
                        </p>
                      </div>
                      <Badge className="bg-[#22CFCD] text-[#1C1C1C]">
                        {pass.scannedOut ? 'Out' : 'Approved'}
                      </Badge>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Gate Pass Request</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this request.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <p className="text-sm font-medium">Student: {selectedPass?.student.name}</p>
              <p className="text-sm text-muted-foreground">Purpose: {selectedPass?.purpose}</p>
            </div>
            <Textarea
              placeholder="Enter reason for rejection..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleReject}
              disabled={!rejectReason}
            >
              Reject Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

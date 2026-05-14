"use client";

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Badge } from '@/components/ui/badge';
import { PassType, getStatusText, getStatusColor } from '@/lib/types';
import { 
  Plus, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  FileText,
  QrCode,
  AlertTriangle
} from 'lucide-react';

export function StudentDashboard() {
  const { user, gatePasses, createGatePass, getPassesForRole } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    purpose: '',
    native: '',
    outDateTime: '',
    inDateTime: '',
    passType: 'casual' as PassType,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const myPasses = getPassesForRole();
  const pendingPasses = myPasses.filter(p => p.status !== 'approved' && p.status !== 'rejected');
  const approvedPasses = myPasses.filter(p => p.status === 'approved');
  const rejectedPasses = myPasses.filter(p => p.status === 'rejected');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      createGatePass(formData);
      setFormData({
        purpose: '',
        native: '',
        outDateTime: '',
        inDateTime: '',
        passType: 'casual',
      });
      setShowForm(false);
      setIsSubmitting(false);
    }, 500);
  };

  return (
    <div className="space-y-6">
      {/* Student Info Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Roll No:</span>
              <span className="font-medium">{user?.rollNo}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Department:</span>
              <span className="font-medium">{user?.department}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Year:</span>
              <span className="font-medium">{user?.year}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Hostel:</span>
              <span className="font-medium">
                {user?.hostel === 'dayscholar' ? 'Day Scholar' : user?.hostel}
              </span>
            </div>
            {user?.hostel !== 'dayscholar' && (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Room:</span>
                <span className="font-medium">{user?.roomNo}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-[#F59E0B]/10">
                <Clock className="w-6 h-6 text-[#F59E0B]" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingPasses.length}</p>
                <p className="text-sm text-muted-foreground">Pending</p>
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
                <p className="text-2xl font-bold">{approvedPasses.length}</p>
                <p className="text-sm text-muted-foreground">Approved</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-[#FF4444]/10">
                <XCircle className="w-6 h-6 text-[#FF4444]" />
              </div>
              <div>
                <p className="text-2xl font-bold">{rejectedPasses.length}</p>
                <p className="text-sm text-muted-foreground">Rejected</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* New Pass Request Button */}
      {!showForm && (
        <Button 
          onClick={() => setShowForm(true)} 
          className="w-full sm:w-auto gap-2"
        >
          <Plus className="w-4 h-4" />
          Request New Gate Pass
        </Button>
      )}

      {/* Gate Pass Request Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              New Gate Pass Request
            </CardTitle>
            <CardDescription>
              Fill in the details for your leave request
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  Pass Type <span className="text-destructive">*</span>
                  <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
                </Label>
                <RadioGroup
                  value={formData.passType}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, passType: value as PassType }))}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="casual" id="casual" />
                    <Label htmlFor="casual" className="cursor-pointer">
                      Casual Leave
                      <span className="text-xs text-muted-foreground ml-1">(30min/step)</span>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="emergency" id="emergency" />
                    <Label htmlFor="emergency" className="cursor-pointer">
                      Emergency
                      <span className="text-xs text-muted-foreground ml-1">(10min/step)</span>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label htmlFor="purpose">Purpose of Leave *</Label>
                <Textarea
                  id="purpose"
                  placeholder="Enter the purpose of your leave"
                  value={formData.purpose}
                  onChange={(e) => setFormData(prev => ({ ...prev, purpose: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="native">Destination / Native Place *</Label>
                <Input
                  id="native"
                  placeholder="Enter your destination"
                  value={formData.native}
                  onChange={(e) => setFormData(prev => ({ ...prev, native: e.target.value }))}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="outDateTime">Out Date & Time *</Label>
                  <Input
                    id="outDateTime"
                    type="datetime-local"
                    value={formData.outDateTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, outDateTime: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="inDateTime">Expected Return Date & Time *</Label>
                  <Input
                    id="inDateTime"
                    type="datetime-local"
                    value={formData.inDateTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, inDateTime: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Submit Request'}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* My Gate Passes */}
      <Card>
        <CardHeader>
          <CardTitle>My Gate Passes</CardTitle>
          <CardDescription>View status of all your gate pass requests</CardDescription>
        </CardHeader>
        <CardContent>
          {myPasses.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No gate pass requests yet</p>
              <p className="text-sm">Click the button above to request a new pass</p>
            </div>
          ) : (
            <div className="space-y-4">
              {myPasses.map((pass) => (
                <div 
                  key={pass.id} 
                  className="p-4 rounded-lg border border-border bg-card hover:bg-muted/50 transition-colors"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={pass.passType === 'emergency' ? 'destructive' : 'secondary'}>
                          {pass.passType === 'emergency' ? 'Emergency' : 'Casual'}
                        </Badge>
                        <Badge className={getStatusColor(pass.status)}>
                          {getStatusText(pass.status)}
                        </Badge>
                      </div>
                      <p className="font-medium">{pass.purpose}</p>
                      <p className="text-sm text-muted-foreground">
                        Destination: {pass.native}
                      </p>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <span>Out: {new Date(pass.outDateTime).toLocaleString()}</span>
                        <span>In: {new Date(pass.inDateTime).toLocaleString()}</span>
                      </div>
                    </div>

                    {pass.status === 'approved' && pass.qrCode && (
                      <div className="flex flex-col items-center gap-2">
                        <div className="p-3 bg-muted rounded-lg">
                          <QrCode className="w-16 h-16" />
                        </div>
                        <p className="text-xs text-muted-foreground">Show at Gate</p>
                      </div>
                    )}
                  </div>

                  {/* Approval Timeline */}
                  {pass.approvals.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-border">
                      <p className="text-sm font-medium mb-2">Approval History</p>
                      <div className="space-y-2">
                        {pass.approvals.map((approval, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-sm">
                            {approval.status === 'approved' ? (
                              <CheckCircle2 className="w-4 h-4 text-[#22CFCD]" />
                            ) : (
                              <XCircle className="w-4 h-4 text-[#FF4444]" />
                            )}
                            <span className="capitalize">{approval.role.replace('_', ' ')}</span>
                            <span className="text-muted-foreground">-</span>
                            <span>{approval.userName}</span>
                            <span className="text-muted-foreground text-xs">
                              {new Date(approval.timestamp).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

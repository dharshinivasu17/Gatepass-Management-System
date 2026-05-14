"use client";

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { GatePass } from '@/lib/types';
import { 
  QrCode, 
  Scan, 
  User, 
  Clock, 
  LogIn, 
  LogOut,
  CheckCircle2,
  AlertTriangle,
  Search,
  History
} from 'lucide-react';

export function SecurityDashboard() {
  const { gatePasses, scanLogs, scanPass } = useAuth();
  const [scanInput, setScanInput] = useState('');
  const [scannedPass, setScannedPass] = useState<GatePass | null>(null);
  const [scanMessage, setScanMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const approvedPasses = gatePasses.filter(p => p.status === 'approved');
  const studentsOut = approvedPasses.filter(p => p.scannedOut && !p.scannedIn);
  const todayLogs = scanLogs.filter(log => {
    const today = new Date().toDateString();
    return new Date(log.timestamp).toDateString() === today;
  });

  const handleScan = () => {
    setScanMessage(null);
    setScannedPass(null);

    // Find pass by QR code or pass ID
    const pass = gatePasses.find(p => 
      p.qrCode === scanInput || 
      p.id === scanInput ||
      p.qrCode?.includes(scanInput)
    );

    if (!pass) {
      setScanMessage({ type: 'error', text: 'Invalid QR Code or Pass ID' });
      return;
    }

    if (pass.status !== 'approved') {
      setScanMessage({ type: 'error', text: 'This pass is not approved' });
      return;
    }

    setScannedPass(pass);
  };

  const handleLogEntry = (type: 'out' | 'in') => {
    if (!scannedPass) return;

    const log = scanPass(scannedPass.id, type);
    if (log) {
      setScanMessage({ 
        type: 'success', 
        text: `Student ${type === 'out' ? 'exit' : 'entry'} logged successfully!` 
      });
      setScanInput('');
      setTimeout(() => {
        setScannedPass(null);
        setScanMessage(null);
      }, 3000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">Security Dashboard</h2>
        <p className="text-muted-foreground">Scan QR codes and manage gate entry/exit</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-[#22CFCD]/10">
                <CheckCircle2 className="w-6 h-6 text-[#22CFCD]" />
              </div>
              <div>
                <p className="text-2xl font-bold">{approvedPasses.length}</p>
                <p className="text-sm text-muted-foreground">Active Passes</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-[#F59E0B]/10">
                <LogOut className="w-6 h-6 text-[#F59E0B]" />
              </div>
              <div>
                <p className="text-2xl font-bold">{studentsOut.length}</p>
                <p className="text-sm text-muted-foreground">Students Out</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <LogIn className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {todayLogs.filter(l => l.type === 'out').length}
                </p>
                <p className="text-sm text-muted-foreground">Exits Today</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <LogIn className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {todayLogs.filter(l => l.type === 'in').length}
                </p>
                <p className="text-sm text-muted-foreground">Entries Today</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* QR Scanner Section */}
      <Card className="border-2 border-primary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scan className="w-5 h-5" />
            QR Code Scanner
          </CardTitle>
          <CardDescription>
            Enter QR code or Pass ID to verify student
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Enter QR Code or Pass ID (e.g., pass1, pass2)..."
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleScan()}
                  className="pl-10 text-lg h-12"
                />
              </div>
              <Button size="lg" onClick={handleScan} className="gap-2">
                <QrCode className="w-5 h-5" />
                Verify
              </Button>
            </div>

            {/* Scan Message */}
            {scanMessage && (
              <div className={`p-4 rounded-lg flex items-center gap-3 ${
                scanMessage.type === 'success' 
                  ? 'bg-[#22CFCD]/10 text-[#22CFCD] border border-[#22CFCD]' 
                  : 'bg-[#FF4444]/10 text-[#FF4444] border border-[#FF4444]'
              }`}>
                {scanMessage.type === 'success' 
                  ? <CheckCircle2 className="w-5 h-5" />
                  : <AlertTriangle className="w-5 h-5" />
                }
                <span className="font-medium">{scanMessage.text}</span>
              </div>
            )}

            {/* Scanned Pass Details */}
            {scannedPass && (
              <div className="p-6 rounded-lg border-2 border-[#22CFCD] bg-[#22CFCD]/5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center">
                        <User className="w-8 h-8 text-primary-foreground" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold">{scannedPass.student.name}</h3>
                        <p className="text-muted-foreground">{scannedPass.student.rollNo}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Department:</span>
                        <p className="font-medium">{scannedPass.student.department}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Year:</span>
                        <p className="font-medium">{scannedPass.student.year}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Hostel:</span>
                        <p className="font-medium">
                          {scannedPass.student.hostel === 'dayscholar' 
                            ? 'Day Scholar' 
                            : `${scannedPass.student.hostel} - Room ${scannedPass.student.roomNo}`}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Destination:</span>
                        <p className="font-medium">{scannedPass.native}</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t">
                      <p className="text-sm text-muted-foreground">Purpose: {scannedPass.purpose}</p>
                      <div className="flex gap-4 mt-2 text-sm">
                        <span>Out: {new Date(scannedPass.outDateTime).toLocaleString()}</span>
                        <span>Return: {new Date(scannedPass.inDateTime).toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Current Status */}
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">Status:</span>
                      {scannedPass.scannedOut && !scannedPass.scannedIn ? (
                        <Badge className="bg-[#F59E0B] text-[#1C1C1C]">Currently Out</Badge>
                      ) : scannedPass.scannedIn ? (
                        <Badge className="bg-[#22CFCD] text-[#1C1C1C]">Returned</Badge>
                      ) : (
                        <Badge className="bg-[#22CFCD] text-[#1C1C1C]">Pass Valid</Badge>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2">
                    {!scannedPass.scannedOut && (
                      <Button 
                        size="lg"
                        className="bg-[#F59E0B] hover:bg-[#F59E0B]/90 text-[#1C1C1C] gap-2"
                        onClick={() => handleLogEntry('out')}
                      >
                        <LogOut className="w-5 h-5" />
                        Log Exit
                      </Button>
                    )}
                    {scannedPass.scannedOut && !scannedPass.scannedIn && (
                      <Button 
                        size="lg"
                        className="bg-[#22CFCD] hover:bg-[#22CFCD]/90 text-[#1C1C1C] gap-2"
                        onClick={() => handleLogEntry('in')}
                      >
                        <LogIn className="w-5 h-5" />
                        Log Entry
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Students Currently Out */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Students Currently Outside
          </CardTitle>
          <CardDescription>{studentsOut.length} students are currently outside campus</CardDescription>
        </CardHeader>
        <CardContent>
          {studentsOut.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No students currently outside</p>
            </div>
          ) : (
            <div className="space-y-2">
              {studentsOut.map((pass) => (
                <div 
                  key={pass.id} 
                  className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-muted/50"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-[#F59E0B]/10 flex items-center justify-center">
                      <User className="w-5 h-5 text-[#F59E0B]" />
                    </div>
                    <div>
                      <p className="font-medium">{pass.student.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {pass.student.rollNo} | {pass.student.hostel} | Going to: {pass.native}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className="bg-[#F59E0B] text-[#1C1C1C]">Out</Badge>
                    <p className="text-xs text-muted-foreground mt-1">
                      Since: {new Date(pass.scannedOut!).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Scan Logs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Today&apos;s Scan History
          </CardTitle>
          <CardDescription>Recent entry/exit logs</CardDescription>
        </CardHeader>
        <CardContent>
          {todayLogs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No scans recorded today</p>
            </div>
          ) : (
            <div className="space-y-2">
              {todayLogs
                .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                .slice(0, 20)
                .map((log) => (
                  <div 
                    key={log.id} 
                    className="flex items-center justify-between p-3 rounded-lg bg-muted"
                  >
                    <div className="flex items-center gap-3">
                      {log.type === 'out' ? (
                        <LogOut className="w-5 h-5 text-[#F59E0B]" />
                      ) : (
                        <LogIn className="w-5 h-5 text-[#22CFCD]" />
                      )}
                      <div>
                        <p className="font-medium">{log.studentName}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(log.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <Badge variant={log.type === 'out' ? 'secondary' : 'default'}>
                      {log.type === 'out' ? 'Exit' : 'Entry'}
                    </Badge>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

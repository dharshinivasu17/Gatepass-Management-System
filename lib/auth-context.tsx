"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole, Department, Year, HostelType, GatePass, PassStatus, PassType, ScanLog } from './types';

interface AuthContextType {
  user: User | null;
  users: User[];
  gatePasses: GatePass[];
  scanLogs: ScanLog[];
  login: (rollNo: string, password: string) => boolean;
  register: (userData: RegisterData) => boolean;
  logout: () => void;
  createGatePass: (passData: CreatePassData) => GatePass;
  approvePass: (passId: string, comment?: string) => void;
  rejectPass: (passId: string, comment: string) => void;
  scanPass: (passId: string, type: 'out' | 'in') => ScanLog | null;
  getPassesForRole: () => GatePass[];
}

interface RegisterData {
  rollNo: string;
  name: string;
  password: string;
  role: UserRole;
  department?: Department;
  year?: Year;
  hostel?: HostelType;
  roomNo?: string;
  parentPhone?: string;
}

interface CreatePassData {
  purpose: string;
  native: string;
  outDateTime: string;
  inDateTime: string;
  passType: PassType;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Sample users for demo
const sampleUsers: (User & { password: string })[] = [
  { id: '1', rollNo: 'STU001', name: 'John Student', role: 'student', department: 'CSE', year: '2nd', hostel: 'BH1', roomNo: '101', parentPhone: '9876543210', password: 'password' },
  { id: '2', rollNo: 'STU002', name: 'Jane Scholar', role: 'student', department: 'CCE', year: '3rd', hostel: 'G', roomNo: '205', parentPhone: '9876543211', password: 'password' },
  { id: '3', rollNo: 'STU003', name: 'Mike Day', role: 'student', department: 'AIML', year: '1st', hostel: 'dayscholar', parentPhone: '9876543212', password: 'password' },
  { id: '4', rollNo: 'ADV001', name: 'Dr. Sarah Advisor', role: 'advisor', department: 'CSE', password: 'password' },
  { id: '5', rollNo: 'HOD001', name: 'Dr. Robert Head', role: 'hod', department: 'CSE', password: 'password' },
  { id: '6', rollNo: 'WAR001', name: 'Mr. James Warden', role: 'warden', password: 'password' },
  { id: '7', rollNo: 'DWR001', name: 'Mrs. Emily Deputy', role: 'deputy_warden', password: 'password' },
  { id: '8', rollNo: 'PRI001', name: 'Dr. William Principal', role: 'principal', password: 'password' },
  { id: '9', rollNo: 'SEC001', name: 'Mr. Security Guard', role: 'security', password: 'password' },
];

// Sample gate passes for demo
const samplePasses: GatePass[] = [
  {
    id: 'pass1',
    studentId: '1',
    student: sampleUsers[0],
    purpose: 'Family function',
    native: 'Chennai',
    outDateTime: '2026-04-02T10:00',
    inDateTime: '2026-04-03T18:00',
    passType: 'casual',
    status: 'pending_advisor',
    createdAt: new Date().toISOString(),
    approvals: [],
  },
  {
    id: 'pass2',
    studentId: '2',
    student: sampleUsers[1],
    purpose: 'Medical emergency',
    native: 'Bangalore',
    outDateTime: '2026-04-01T14:00',
    inDateTime: '2026-04-01T20:00',
    passType: 'emergency',
    status: 'pending_hod',
    createdAt: new Date().toISOString(),
    approvals: [
      { role: 'advisor', userId: '4', userName: 'Dr. Sarah Advisor', status: 'approved', timestamp: new Date().toISOString() }
    ],
  },
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<(User & { password: string })[]>(sampleUsers);
  const [gatePasses, setGatePasses] = useState<GatePass[]>(samplePasses);
  const [scanLogs, setScanLogs] = useState<ScanLog[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('gatepass_user');
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  const login = (rollNo: string, password: string): boolean => {
    const foundUser = users.find(u => u.rollNo.toLowerCase() === rollNo.toLowerCase() && u.password === password);
    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword);
      localStorage.setItem('gatepass_user', JSON.stringify(userWithoutPassword));
      return true;
    }
    return false;
  };

  const register = (userData: RegisterData): boolean => {
    if (users.some(u => u.rollNo.toLowerCase() === userData.rollNo.toLowerCase())) {
      return false;
    }
    const newUser = {
      id: Date.now().toString(),
      ...userData,
    };
    setUsers(prev => [...prev, newUser]);
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('gatepass_user');
  };

  const createGatePass = (passData: CreatePassData): GatePass => {
    if (!user) throw new Error('Not authenticated');
    
    const newPass: GatePass = {
      id: Date.now().toString(),
      studentId: user.id,
      student: user,
      ...passData,
      status: 'pending_advisor',
      createdAt: new Date().toISOString(),
      approvals: [],
    };
    
    setGatePasses(prev => [...prev, newPass]);
    return newPass;
  };

  const approvePass = (passId: string, comment?: string) => {
    if (!user) return;
    
    setGatePasses(prev => prev.map(pass => {
      if (pass.id !== passId) return pass;
      
      const isHosteler = pass.student.hostel !== 'dayscholar';
      const hour = new Date().getHours();
      
      // Determine next status
      let nextStatus: PassStatus;
      const currentStatus = pass.status;
      
      // After hours logic (before 9AM or after 5PM)
      const isAfterHours = hour < 9 || hour >= 17;
      
      if (isAfterHours) {
        if (currentStatus === 'pending_advisor' || currentStatus === 'pending_hod' || currentStatus === 'pending_principal') {
          nextStatus = isHosteler ? 'pending_warden' : 'approved';
        } else if (currentStatus === 'pending_warden') {
          nextStatus = 'pending_deputy_warden';
        } else {
          nextStatus = 'approved';
        }
      } else {
        // Normal flow
        switch (currentStatus) {
          case 'pending_advisor':
            nextStatus = 'pending_hod';
            break;
          case 'pending_hod':
            nextStatus = 'pending_principal';
            break;
          case 'pending_principal':
            nextStatus = isHosteler ? 'pending_warden' : 'approved';
            break;
          case 'pending_warden':
            nextStatus = 'pending_deputy_warden';
            break;
          case 'pending_deputy_warden':
            nextStatus = 'approved';
            break;
          default:
            nextStatus = 'approved';
        }
      }
      
      const newApproval = {
        role: user.role,
        userId: user.id,
        userName: user.name,
        status: 'approved' as const,
        timestamp: new Date().toISOString(),
        comment,
      };
      
      // Generate QR code if approved
      const qrCode = nextStatus === 'approved' 
        ? `GATEPASS-${pass.id}-${pass.studentId}-${Date.now()}` 
        : undefined;
      
      return {
        ...pass,
        status: nextStatus,
        approvals: [...pass.approvals, newApproval],
        qrCode,
      };
    }));
  };

  const rejectPass = (passId: string, comment: string) => {
    if (!user) return;
    
    setGatePasses(prev => prev.map(pass => {
      if (pass.id !== passId) return pass;
      
      return {
        ...pass,
        status: 'rejected' as PassStatus,
        approvals: [...pass.approvals, {
          role: user.role,
          userId: user.id,
          userName: user.name,
          status: 'rejected' as const,
          timestamp: new Date().toISOString(),
          comment,
        }],
      };
    }));
  };

  const scanPass = (passId: string, type: 'out' | 'in'): ScanLog | null => {
    if (!user || user.role !== 'security') return null;
    
    const pass = gatePasses.find(p => p.id === passId);
    if (!pass || pass.status !== 'approved') return null;
    
    const log: ScanLog = {
      id: Date.now().toString(),
      passId,
      studentId: pass.studentId,
      studentName: pass.student.name,
      type,
      timestamp: new Date().toISOString(),
      securityId: user.id,
    };
    
    setScanLogs(prev => [...prev, log]);
    
    setGatePasses(prev => prev.map(p => {
      if (p.id !== passId) return p;
      return {
        ...p,
        [type === 'out' ? 'scannedOut' : 'scannedIn']: log.timestamp,
      };
    }));
    
    return log;
  };

  const getPassesForRole = (): GatePass[] => {
    if (!user) return [];
    
    switch (user.role) {
      case 'student':
        return gatePasses.filter(p => p.studentId === user.id);
      case 'advisor':
        return gatePasses.filter(p => p.status === 'pending_advisor');
      case 'hod':
        return gatePasses.filter(p => p.status === 'pending_hod');
      case 'principal':
        return gatePasses.filter(p => p.status === 'pending_principal');
      case 'warden':
        return gatePasses.filter(p => p.status === 'pending_warden' || p.status === 'approved');
      case 'deputy_warden':
        return gatePasses.filter(p => p.status === 'pending_deputy_warden' || p.status === 'approved');
      case 'security':
        return gatePasses.filter(p => p.status === 'approved');
      default:
        return [];
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      users: users.map(({ password: _, ...u }) => u),
      gatePasses,
      scanLogs,
      login,
      register,
      logout,
      createGatePass,
      approvePass,
      rejectPass,
      scanPass,
      getPassesForRole,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

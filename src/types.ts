export type AuthState = 'logged_out' | 'otp_pending' | 'logged_in';
export type Tab = 'report' | 'view' | 'attendance' | 'dashboard' | 'manager_home';

export interface Student {
  id: number;
  name: string;
}

export interface Leave {
  timestamp?: string;
  studentName: string;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface User {
  email: string;
  name: string;
  classAccess: number | null;
  isManager: boolean;
}

export type AttendanceStatus = 'present' | 'absent_auth' | 'absent_unauth' | 'unknown';

export interface AttendanceRecord {
  studentName: string;
  status: AttendanceStatus;
}

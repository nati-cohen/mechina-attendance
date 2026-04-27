import React, { useState, useEffect } from 'react';
import { ClipboardCheck, Loader2 } from 'lucide-react';
import { Student, AttendanceStatus, AttendanceRecord } from '../types';

interface ReportAttendanceProps {
  students: Student[];
  isLoading: boolean;
  initialAttendance: Record<string, AttendanceStatus>;
  onSubmit: (records: AttendanceRecord[]) => void;
}

export default function ReportAttendance({ students, isLoading, initialAttendance, onSubmit }: ReportAttendanceProps) {
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});

  // Initialize all students as 'present' by default when students list changes
  useEffect(() => {
    if (students.length > 0) {
      const initial: Record<string, AttendanceStatus> = {};
      students.forEach(s => {
        initial[s.name] = initialAttendance[s.name] || 'present';
      });
      setAttendance(initial);
    }
  }, [students, initialAttendance]);

  const handleStatusChange = (studentName: string, status: AttendanceStatus) => {
    setAttendance(prev => ({ ...prev, [studentName]: status }));
  };

  const handleSubmit = () => {
    const records: AttendanceRecord[] = Object.entries(attendance).map(([studentName, status]) => ({
      studentName,
      status: status as AttendanceStatus
    }));
    onSubmit(records);
  };

  const statusOptions: { value: AttendanceStatus; label: string; colorClass: string }[] = [
    { value: 'present', label: 'נוכח', colorClass: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800' },
    { value: 'absent_auth', label: 'לא נוכח - באישור', colorClass: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800' },
    { value: 'absent_unauth', label: 'לא נוכח - ללא אישור', colorClass: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800' },
    { value: 'unknown', label: 'מיקום לא ידוע', colorClass: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600' }
  ];

  if (students.length === 0 && isLoading) {
    return (
      <div className="text-center py-12 text-gray-500">
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-blue-600" />
        טוען תלמידים...
      </div>
    );
  }

  return (
    <section className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <ClipboardCheck className="text-blue-600" />
          דיווח נוכחות יומית
        </h2>

        <div className="space-y-2 mb-6">
          {students.map((student) => {
            const currentStatus = attendance[student.name] || 'present';
            const selectedOption = statusOptions.find(o => o.value === currentStatus);
            
            return (
              <div key={student.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 gap-2">
                <div className="font-medium text-base truncate text-gray-900 dark:text-gray-100 flex-1" title={student.name}>{student.name}</div>
                <select
                  value={currentStatus}
                  onChange={(e) => handleStatusChange(student.name, e.target.value as AttendanceStatus)}
                  className={`text-sm font-medium rounded-lg border py-1.5 px-2 focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer transition-colors max-w-[135px] sm:max-w-none text-ellipsis ${selectedOption?.colorClass}`}
                  dir="rtl"
                >
                  {statusOptions.map((option) => (
                    <option key={option.value} value={option.value} className="bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100">
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>

        <button 
          onClick={handleSubmit}
          disabled={isLoading || students.length === 0}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-xl font-medium transition-colors flex justify-center items-center gap-2 disabled:opacity-70 text-lg shadow-sm"
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
            <>
              <span>שמור נוכחות</span>
              <ClipboardCheck className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </section>
  );
}

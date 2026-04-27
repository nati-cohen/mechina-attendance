import React from 'react';
import { FilePlus, Save, Loader2 } from 'lucide-react';
import { Student } from '../types';

interface ReportLeaveProps {
  students: Student[];
  selectedStudent: string;
  setSelectedStudent: (val: string) => void;
  startDate: string;
  setStartDate: (val: string) => void;
  endDate: string;
  setEndDate: (val: string) => void;
  reason: string;
  setReason: (val: string) => void;
  isLoading: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export default function ReportLeave({
  students, selectedStudent, setSelectedStudent, 
  startDate, setStartDate, endDate, setEndDate, 
  reason, setReason, isLoading, onSubmit
}: ReportLeaveProps) {
  return (
    <section className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <FilePlus className="text-blue-600" />
          דיווח יציאה
        </h2>
        
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">תלמיד</label>
            <select 
              required 
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-600 outline-none transition-all"
            >
              <option value="">בחר תלמיד...</option>
              {students.map(s => (
                <option key={s.id} value={s.name}>{s.name}</option>
              ))}
            </select>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">מתאריך</label>
              <input 
                type="date" 
                required 
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-600 outline-none transition-all" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">עד תאריך</label>
              <input 
                type="date" 
                required 
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-600 outline-none transition-all" 
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">סיבה</label>
            <textarea 
              rows={3} 
              required 
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-600 outline-none resize-none transition-all" 
              placeholder="פרט את סיבת היציאה..."
            ></textarea>
          </div>
          
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl font-medium transition-colors flex justify-center items-center gap-2 mt-2 disabled:opacity-70"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
              <>
                <span>שמור דיווח</span>
                <Save className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}

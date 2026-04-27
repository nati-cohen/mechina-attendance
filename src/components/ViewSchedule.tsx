import { useState } from 'react';
import { CalendarDays, RefreshCw, Loader2, Calendar as CalendarIcon, List, ChevronRight, ChevronLeft, Trash2, Edit2, X, Check } from 'lucide-react';
import { Leave } from '../types';

interface ViewScheduleProps {
  leaves: Leave[];
  isLoading: boolean;
  onRefresh: () => void;
  onDelete: (timestamp: string, studentName: string) => void;
  onUpdate: (timestamp: string, studentName: string, startDate: string, endDate: string, reason: string) => void;
}

export default function ViewSchedule({ leaves, isLoading, onRefresh, onDelete, onUpdate }: ViewScheduleProps) {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [currentMonth, setCurrentMonth] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ startDate: '', endDate: '', reason: '' });

  // Helper to check if a date falls within a leave period
  const isDateInLeave = (date: Date, leave: Leave) => {
    const d = new Date(date).setHours(0, 0, 0, 0);
    const start = new Date(leave.startDate).setHours(0, 0, 0, 0);
    const end = new Date(leave.endDate).setHours(0, 0, 0, 0);
    return d >= start && d <= end;
  };

  // Get leaves for a specific date
  const getLeavesForDate = (date: Date) => {
    return leaves.filter(leave => isDateInLeave(date, leave));
  };

  // Calendar generation logic
  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
  
  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

  const startEdit = (leave: Leave) => {
    if (!leave.timestamp) return;
    setEditingId(leave.timestamp);
    setEditForm({
      startDate: leave.startDate.split('T')[0],
      endDate: leave.endDate.split('T')[0],
      reason: leave.reason
    });
  };

  const handleSaveEdit = (leave: Leave) => {
    if (!leave.timestamp) return;
    onUpdate(leave.timestamp, leave.studentName, editForm.startDate, editForm.endDate, editForm.reason);
    setEditingId(null);
  };

  const renderCalendar = () => {
    const days = [];
    const weekDays = ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'];

    // Weekday headers
    const headers = weekDays.map((day, i) => (
      <div key={`header-${i}`} className="text-center font-medium text-sm text-gray-500 py-2">
        {day}
      </div>
    ));

    // Empty slots before first day
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="p-2"></div>);
    }

    // Days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i);
      const dayLeaves = getLeavesForDate(date);
      const leavesCount = dayLeaves.length;
      const hasLeaves = leavesCount > 0;
      const isSelected = selectedDate && date.getTime() === selectedDate.getTime();
      const isToday = new Date().setHours(0,0,0,0) === date.setHours(0,0,0,0);

      let dotColor = 'bg-blue-500';
      if (leavesCount === 1) dotColor = 'bg-green-500';
      else if (leavesCount === 2) dotColor = 'bg-blue-500';
      else if (leavesCount >= 3) dotColor = 'bg-red-500';

      days.push(
        <button
          key={`day-${i}`}
          onClick={() => setSelectedDate(date)}
          className={`
            relative p-2 flex flex-col items-center justify-center rounded-lg aspect-square transition-all
            ${isSelected ? 'bg-blue-600 text-white shadow-md' : 'hover:bg-blue-50 dark:hover:bg-gray-700'}
            ${isToday && !isSelected ? 'border border-blue-400 text-blue-600 dark:text-blue-400 font-bold' : ''}
          `}
        >
          <span className="text-sm">{i}</span>
          {hasLeaves && (
            <div className={`w-1.5 h-1.5 rounded-full mt-1 ${isSelected ? 'bg-white' : dotColor}`}></div>
          )}
        </button>
      );
    }

    return (
      <div className="mt-4">
        <div className="flex justify-between items-center mb-4 bg-gray-50 dark:bg-gray-700/50 p-2 rounded-xl">
          <button onClick={prevMonth} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
          <div className="font-bold">
            {currentMonth.toLocaleDateString('he-IL', { month: 'long', year: 'numeric' })}
          </div>
          <button onClick={nextMonth} className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 mb-4">
          {headers}
          {days}
        </div>

        {/* Selected Date Leaves */}
        {selectedDate && (
          <div className="mt-6 border-t border-gray-100 dark:border-gray-700 pt-4 animate-in fade-in duration-200">
            <h3 className="font-bold mb-3 text-blue-600 dark:text-blue-400">
              יציאות ב-{selectedDate.toLocaleDateString('he-IL')}
            </h3>
            <div className="space-y-2">
              {getLeavesForDate(selectedDate).length === 0 ? (
                <div className="text-sm text-gray-500 text-center py-4">אין יציאות מדווחות ליום זה</div>
              ) : (
                getLeavesForDate(selectedDate).map((l, i) => (
                  <div key={i} className="p-3 rounded-lg bg-blue-50 dark:bg-gray-700/50 border border-blue-100 dark:border-gray-600">
                    <div className="font-bold text-sm">{l.studentName}</div>
                    <div className="text-xs text-gray-600 dark:text-gray-300 mt-1">{l.reason}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderList = () => {
    if (leaves.length === 0) {
      return <div className="text-center py-8 text-gray-500">אין יציאות מדווחות</div>;
    }

    // Sort leaves newest to oldest by reversing the array (assuming they are fetched oldest to newest)
    const sortedLeaves = [...leaves].reverse();

    return (
      <div className="space-y-3 mt-4">
        {sortedLeaves.map((l, i) => {
          const isEditing = editingId === l.timestamp;
          
          if (isEditing) {
            return (
              <div key={i} className="p-4 rounded-xl border border-blue-300 dark:border-blue-700 bg-blue-50 dark:bg-gray-800 shadow-sm animate-in fade-in">
                <div className="font-bold text-lg mb-3">{l.studentName}</div>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">מתאריך</label>
                      <input 
                        type="date" 
                        value={editForm.startDate}
                        onChange={e => setEditForm({...editForm, startDate: e.target.value})}
                        className="w-full p-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">עד תאריך</label>
                      <input 
                        type="date" 
                        value={editForm.endDate}
                        onChange={e => setEditForm({...editForm, endDate: e.target.value})}
                        className="w-full p-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">סיבה</label>
                    <textarea 
                      value={editForm.reason}
                      onChange={e => setEditForm({...editForm, reason: e.target.value})}
                      rows={2}
                      className="w-full p-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                  </div>
                  <div className="flex gap-2 justify-end mt-2">
                    <button 
                      onClick={() => setEditingId(null)}
                      className="px-3 py-1.5 rounded-lg text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700 flex items-center gap-1 text-sm transition-colors"
                    >
                      <X className="w-4 h-4" /> ביטול
                    </button>
                    <button 
                      onClick={() => handleSaveEdit(l)}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1 text-sm transition-colors"
                    >
                      <Check className="w-4 h-4" /> שמור
                    </button>
                  </div>
                </div>
              </div>
            );
          }

          const start = new Date(l.startDate).toLocaleDateString('he-IL');
          const end = new Date(l.endDate).toLocaleDateString('he-IL');
          
          return (
            <div key={i} className="p-4 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 group">
              <div className="flex justify-between items-start mb-1">
                <div className="font-bold text-lg">{l.studentName}</div>
                <div className="flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => startEdit(l)}
                    className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-600 rounded-md transition-colors"
                    title="ערוך"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => {
                      if (window.confirm(`האם אתה בטוח שברצונך למחוק את הדיווח של ${l.studentName}?`)) {
                        if (l.timestamp) onDelete(l.timestamp, l.studentName);
                      }
                    }}
                    className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-gray-600 rounded-md transition-colors"
                    title="מחק"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-2 mb-2">
                <CalendarIcon className="w-4 h-4" />
                {start} - {end}
              </div>
              <div className="text-sm bg-white dark:bg-gray-800 p-2 rounded-lg border border-gray-100 dark:border-gray-600">
                {l.reason}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <section className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <CalendarDays className="text-blue-600" />
            סטטוס יציאות
          </h2>
          <div className="flex items-center gap-2">
            <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
              <button 
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400' : 'text-gray-500'}`}
                title="תצוגת רשימה"
              >
                <List className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setViewMode('calendar')}
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'calendar' ? 'bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-400' : 'text-gray-500'}`}
                title="תצוגת לוח שנה"
              >
                <CalendarIcon className="w-4 h-4" />
              </button>
            </div>
            <button 
              onClick={onRefresh}
              className="p-2 text-gray-500 hover:text-blue-600 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title="רענן נתונים"
            >
              <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin text-blue-600' : ''}`} />
            </button>
          </div>
        </div>
        
        {isLoading && leaves.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-blue-600" />
            טוען נתונים...
          </div>
        ) : (
          viewMode === 'list' ? renderList() : renderCalendar()
        )}

      </div>
    </section>
  );
}

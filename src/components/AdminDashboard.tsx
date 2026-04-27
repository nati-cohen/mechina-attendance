import { useState, useEffect } from 'react';
import { UserCheck, UserX, Clock, X, Loader2, LayoutDashboard } from 'lucide-react';
import { api } from '../services/api';
import { AttendanceStatus } from '../types';

interface StudentStatus {
  name: string;
  status: AttendanceStatus;
}

interface ClassData {
  classAccess: number;
  teacherName: string;
  lastUpdated: string;
  students: StudentStatus[];
}

export default function AdminDashboard() {
  const [data, setData] = useState<ClassData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedModal, setSelectedModal] = useState<{
    students: {name: string, className?: string}[], 
    status: AttendanceStatus | 'absent_all', 
    title: string, 
    subtitle?: string
  } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const res = await api.call('getDashboardData', {});
      setData(res.dashboardData || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  let totalPresent = 0;
  let totalAbsent = 0;
  data.forEach(cls => {
    cls.students.forEach(s => {
      if (s.status === 'present') totalPresent++;
      else totalAbsent++;
    });
  });

  const statusMap: Record<AttendanceStatus, { label: string, color: string, bg: string }> = {
    'present': { label: 'נוכח', color: 'text-green-700', bg: 'bg-green-100 dark:bg-green-900/30 dark:text-green-400' },
    'absent_auth': { label: 'באישור', color: 'text-blue-700', bg: 'bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400' },
    'absent_unauth': { label: 'ללא אישור', color: 'text-red-700', bg: 'bg-red-100 dark:bg-red-900/30 dark:text-red-400' },
    'unknown': { label: 'לא ידוע', color: 'text-gray-700', bg: 'bg-gray-100 dark:bg-gray-800 dark:text-gray-400' }
  };

  return (
    <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300 pb-20">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
          <LayoutDashboard className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        </div>
        <h2 className="text-2xl font-bold">לוח בקרה למנהלים</h2>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => {
            const allPresent = data.flatMap(cls => cls.students.filter(s => s.status === 'present').map(s => ({ name: s.name, className: cls.teacherName })));
            setSelectedModal({
              students: allPresent,
              status: 'present',
              title: 'נוכחים',
              subtitle: 'כל הכיתות'
            });
          }}
          className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center text-center transition-transform hover:scale-105 active:scale-95"
        >
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mb-3">
            <UserCheck className="w-6 h-6" />
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{totalPresent}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">סה"כ נוכחים</div>
        </button>
        <button 
          onClick={() => {
            const allAbsent = data.flatMap(cls => cls.students.filter(s => s.status === 'absent_auth' || s.status === 'absent_unauth').map(s => ({ name: s.name, className: cls.teacherName })));
            setSelectedModal({
              students: allAbsent,
              status: 'absent_all',
              title: 'חסרים',
              subtitle: 'כל הכיתות (באישור וללא אישור)'
            });
          }}
          className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center text-center transition-transform hover:scale-105 active:scale-95"
        >
          <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mb-3">
            <UserX className="w-6 h-6" />
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{totalAbsent}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">סה"כ חסרים</div>
        </button>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold mt-4">מצב כיתות</h3>
        {data.map((cls) => {
          const counts = {
            present: 0, absent_auth: 0, absent_unauth: 0, unknown: 0
          };
          cls.students.forEach(s => {
            counts[s.status]++;
          });

          return (
            <div key={cls.classAccess} className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="font-bold text-lg">{cls.teacherName}</h4>
                  <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 mt-1">
                    <Clock className="w-3 h-3" />
                    <span>עודכן לאחרונה: {cls.lastUpdated}</span>
                  </div>
                </div>
                <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full text-xs font-bold">
                  כיתה {cls.classAccess}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {(Object.keys(statusMap) as AttendanceStatus[]).map(status => (
                  <button
                    key={status}
                    onClick={() => {
                      const classStudents = cls.students.filter(s => s.status === status).map(s => ({ name: s.name, className: cls.teacherName }));
                      setSelectedModal({ 
                        students: classStudents, 
                        status, 
                        title: statusMap[status].label,
                        subtitle: cls.teacherName
                      });
                    }}
                    className={`flex flex-col items-center p-2 rounded-xl transition-transform hover:scale-105 active:scale-95 ${statusMap[status].bg}`}
                  >
                    <span className={`text-xl font-bold ${statusMap[status].color}`}>{counts[status]}</span>
                    <span className={`text-[10px] sm:text-xs font-medium mt-1 ${statusMap[status].color}`}>{statusMap[status].label}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {selectedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700">
              <h3 className="font-bold text-lg">
                {selectedModal.title} {selectedModal.subtitle && `- ${selectedModal.subtitle}`}
              </h3>
              <button 
                onClick={() => setSelectedModal(null)}
                className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 max-h-[60vh] overflow-y-auto">
              <ul className="space-y-2">
                {selectedModal.students.map((s, idx) => (
                    <li key={idx} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl font-medium flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${selectedModal.status === 'absent_all' ? 'bg-red-500' : statusMap[selectedModal.status as AttendanceStatus].color.replace('text-', 'bg-')}`}></div>
                        {s.name}
                      </div>
                      {s.className && <div className="text-xs text-gray-500">{s.className}</div>}
                    </li>
                  ))}
                {selectedModal.students.length === 0 && (
                  <li className="text-center text-gray-500 py-4">אין תלמידים בסטטוס זה</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

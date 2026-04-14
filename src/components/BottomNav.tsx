import { FilePlus, List, ClipboardCheck, LayoutDashboard } from 'lucide-react';
import { Tab } from '../types';

interface BottomNavProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  onViewClick: () => void;
  isManager: boolean;
  hasClass: boolean;
}

export default function BottomNav({ activeTab, setActiveTab, onViewClick, isManager, hasClass }: BottomNavProps) {
  if (!hasClass) return null;

  return (
    <nav className="fixed bottom-0 w-full bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 pb-safe z-10">
      <div className="flex justify-around p-2 max-w-md mx-auto">
        <button 
          onClick={() => setActiveTab('report')}
          className={`flex-1 flex flex-col items-center p-2 transition-colors ${activeTab === 'report' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400'}`}
        >
          <FilePlus className="w-6 h-6 mb-1" />
          <span className="text-xs font-medium">דיווח יציאה</span>
        </button>
        
        <button 
          onClick={() => setActiveTab('attendance')}
          className={`flex-1 flex flex-col items-center p-2 transition-colors ${activeTab === 'attendance' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400'}`}
        >
          <ClipboardCheck className="w-6 h-6 mb-1" />
          <span className="text-xs font-medium">נוכחות</span>
        </button>

        <button 
          onClick={() => {
            setActiveTab('view');
            onViewClick();
          }}
          className={`flex-1 flex flex-col items-center p-2 transition-colors ${activeTab === 'view' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400'}`}
        >
          <List className="w-6 h-6 mb-1" />
          <span className="text-xs font-medium">צפייה</span>
        </button>

        {isManager && (
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 flex flex-col items-center p-2 transition-colors ${activeTab === 'dashboard' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400'}`}
          >
            <LayoutDashboard className="w-6 h-6 mb-1" />
            <span className="text-xs font-medium">ניהול</span>
          </button>
        )}
      </div>
    </nav>
  );
}

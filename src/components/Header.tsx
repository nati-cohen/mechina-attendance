import { Moon, Sun, User as UserIcon, LogOut } from 'lucide-react';
import { User } from '../types';

interface HeaderProps {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  user: User | null;
  onLogout: () => void;
}

export default function Header({ theme, toggleTheme, user, onLogout }: HeaderProps) {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm p-4 flex justify-between items-center sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-bold text-blue-600 dark:text-blue-400">מערכת נוכחות</h1>
        {user && (
          <div className="hidden sm:flex items-center gap-1.5 bg-blue-50 dark:bg-gray-700 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-sm font-medium">
            <UserIcon className="w-4 h-4" />
            <span>{user.name}</span>
          </div>
        )}
      </div>
      
      <div className="flex items-center gap-2">
        {user && (
          <>
            <div className="sm:hidden flex items-center gap-1.5 bg-blue-50 dark:bg-gray-700 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full text-xs font-medium">
              <UserIcon className="w-3 h-3" />
              <span>{user.name}</span>
            </div>
            <button 
              onClick={onLogout}
              className="p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500 transition-colors"
              aria-label="התנתק"
              title="התנתק"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </>
        )}
        <button 
          onClick={toggleTheme} 
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label="החלף עיצוב"
        >
          {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5 text-yellow-400" />}
        </button>
      </div>
    </header>
  );
}

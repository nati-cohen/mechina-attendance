import { Send, CheckCircle, Loader2 } from 'lucide-react';

interface LoginFlowProps {
  authState: 'logged_out' | 'otp_pending';
  email: string;
  setEmail: (email: string) => void;
  otp: string;
  setOtp: (otp: string) => void;
  isLoading: boolean;
  onLogin: () => void;
  onVerify: () => void;
  onBack: () => void;
}

export default function LoginFlow({
  authState, email, setEmail, otp, setOtp, isLoading, onLogin, onVerify, onBack
}: LoginFlowProps) {
  
  if (authState === 'logged_out') {
    return (
      <section className="space-y-6 mt-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
        <div className="flex justify-center mb-4">
          <img 
            src="https://i.postimg.cc/vTpY4N1S/lgw-mkynh-bly-rq'.png" 
            alt="לוגו מכינה" 
            className="h-32 w-auto object-contain drop-shadow-sm"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-2xl font-bold mb-2">התחברות</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">הזן את כתובת הדוא"ל שלך כדי לקבל קוד אימות</p>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">דוא"ל</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-600 outline-none transition-all" 
                placeholder="name@example.com" 
                dir="ltr"
              />
            </div>
            <button 
              onClick={onLogin}
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl font-medium transition-colors flex justify-center items-center gap-2 disabled:opacity-70"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                <>
                  <span>שלח קוד</span>
                  <Send className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6 mt-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex justify-center mb-4">
        <img 
          src="https://i.postimg.cc/vTpY4N1S/lgw-mkynh-bly-rq'.png" 
          alt="לוגו מכינה" 
          className="h-32 w-auto object-contain drop-shadow-sm"
          referrerPolicy="no-referrer"
        />
      </div>
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <h2 className="text-2xl font-bold mb-2">אימות קוד</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">הזן את הקוד בן 4 הספרות שנשלח לדוא"ל שלך</p>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">קוד אימות</label>
            <input 
              type="text" 
              maxLength={4} 
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-600 outline-none text-center text-2xl tracking-widest transition-all" 
              placeholder="----" 
              dir="ltr"
            />
          </div>
          <button 
            onClick={onVerify}
            disabled={isLoading || otp.length !== 4}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl font-medium transition-colors flex justify-center items-center gap-2 disabled:opacity-70"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
              <>
                <span>אמת והיכנס</span>
                <CheckCircle className="w-4 h-4" />
              </>
            )}
          </button>
          <button 
            onClick={onBack}
            className="w-full text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 p-2 text-sm transition-colors"
          >
            חזור
          </button>
        </div>
      </div>
    </section>
  );
}

// הכתובת שסיפקת מהפריסה של גוגל
const GAS_URL = 'https://script.google.com/macros/s/AKfycbyL59_t9BxaCPH1tYKQW6UX6fuR0bjwsdhNv9jDuOQi98g3zFnZFdV5J55R_iPHP8C8/exec';

export const api = {
  /**
   * פונקציה גנרית לשליחת בקשות ל-Google Apps Script
   */
  async call(action: string, data: any = {}) {
    try {
      const response = await fetch(GAS_URL, {
        method: 'POST',
        // אנחנו משתמשים ב-text/plain כדי לעקוף חסימות אבטחה (CORS) של גוגל
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({ action, data }),
        redirect: 'follow' // חובה עבור Google Apps Script
      });

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.error || 'שגיאה לא ידועה בשרת');
      }
      
      return result;
    } catch (error: any) {
      console.error('API Error:', error);
      throw new Error(error.message || 'שגיאת תקשורת עם השרת');
    }
  }
};

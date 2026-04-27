function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const action = payload.action;
    const data = payload.data;

    let result;

    // Normalize action string
    const normalizedAction = String(action).trim();

    switch (normalizedAction) {
      case 'login':
        result = handleLogin(data.email);
        break;
      case 'verifyOtp':
        result = handleVerifyOtp(data.email, data.otp);
        break;
      case 'getStudents':
        result = getStudents(data.classAccess);
        break;
      case 'saveLeave':
        result = saveLeave(data);
        break;
      case 'saveAttendance':
        result = saveAttendance(data);
        break;
      case 'getLatestAttendance':
        result = getLatestAttendance(data);
        break;
      case 'getDashboardData':
        result = getDashboardData();
        break;
      case 'viewSchedule':
        result = viewSchedule(data.classAccess);
        break;
      case 'deleteLeave':
        result = deleteLeave(data);
        break;
      case 'updateLeave':
        result = updateLeave(data);
        break;
      default:
        throw new Error('פעולה לא מוכרת: ' + normalizedAction);
    }

    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: error.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// פונקציה זו מאפשרת לבדוק שה-API עובד דרך הדפדפן
function doGet(e) {
  return ContentService.createTextOutput("API is running successfully!")
    .setMimeType(ContentService.MimeType.TEXT);
}

function getTeachersSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('מורים');
  if (!sheet) throw new Error('הגיליון "מורים" לא נמצא. אנא ודא שהשם מדויק.');
  return sheet;
}

function getStudentsSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('תלמידים');
  if (!sheet) throw new Error('הגיליון "תלמידים" לא נמצא. אנא ודא שהשם מדויק.');
  return sheet;
}

function getLeavesSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('בקשות_יציאה');
  if (!sheet) throw new Error('הגיליון "בקשות_יציאה" לא נמצא. אנא ודא שהשם מדויק.');
  return sheet;
}

function getAttendanceSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('נוכחות_יומית');
  if (!sheet) throw new Error('הגיליון "נוכחות_יומית" לא נמצא. אנא ודא שהשם מדויק.');
  return sheet;
}

function handleLogin(email) {
  const sheet = getTeachersSheet();
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === email) {
      sendOtp(email);
      return { success: true, classAccess: data[i][2] };
    }
  }
  
  return { success: false, error: 'כתובת הדוא"ל לא נמצאה ברשימת המורים.' };
}

function sendOtp(email) {
  const otp = Math.floor(1000 + Math.random() * 9000).toString();
  CacheService.getScriptCache().put('OTP_' + email, otp, 300); // Valid for 5 mins
  
  MailApp.sendEmail({
    to: email,
    subject: 'קוד אימות - מערכת נוכחות',
    htmlBody: `
      <div dir="rtl" style="font-family: Arial, sans-serif; text-align: right; color: #333; line-height: 1.6;">
        <h2 style="color: #1a73e8;">שלום רב,</h2>
        <p>קיבלנו בקשה להתחברות למערכת הנוכחות של המכינה.</p>
        <div style="background-color: #f1f3f4; padding: 20px; border-radius: 10px; text-align: center; margin: 20px 0;">
          <p style="margin: 0; font-size: 16px;">קוד האימות שלך הוא:</p>
          <div style="font-size: 32px; font-weight: bold; color: #1a73e8; letter-spacing: 5px; margin-top: 10px;">
            ${otp}
          </div>
        </div>
        <p style="font-size: 14px; color: #666;">
          הקוד תקף ל-<strong>5 דקות</strong> הקרובות בלבד.
        </p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 12px; color: #999;">
          אם לא ביקשת להתחבר למערכת, ניתן להתעלם ממייל זה.
        </p>
      </div>
    `
  });
}

function handleVerifyOtp(email, otp) {
  const cachedOtp = CacheService.getScriptCache().get('OTP_' + email);
  if (cachedOtp && cachedOtp === otp) {
    CacheService.getScriptCache().remove('OTP_' + email);
    
    let classAccess = null;
    let teacherName = '';
    let isManager = false;
    
    const data = getTeachersSheet().getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === email) {
        teacherName = data[i][1]; // עמודה B
        const classAccessRaw = data[i][2]; // עמודה C
        classAccess = classAccessRaw === 'הכל' ? 'הכל' : (classAccessRaw === '' ? null : Number(classAccessRaw));
        const managerVal = data[i][3]; // עמודה D
        isManager = managerVal === true || managerVal === 'TRUE' || managerVal === 'true' || managerVal === 'כן';
        break;
      }
    }
    
    if (!teacherName) {
      return { success: false, error: 'המורה לא נמצא במסד הנתונים.' };
    }
    
    return { 
      success: true, 
      user: {
        email: email,
        name: teacherName,
        classAccess: classAccess,
        isManager: isManager
      }
    };
  }
  return { success: false, error: 'קוד אימות שגוי או שפג תוקפו.' };
}

function getStudents(classAccess) {
  const sheet = getStudentsSheet();
  const data = sheet.getDataRange().getValues();
  const students = [];
  
  for (let i = 1; i < data.length; i++) {
    if (classAccess === 'הכל' || data[i][2] == classAccess) {
      students.push({ id: data[i][0], name: data[i][1], classAccess: data[i][2] });
    }
  }
  
  return { success: true, students: students };
}

function saveLeave(data) {
  const sheet = getLeavesSheet();
  
  const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss");
  
  sheet.appendRow([
    timestamp,
    data.studentName,
    data.classAccess,
    data.startDate,
    data.endDate,
    data.reason,
    data.reporterEmail
  ]);
  
  return { success: true };
}

function saveAttendance(data) {
  const sheet = getAttendanceSheet();
  const currentDateStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd/MM/yyyy");
  const fullTimestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss");
  
  const statusMap = {
    'present': 'נוכח',
    'absent_auth': 'לא נוכח - באישור',
    'absent_unauth': 'לא נוכח - ללא אישור',
    'unknown': 'מיקום לא ידוע'
  };

  const rows = sheet.getDataRange().getValues();
  
  const todayRowIndexByStudent = {};
  for (let i = 1; i < rows.length; i++) {
    let dateStr = rows[i][0];
    if (dateStr instanceof Date) {
      dateStr = Utilities.formatDate(dateStr, Session.getScriptTimeZone(), "dd/MM/yyyy");
    } else if (typeof dateStr === 'string' && dateStr.length >= 10) {
      dateStr = dateStr.substring(0, 10);
    }
    
    if (dateStr === currentDateStr) {
      const studentName = rows[i][1];
      todayRowIndexByStudent[studentName] = i + 1;
    }
  }

  let studentClasses = {};
  if (data.classAccess === 'הכל') {
     const studentSheet = getStudentsSheet();
     const studentRows = studentSheet.getDataRange().getValues();
     for (let i = 1; i < studentRows.length; i++) {
        studentClasses[studentRows[i][1]] = studentRows[i][2];
     }
  }

  const rowsToAppend = [];
  const recordsToUpdate = [];

  data.records.forEach(record => {
    const sName = record.studentName;
    const finalClassAccess = data.classAccess === 'הכל' ? (studentClasses[sName] || 'הכל') : data.classAccess;
    const sStatus = statusMap[record.status] || record.status;
    
    if (todayRowIndexByStudent[sName]) {
      recordsToUpdate.push({
        row: todayRowIndexByStudent[sName],
        values: [fullTimestamp, sName, finalClassAccess, sStatus, data.teacherEmail]
      });
    } else {
      rowsToAppend.push([fullTimestamp, sName, finalClassAccess, sStatus, data.teacherEmail]);
    }
  });

  if (rowsToAppend.length > 0) {
    sheet.getRange(sheet.getLastRow() + 1, 1, rowsToAppend.length, rowsToAppend[0].length).setValues(rowsToAppend);
  }
  
  recordsToUpdate.forEach(rec => {
    sheet.getRange(rec.row, 1, 1, 5).setValues([rec.values]);
  });
  
  return { success: true };
}

function getLatestAttendance(data) {
  const classAccess = data.classAccess;
  const sheet = getAttendanceSheet();
  const rows = sheet.getDataRange().getValues();
  const latest = {};
  
  for (let i = 1; i < rows.length; i++) {
    if (classAccess === 'הכל' || rows[i][2] == classAccess) {
      latest[rows[i][1]] = rows[i][3];
    }
  }
  
  const reverseStatusMap = {
    'נוכח': 'present',
    'לא נוכח - באישור': 'absent_auth',
    'לא נוכח - ללא אישור': 'absent_unauth',
    'מיקום לא ידוע': 'unknown'
  };
  
  const result = {};
  for (const student in latest) {
    result[student] = reverseStatusMap[latest[student]] || latest[student];
  }
  
  return { success: true, latestAttendance: result };
}

function getDashboardData() {
  const sheet = getAttendanceSheet();
  const rows = sheet.getDataRange().getValues();
  
  const classData = {};
  
  for (let i = 1; i < rows.length; i++) {
    const timestamp = rows[i][0];
    const studentName = rows[i][1];
    const classAccess = rows[i][2];
    const status = rows[i][3];
    
    if (!classData[classAccess]) {
      classData[classAccess] = {
        lastUpdated: timestamp,
        students: {}
      };
    }
    
    classData[classAccess].students[studentName] = status;
    classData[classAccess].lastUpdated = timestamp;
  }
  
  const teachersSheet = getTeachersSheet();
  const teachersData = teachersSheet.getDataRange().getValues();
  const classToTeacherName = {};
  for (let i = 1; i < teachersData.length; i++) {
    if (teachersData[i][2] !== '') {
      classToTeacherName[teachersData[i][2]] = teachersData[i][1];
    }
  }
  
  const reverseStatusMap = {
    'נוכח': 'present',
    'לא נוכח - באישור': 'absent_auth',
    'לא נוכח - ללא אישור': 'absent_unauth',
    'מיקום לא ידוע': 'unknown'
  };
  
  const result = [];
  for (const classAccess in classData) {
    const studentsObj = classData[classAccess].students;
    const studentsList = [];
    for (const name in studentsObj) {
      studentsList.push({
        name: name,
        status: reverseStatusMap[studentsObj[name]] || 'unknown'
      });
    }
    
    let formattedDate = String(classData[classAccess].lastUpdated);
    if (classData[classAccess].lastUpdated instanceof Date) {
      formattedDate = Utilities.formatDate(classData[classAccess].lastUpdated, Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm");
    }
    
    result.push({
      classAccess: Number(classAccess),
      teacherName: classToTeacherName[classAccess] || 'מורה כיתה ' + classAccess,
      lastUpdated: formattedDate,
      students: studentsList
    });
  }
  
  return { success: true, dashboardData: result };
}

function viewSchedule(classAccess) {
  const sheet = getLeavesSheet();
  const data = sheet.getDataRange().getValues();
  const leaves = [];
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][2] == classAccess) {
      leaves.push({
        timestamp: data[i][0] instanceof Date ? Utilities.formatDate(data[i][0], Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss") : String(data[i][0]),
        studentName: data[i][1],
        startDate: data[i][3] instanceof Date ? data[i][3].toISOString() : data[i][3],
        endDate: data[i][4] instanceof Date ? data[i][4].toISOString() : data[i][4],
        reason: data[i][5]
      });
    }
  }
  
  return { success: true, leaves: leaves };
}

function deleteLeave(data) {
  const sheet = getLeavesSheet();
  const rows = sheet.getDataRange().getValues();
  
  // סורקים מהסוף להתחלה כדי למנוע בעיות של שינוי אינדקס בעת מחיקה
  for (let i = rows.length - 1; i >= 1; i--) {
    const rowTimestamp = rows[i][0] instanceof Date ? Utilities.formatDate(rows[i][0], Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss") : String(rows[i][0]);
    if (rowTimestamp === data.timestamp && rows[i][1] === data.studentName) {
      sheet.deleteRow(i + 1); // +1 כי המערך מתחיל מ-0 והשורות בגיליון מ-1
      return { success: true };
    }
  }
  throw new Error('הדיווח לא נמצא או שכבר נמחק');
}

function updateLeave(data) {
  const sheet = getLeavesSheet();
  const rows = sheet.getDataRange().getValues();
  
  for (let i = rows.length - 1; i >= 1; i--) {
    const rowTimestamp = rows[i][0] instanceof Date ? Utilities.formatDate(rows[i][0], Session.getScriptTimeZone(), "dd/MM/yyyy HH:mm:ss") : String(rows[i][0]);
    if (rowTimestamp === data.timestamp && rows[i][1] === data.studentName) {
      // עדכון עמודות: D (4) - תאריך התחלה, E (5) - תאריך סיום, F (6) - סיבה
      sheet.getRange(i + 1, 4).setValue(data.startDate);
      sheet.getRange(i + 1, 5).setValue(data.endDate);
      sheet.getRange(i + 1, 6).setValue(data.reason);
      return { success: true };
    }
  }
  throw new Error('הדיווח לא נמצא');
}

# Velocity: Team Task Management System

מערכת Full-Stack לניהול משימות שנועדה לייעל את הסנכרון והעבודה המשותפת בין מפתחים לראשי צוותים.

## 🛠 טכנולוגיות
* **Frontend:** React.js, TypeScript
* **Backend:** Node.js, Express.js
* **Database:** MongoDB, Mongoose (ODM)
* **Key Features:** Real-time filtering, Pagination (Load More), Role-based UI

## ⚙️ התקנה והרצה

### 1. שיבוט המאגר
```bash
git clone https://github.com/rut2159/task-manager-api
cd velocity-project
2. הגדרת משתני סביבה
צרי קובץ .env בתוך תיקיית ה-server עם המשתנים הבאים:

קטע קוד
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=3000
3. התקנה והרצה
התקיני את התלויות והריצי את הפרויקט:

Bash
# התקנת כל התלויות
npm install

# הרצת השרת והלקוח במקביל
npm run dev
🏗 מבנה הפרויקט
/client – קוד ה-Frontend (React) הכולל את ה-Dashboard, עמודי המשימות וה-Services.

/server – קוד ה-Backend (Node.js/Express) הכולל מודלים של Mongoose, Controllers ו-Routes.

פרויקט זה נבנה כחלק מהכשרה מעשית בפיתוח Full-Stack.

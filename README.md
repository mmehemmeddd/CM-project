# ClassPulse — Classroom Management & LMS PWA

ClassPulse is a responsive, installable Progressive Web App (PWA) built with **React (Vite)**, **Tailwind CSS**, **Lucide Icons**, **jsPDF**, and **Firebase (Auth + Firestore)** for classroom management, attendance, assignments, gradebook, and lesson planning.

## Key Features
- **Authentication & Role-Based Access Control (RBAC):** Google Sign-In and Email/Password Sign-In/Sign-Up via Firebase Auth (`src/context/AuthContext.jsx`). Only `VITE_TEACHER_EMAIL` receives Teacher Portal access; all other accounts route strictly to the Student Portal.
- **Teacher Home:** Focused on Class Announcements, Class Rules (Add/Edit/Delete), and Daily Routines (with 100% completion confetti).
- **Student Points & Gamification:** XP progress bars, ranks (Level 1 Rookie to Level 5 Legend), automatic Achievement Badges, 2x Combo Streaks, Multi-Select Batch Awards, and a 10-second Undo toast.
- **Blackboard-Style Academic Suite:**
  - **Attendance Tracker:** `P / L / A / E` roll call, excuse notes, attendance %, and PDF/CSV export.
  - **Assignments Hub:** Create assignments with PDF worksheets, track submissions, and grade inline with 1-click Gradebook sync.
  - **Gradebook:** Weighted averages, letter grades (`A–F`), auto-synced Attendance & Behavior XP, and PDF Report Card / CSV export.
  - **Lesson Plans & PDF Hub:** Create, reorder, publish/unpublish lessons, attach PDFs (stored in IndexedDB), and view them in-app.
- **Cross-Device Sync & Offline Fallback:** Real-time Firestore sync (`classroomState`, `lessons`, `lessonProgress`) backed by `localStorage` and daily snapshots.

## Environment Variables
Copy `.env.example` to `.env` and fill in your Firebase project values:
```env
VITE_TEACHER_EMAIL=muhammad.mammdv@gmail.com
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

## Local Development & Testing
```bash
npm install
npm run dev
npm test
npm run build
```

## Vercel Deployment
1. Import the repository in Vercel (`Vite` preset, build command `npm run build`, output directory `dist`).
2. Add all 7 `VITE_*` environment variables in **Project Settings → Environment Variables**.
3. Add your `*.vercel.app` domain to **Firebase Console → Authentication → Settings → Authorized domains**.
4. Deploy `firestore.rules` to your Firestore database (`classpulse-lms-2026`).

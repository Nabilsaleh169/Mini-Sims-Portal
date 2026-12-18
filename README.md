# Mini-SIMS Portal

A compact Student Information Management portal that brings attendance, fee tracking, the timetable and alerts into one dashboard. Built as a front end final project with React, Redux and TypeScript.

Live project: [https://minisimsportal.netlify.app]
Presentation slides (PDF): [https://github.com/Nabilsaleh169/Mini-Sims-Portal/blob/main/Presentation.pdf]

## Features

- **Dashboard:** cards for fees due, attendance rate, next classes and notifications, plus a risk table that flags students who may be struggling.
- **Attendance:** students mark themselves present, late or absent for today (once per course). The admin can correct any record. Every mark and change is saved in an audit log.
- **Fees:** a student sends a payment, which stays pending. The admin is notified, then records or rejects it. Only a recorded payment changes the balance. Receipts can be previewed and downloaded as a PDF. (Demo only: no real money moves.)
- **Timetable:** day and week views, red warnings when two classes share a room at overlapping times, and an admin form to add or reschedule classes. A new time that still clashes is blocked.
- **Students:** the admin can add students with a fee invoice.
- **Roles:** Admin and Student. Students see only their own records and cannot open admin pages.
- **Risk scoring (rule-based):** a score out of 100 made of missed classes (50), unpaid fees (30) and lateness (20). 60 and above is High, 30 to 59 is Medium, below 30 is Low.
- **User experience:** loading skeletons, pop-up messages, empty states, form validation with inline errors, error banner with a Retry button, keyboard navigation, focus outlines, a skip link and ARIA labels.
- **Data handling:** Redux Toolkit slices, an Axios service layer with automatic retry for failed reads, and optimistic updates that are undone if saving fails.

## Tools and technologies

| Tool | Used for |
|---|---|
| React and TypeScript | Screens, with type checking |
| Redux Toolkit | Shared data (attendance, finance, schedule, notifications) |
| React Context | The logged-in user and role |
| React Router | Pages and protected routes |
| Tailwind CSS | Styling |
| Axios and JSON Server | Requests to a mock REST API |
| html2pdf.js | PDF receipts |
| date-fns | Readable dates |
| Vite | Build tool |
| Netlify | Hosting |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5173. This starts the app and JSON Server (the mock API, using `db.json`) together.

To make a production build: `npm run build`.

## Demo login

There is no password. On the login screen, choose **Log in as Admin**, or pick a student's name and choose **Log in as Student**.

This is a demo login only, so it is not real security. A real system needs passwords and a backend that checks permissions, because hiding pages in the front end does not protect the data.

## How the live site stores data

JSON Server cannot run on Netlify. In the built (live) version, the app uses a small replacement (`src/services/localApi.ts`) that starts with the sample data in `db.json` and saves changes in the visitor's browser. Each visitor therefore sees only their own changes. On a computer, `npm run dev` uses JSON Server as normal.

## Screenshots

| | |
|---|---|
| ![Login](Screenshots/01-login.png) | ![Student dashboard](Screenshots/02-student-dashboard.png) |
| ![Student attendance](Screenshots/03-student-attendance.png) | ![Student pays fees](Screenshots/04-student-pay-fees.png) |
| ![Admin dashboard](Screenshots/05-admin-dashboard.png) | ![Admin confirms payment](Screenshots/06-admin-confirm-payment.png) |
| ![Receipt](Screenshots/07-receipt.png) | ![Audit log](Screenshots/08-admin-attendance-audit-log.png) |
| ![Timetable clash](Screenshots/09-timetable-clash.png) | ![Students](Screenshots/10-students.png) |

## Project structure

```
src/
  components/   Skeleton loader and toast messages
  pages/        Dashboard, Attendance, Fees, Receipt, Timetable, Students, Login
  services/     Axios setup (api.ts), requests (sims.ts), browser data (localApi.ts)
  store/        Redux slices
  auth.tsx      Login state and role
db.json         Sample data for JSON Server
```

## Author

Nabil

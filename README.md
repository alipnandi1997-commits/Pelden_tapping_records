
Pelden Tapping Logger - Quick Start & Deployment
===============================================

This is a lightweight React + Vite project for the Pelden Tapping Logger app. It uses localStorage as a temporary backend.
To run locally:
1. Install Node.js (>=16) and npm.
2. In the project folder:
   npm install
   npm run dev
3. Open the URL shown in terminal (usually http://localhost:5173)

To deploy to Vercel (recommended):
1. Create a GitHub repo and push this project.
2. Sign in to vercel.com and import the GitHub repo.
3. Vercel will detect 'vite' and set build command `npm run build` and publish directory `dist`.
4. Deploy — you'll get a live URL. Open it on mobile and choose 'Add to Home Screen' to use like an app.

Notes & next steps:
- Current app uses localStorage: for multi-user live data you need a backend (Firebase or Google Sheets via AppSheet / API).
- I can set up Google authentication and Firebase Realtime DB or connect AppSheet to Google Sheets for you.
- The app includes PDF export using html2canvas + jsPDF (client-side).

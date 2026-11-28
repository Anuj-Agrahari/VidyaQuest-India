# Odisha VidyaQuest — Gamified Learning Platform for Rural Education (Govt. of Odisha)

Full-stack Smart India Hackathon (SIH) & Final Year Project implementing all 30 modules and 20 MongoDB/Mongoose collections for rural smart education.

## Architecture
- **Frontend (`client/`)**: React 18, Vite, Tailwind CSS, Lucide Icons, Web Speech API (STT + TTS in English/Hindi/Odia), Service Worker + `localStorage` Offline Sync Queue, and 2G/3G Low-Bandwidth Emergency Mode.
- **Backend (`server/`)**: Node.js + Express, JWT Role-Based Auth (OTP login for Student, Teacher, Parent, Admin), AI Personalized Learning & Prediction Engine, QR Code Attendance Generator (`qrcode`), and PDF Certificate Generator (`pdfkit`).
- **Database (`server/models/schemas.js` & `server/db/store.js`)**: All 20 Mongoose schemas (`Users`, `Students`, `Teachers`, `Schools`, `Subjects`, `Lessons`, `Videos`, `Quizzes`, `Questions`, `Achievements`, `Badges`, `Rewards`, `Leaderboard`, `Attendance`, `Homework`, `Progress`, `Coins`, `XP`, `Certificates`, `Notifications`). Automatically uses `MONGODB_URI` when configured, or falls back to a persistent JSON database (`server/data/db.json`) so it runs immediately with zero setup.

## Quick Start
```bash
# Development (API on :5000 + Vite on :5173)
npm run dev

# Production Build & Single-Port Server (:5000)
npm run build
npm start

# Run Automated API Integration Tests
npm test
```

## Optional Environment Variables
- `MONGODB_URI` — Connect to local or Atlas MongoDB
- `GEMINI_API_KEY` — Enable live Gemini responses in the AI Chatbot Tutor (falls back cleanly to offline multilingual tutor)
- `JWT_SECRET` — Custom JWT signing secret
- `PORT` — Server port (default `5000`)

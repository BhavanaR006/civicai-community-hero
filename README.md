# CivicAI — Community Hero

**Live Demo:** https://civicai-446925515478.asia-south1.run.app

An AI-powered hyperlocal civic issue reporting and tracking platform. Citizens photograph community problems, get instant AI analysis via Google Gemini, and track resolution through a gamified system.

**Built for the Vibe2Ship Hackathon — Problem Statement 2: Community Hero — Hyperlocal Problem Solver**

---

## Features

- **AI-Powered Issue Reporting** — Upload a photo of a civic issue, describe it, and Gemini 2.5 Flash auto-categorizes severity, assigns a department, and generates a summary
- **GPS Geolocation** — Automatically stamps reports with coordinates via the browser Geolocation API
- **Real-Time Issue Tracker** — Browse, filter, sort, upvote/verify, and update issue statuses
- **Impact Dashboard** — Visual analytics with bar charts, pie charts, resolution rates, and geographic hotspot clustering
- **Gamification & Leaderboard** — Hero Score system rewards reporting (+10 pts), verifying (+2 pts), receiving validations (+5 pts), and resolution (+50 pts)
- **Community Verification** — Issues with 3+ upvotes are auto-verified, adding credibility

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Tailwind CSS v4, Recharts, Motion (Framer Motion), Lucide Icons |
| Backend | Node.js, Express 4, SQLite3 |
| AI | Google Gemini 2.5 Flash (structured JSON output with image analysis) |
| Build | Vite 6, esbuild, tsx |
| Deployment | Docker, Google Cloud Run |

---

## Google Technologies Used

- **Google Gemini 2.5 Flash API** — Multimodal image + text analysis for civic issue categorization, severity scoring, and department routing
- **Google AI Studio** — Development, prompt engineering, and deployment workflow
- **Google Cloud Run** — Serverless container hosting (free tier)

---

## Getting Started

### Prerequisites

- Node.js 18+ (recommended: Node 20)
- A Google Gemini API key from [AI Studio](https://aistudio.google.com/apikey)

### Installation

```bash
# Clone the repository
git clone https://github.com/BhavanaR006/civicai-community-hero.git
cd civicai-community-hero

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

### Running Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

---

## Deployment (Google Cloud Run)

### Option A: Deploy from AI Studio

1. Import the project in Google AI Studio
2. Click "Deploy" and connect your Google Cloud account
3. Select Cloud Run with region `asia-south1`, memory `512MB`, min instances `0`
4. Deploy — you'll get a public URL

### Option B: Manual deploy via gcloud CLI

```bash
gcloud run deploy civicai --source . --region asia-south1 --allow-unauthenticated
```

Make sure the `GEMINI_API_KEY` environment variable is set in Cloud Run's configuration.

---

## Project Structure

```
civicai_community_hero/
├── server.ts              # Express backend + API routes + Gemini integration
├── src/
│   ├── App.tsx            # Main app with tab navigation
│   ├── main.tsx           # React entry point
│   ├── types.ts           # TypeScript interfaces
│   ├── index.css          # Tailwind CSS entry
│   └── components/
│       ├── Navbar.tsx             # Navigation + user profile
│       ├── IssueReportPage.tsx    # Photo upload + AI analysis form
│       ├── IssueTrackerPage.tsx   # Issue list with filters/voting
│       ├── ImpactDashboardPage.tsx # Analytics charts
│       └── GamificationPage.tsx   # Leaderboard + points system
├── Dockerfile             # Cloud Run container config
├── package.json           # Dependencies and scripts
├── vite.config.ts         # Vite + Tailwind plugin config
└── tsconfig.json          # TypeScript configuration
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/issues` | List all issues (supports `?category=` and `?severity=` filters) |
| POST | `/api/issues` | Submit new issue with image + Gemini AI analysis |
| POST | `/api/issues/:id/upvote` | Upvote/verify an issue |
| POST | `/api/issues/:id/status` | Update issue status (Reported/Under Review/Resolved) |
| GET | `/api/leaderboard` | Top 10 users by Hero Score |
| GET | `/api/dashboard/stats` | Aggregated analytics for the dashboard |

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | Yes | Google Gemini API key from AI Studio |
| `PORT` | No | Server port (default: 3000, auto-injected by Cloud Run) |
| `NODE_ENV` | No | Set to `production` for production builds |

---

## Credits

- **AI Engine**: Google Gemini 2.5 Flash
- **Development Platform**: Google AI Studio
- **Hosting**: Google Cloud Run
- **Frontend**: React, Tailwind CSS, Recharts, Motion, Lucide React
- **Backend**: Express.js, SQLite3
- **Build Tools**: Vite, esbuild, TypeScript

---

## License

MIT

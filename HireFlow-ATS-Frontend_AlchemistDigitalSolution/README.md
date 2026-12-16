# HireFlow — Multi-Tenant ATS & Interview Scheduling Frontend

HireFlow is a responsive, multi-tenant Applicant Tracking System (ATS) and self-service interview scheduling web application built with **React**, **React Router**, and **Tailwind CSS**. It includes a clean REST API adapter layer driven by environment variables alongside a realistic mock data adapter so teams and reviewers can test every workflow immediately.

## Live Demo & Repository

- **Repository:** `https://github.com/iramjaved44/HireFlow-ATS-Frontend_AlchemistDigitalSolution`
- **Live Deployment:** `https://hireflow-ats-frontendalchemistdigit.vercel.app` (Deploy directly to Vercel or Netlify)

## Core Features

1. **Home Landing & Multi-Tenant Entry**
   - Clean product overview with direct quick-access links to live company career boards (`/careers/acmecorp`, `/careers/nimbuscloud`), candidate application tracking (`/track/APP-1001`), self-service interview booking (`/schedule/tok-sarah-982`), and one-click demo logins for **Admin**, **Recruiter**, and **Interviewer** roles.
2. **Public Career Portal & Multi-Step Job Application Flow (`/careers/:companySlug`)**
   - Branded multi-tenant career page with live search, department filter, workplace type filter (`Remote`, `Hybrid`, `On-site`), and salary range badges.
   - Slide-over Job Details & Multi-Step Application Drawer with client-side validation (full name, email, phone, portfolio/GitHub URL, cover note, and PDF/DOCX resume upload with file size/type validation and upload progress bar).
   - Instant generation of a trackable Application ID (`APP-XXXX`) upon submission.
3. **Public Candidate Application Status Tracker (`/track/:applicationId`)**
   - Lookup any application by ID to view current stage progression (`Applied` → `Screening` → `Technical Interview` → `Offer`), applied role, company details, and scheduled interview info.
4. **Recruiter Workspace, JWT Auth & Drag-and-Drop Kanban Board (`/workspace/pipeline`)**
   - Login and Company Signup pages storing JWT tokens and tenant context in `localStorage`.
   - Role-aware navigation (`Admin`, `Recruiter`, `Interviewer`) with protected route guards.
   - Interactive HTML5 Drag-and-Drop Candidate Pipeline Board across five stages (`Applied`, `Screening`, `Technical Interview`, `Offer`, `Rejected`).
   - Optimistic UI updates when moving cards across columns paired with `PATCH /api/applications/:id/stage` and automatic rollback + error toast if the server fails (includes a "Simulate API Error" toggle in the toolbar to test rollback behavior).
   - Slide-over **Candidate Profile & Evaluation Drawer** with resume preview/download, chronological activity timeline, internal team notes, and structured 1–5 star interview scorecards (`Technical Skills`, `Communication`, `Problem Solving`).
5. **Interactive Interview Slot Booking & Calendar Management**
   - **Interviewer Availability Manager (`/workspace/availability`)**: Add or block weekly interview time slots by day of week and time window, plus copy candidate self-service booking links.
   - **Self-Service Interview Booking Page (`/schedule/:bookingToken`)**: Shortlisted candidates view open interviewer slots automatically converted to their local browser timezone, select a slot, and confirm with instant meeting link details.
6. **Hiring Analytics Dashboard (`/workspace/dashboard`)**
   - Displays Total Active Jobs, New Applicants This Week, Average Time-to-Hire, Stage-by-Stage Conversion Funnel Chart, and Upcoming Interviews Today.

## Screenshots

### Career Portal
Public Career Portal where candidates can browse jobs and apply.
![Career Portal](career-portal.png)

### Kanban Board
Recruiter Drag-and-Drop Pipeline to move candidates from one stage to another.
![Kanban Board](kanban.png)

### Interview Scheduler
Interviewer Availability and Candidate Self-Service Interview Booking.
![Interview Scheduler](scheduler.png)

### Analytics Dashboard
Complete hiring report, Conversion Funnel and today's interviews.
![Analytics Dashboard](analytics.png)

## Note on Resume Upload (Mock Mode)

Resume upload is implemented with full client-side validation (PDF/DOCX only, max 5 MB) and upload progress + verified state. In Mock Mode (VITE_USE_MOCK=true), there is no real backend, so the file metadata (file name, size, type) is stored with the application. In production, the same form submits via FormData to POST /api/applications for real backend storage and preview/download.

## Environment Setup

Copy `.env.example` to `.env` and configure your API connection:

```bash
cp .env.example .env
```

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_USE_MOCK=true
```

- Set `VITE_USE_MOCK=true` (default) to run standalone with persistent `localStorage` mock seed data.
- Set `VITE_USE_MOCK=false` and point `VITE_API_BASE_URL` to your running Backend Track REST server to switch to live network requests.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Expected REST API Endpoint Contract

All network calls are centralized in `src/services/api.js`. When `VITE_USE_MOCK=false`, the client sends standard JSON `fetch` requests with `Authorization: Bearer <token>` headers to the endpoints below:

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Authenticate user (`email`, `password`) and return `{ token, user, tenant }` |
| `POST` | `/api/auth/signup` | Public | Register a new company workspace and Admin user |
| `GET` | `/api/careers/:companySlug` | Public | Fetch company profile and active job openings |
| `POST` | `/api/careers/:companySlug/jobs/:jobId/apply` | Public | Submit candidate application (`multipart/form-data` or JSON payload) |
| `GET` | `/api/applications/track/:applicationId` | Public | Retrieve public stage progress for an application ID |
| `GET` | `/api/jobs` | JWT | List all job openings for the authenticated tenant |
| `POST` | `/api/jobs` | JWT (`Admin`, `Recruiter`) | Create a new job opening |
| `GET` | `/api/applications?jobId=:id` | JWT | List candidates/applications for a specific job or all tenant jobs |
| `PATCH` | `/api/applications/:id/stage` | JWT (`Admin`, `Recruiter`) | Move candidate to a new pipeline stage (`{ stage }`) |
| `POST` | `/api/applications/:id/notes` | JWT | Add an internal team note to a candidate profile |
| `POST` | `/api/applications/:id/scorecards` | JWT | Submit or update a 1–5 interview evaluation scorecard |
| `GET` | `/api/availability` | JWT | Fetch weekly interviewer availability slots |
| `POST` | `/api/availability` | JWT | Add a new weekly interview slot (`{ dayOfWeek, startTime, endTime }`) |
| `PATCH` | `/api/availability/:id/toggle` | JWT | Block or unblock an existing weekly slot |
| `GET` | `/api/schedule/:bookingToken` | Public | Fetch candidate interview context and open interviewer slots |
| `POST` | `/api/schedule/:bookingToken/book` | Public | Confirm a self-service interview time slot (`{ slotId, date, timezone }`) |
| `GET` | `/api/analytics/overview` | JWT | Retrieve dashboard KPIs, conversion funnel counts, and today's interviews |

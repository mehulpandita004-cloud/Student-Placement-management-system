# PlaceMate AI — Student Placement Management System

PlaceMate AI is a modern React + Tailwind CSS campus placement management platform for students, training & placement (T&P) officers, and campus recruiters.

## Key Features

- **Public Landing Page (`/`)**: Sticky responsive navigation, Hero section with SaaS dashboard preview, Features showcase, 4-step How It Works timeline, About & Mission/Vision section, and corporate footer.
- **Companies Explorer (`/companies` & `/companies/:slug`)**: Searchable directory of 12 campus recruiters (Google, Microsoft, Amazon, Infosys, TCS, Accenture, Wipro, Cognizant, Deloitte, Capgemini, IBM, Adobe) with industry & type filters, saved/bookmarked companies, detailed interview preparation profiles, **AI Company Matcher**, and **AI Resume Analyzer** (preview heuristics with ready-to-deploy Gemini Edge Function).
- **Admin & Placement Cell Suite (`/admin`)**:
  - **Dashboard (`/admin`)**: Placement KPIs, Recharts monthly placement trends, branch-wise conversion bar chart, active drives, and recent placement activities.
  - **Student Management (`/students`)**: Search & filter by branch/CGPA/status, add/edit/delete students, bulk CSV import (with sample template), and CSV export.
  - **Placement Drives (`/drives`)**: Company-linked recruitment drives, detail drawer, and sample drive creation.
  - **Applications (`/applications`)**: Candidate pipeline with stage filters (`Applied`, `Shortlisted`, `Technical Round`, `HR Round`, `Offer`) and stage progression.
  - **Analytics (`/analytics`)**: Branch-wise placement rates, role category distribution, and round conversion funnel.
  - **Settings (`/settings`)**: Placement policy defaults, Supabase readiness status, Gemini AI toggles, and customizable notification templates.
- **Authentication & Demo Mode (`/login`, `/register`)**: Role-aware onboarding for Students and Placement Officers with Supabase Auth integration and local development auto-login (`VITE_AUTO_LOGIN`).

## Tech Stack

- **Frontend**: React 19, Vite 8, React Router DOM
- **Styling & Icons**: Tailwind CSS v4, Lucide React
- **Charts**: Recharts
- **Backend & AI (Optional / Ready to Connect)**: Supabase (Auth + PostgreSQL + RLS in `supabase/schema.sql`), Gemini API via server-side Edge Function (`supabase/functions/gemini-assistant/index.ts`)

## Local Development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` if you want to customize local flags or connect Supabase:

```bash
cp .env.example .env.local
```

> **Note:** Without Supabase credentials configured, the app runs safely in preview mode using illustrative sample data and local browser storage.

## Scripts

- `npm run dev` — Start local Vite dev server
- `npm run lint` — Run `oxlint`
- `npm run build` — Build production bundle to `dist/`
- `npm run preview` — Preview production build locally

## Deployment

Both `vercel.json` and `netlify.toml` are included with SPA fallback rewrites (`/* -> /index.html`) for React Router routes. Push this repository to GitHub and import it into Vercel or Netlify (build command: `npm run build`, output directory: `dist`).

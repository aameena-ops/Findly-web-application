# FINDLY — Campus Lost & Found Matcher

FINDLY is a full-stack campus Lost & Found web application built with React, TypeScript, Vite, Express, Three.js, and Firebase (Authentication + Cloud Firestore). Students and campus administrators can submit lost and found item reports, browse and filter listings, review automated match suggestions with transparent scoring factors, exchange verification inquiries, and record confirmed returns.

---

## Main Features

- **Google Campus Sign-In & Role Access**: Authenticated sessions via Firebase Authentication (`GoogleAuthProvider`). Supports student and campus administrator roles backed by `admins/{uid}` and enforced by `firestore.rules`.
- **Lost & Found Reporting**: Interactive submission forms for both lost and found items with category selection tiles, live 3D clay item preview, colour swatches, location/date validation, drag-and-drop image compression (`PNG`/`JPEG`/`WebP`, max 10 MB input, resized to fit Firestore document limits), duplicate-submit protection, and automatic post-submit matching.
- **Browse & Search**: Filter campus listings by type (lost/found), category, status, and keyword search.
- **Smart Matching Engine**:
  - **Rule-Based Matching (default)**: Runs on the Express server (`server/smartMatcher.ts`) via `POST /api/ai/match`. Strips personal contact fields before scoring and evaluates pairs across Item Name (25 pts), Description (25 pts), Category (20 pts), Location (15 pts), Date (10 pts), and Colour (5 pts), capped at 96 and rejecting colour-only matches.
  - **Optional Gemini AI Matching**: Enabled server-side by setting `USE_GEMINI_AI="true"` and configuring `GEMINI_API_KEY` (`server/geminiMatcher.ts`). Uses `@google/genai` on the server only — the API key is never exposed to browser code.
- **Match Review & Notifications**: Side-by-side comparison cards with interactive 3D match animation, factor breakdowns, owner alerts stored in Firestore `notifications`, and confirm/reject review actions.
- **Return & Reunion Workflow**: After a match is confirmed (or claimed/admin-verified), owners or admins record handoff verification notes to mark reports as `Returned` and display the return confirmation experience.
- **Privacy-Separated Contact Info & Inquiries**: Reporter emails and phone numbers are stored in `reports/{reportId}/contact/info` (accessible only to the owner and admins), while students communicate through `reports/{reportId}/inquiries`.
- **My Reports & Profile**: Owners can filter, edit active reports (including clearing optional holding locations), track match alerts, and update their display name.
- **Admin Desk**: Restricted view for campus administrators to update report statuses, edit desk notes, review/override match decisions, and delete reports.
- **Optional Sample Data Seeding**: Fictional demonstration records (`src/lib/sampleData.ts`) are loaded **only** when triggered explicitly by a user, never automatically on page load.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript 7, Vite 8, Tailwind CSS v4, `lucide-react` |
| 3D & Graphics | Three.js, `@react-three/fiber` v9, custom Retro Pop SVG editorial graphics |
| Backend Server | Express 4, `tsx`, `dotenv` (serves `/api/*` and mounts Vite middleware in dev or `dist/` in prod) |
| Database & Auth | Firebase 13 (Google Authentication + Cloud Firestore) |
| Optional AI | `@google/genai` (server-side only when `USE_GEMINI_AI="true"`) |
| Validation & Rules | ESLint 10 + `@firebase/eslint-plugin-security-rules` |

---

## Project Structure

```text
.
├── server.ts                       # Express server (/api/health, /api/ai/match, Vite dev / dist prod)
├── server/
│   ├── smartMatcher.ts             # Default rule-based lost/found matcher
│   └── geminiMatcher.ts            # Optional server-side Gemini AI matcher
├── src/
│   ├── App.tsx                     # Root app shell, auth listener, routing, Firestore subscriptions
│   ├── main.tsx                    # React entry point
│   ├── index.css                   # Tailwind CSS v4 theme tokens (Retro Pop palette) and animations
│   ├── types.ts                    # Shared TypeScript interfaces
│   ├── constants.ts                # Categories, colours, statuses, campus locations
│   ├── assets/images/              # Bundled editorial and demo item photographs
│   ├── lib/
│   │   ├── firebase.ts             # Firebase app, Auth, Firestore initialization & error helper
│   │   ├── firestoreService.ts     # All Firestore CRUD, batch writes, listeners & match persistence
│   │   ├── imageUtils.ts           # Client-side image compression & safe URL validation
│   │   └── sampleData.ts           # Fictional demonstration dataset (manual load only)
│   └── components/
│       ├── HomeDashboard.tsx       # Homepage overview, process section & charts
│       ├── BrowsePage.tsx          # Searchable, filterable campus listings
│       ├── ReportFormPage.tsx      # Lost & Found forms with 3D category preview
│       ├── AIMatchingPage.tsx      # Smart Matches comparison & review page
│       ├── ItemDetailPage.tsx      # Item details, protected contact info, inquiries & matches
│       ├── MyReportsPage.tsx       # Owner report management & edit modal
│       ├── AdminPage.tsx           # Admin moderation desk
│       ├── ProfilePage.tsx         # User profile & notification history
│       ├── SignInGate.tsx          # Google sign-in screen
│       ├── Navbar.tsx              # Sticky navigation & account dropdown
│       ├── NotificationsMenu.tsx   # Real-time match alerts popover
│       ├── ConfirmReturnModal.tsx  # Return verification dialog
│       ├── ReturnSuccessModal.tsx  # Return confirmation dialog & reunion animation
│       ├── ReportCard.tsx          # Listing summary card
│       ├── ItemMedia.tsx           # Safe image renderer with category fallback
│       ├── StatsChartsSection.tsx  # Summary statistics charts
│       ├── RetroPopGraphics.tsx    # Editorial vector illustrations & dividers
│       ├── EmptyStateCard.tsx      # Empty-state visual card
│       ├── ErrorBoundary.tsx       # Top-level React error boundary
│       ├── CategoryIcon.tsx        # Category icon mapping
│       ├── StatusLabel.tsx         # Status badge display
│       ├── matchVisuals.tsx        # Score ring & factor parsing helpers
│       └── three/                  # Lazy-loaded 3D clay scenes, models & mini illustrations
├── firebase-applet-config.json     # Firebase web client configuration (non-secret browser config)
├── firebase-blueprint.json         # Firestore entity & collection schema blueprint
├── firestore.rules                 # Cloud Firestore security rules
├── eslint.config.js                # ESLint config for Firestore security rules
├── metadata.json                   # App metadata
├── .env.example                    # Placeholder environment variable template
└── package.json                    # Scripts and dependencies
```

---

## Getting Started

### Prerequisites

- **Node.js**: v22+ (tested in workspace with `v22.24.0` and `npm 10.9.9`)
- A **Firebase project** with **Google Authentication** and **Cloud Firestore** enabled

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` (`.env*` files are excluded from Git by `.gitignore`):

```bash
cp .env.example .env
```

Available variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `USE_GEMINI_AI` | `"false"` | Set to `"true"` to enable server-side Gemini AI matching instead of the default rule-based matcher. |
| `GEMINI_API_KEY` | placeholder | Required **only** when `USE_GEMINI_AI="true"`. Keep private on the server; never expose to the client. |
| `APP_URL` | `http://localhost:3000` | Public URL where the app is hosted. |
| `NODE_ENV` | `"development"` | Set to `"production"` when serving the compiled `dist/` frontend. |

### 3. Firebase Configuration

1. Confirm `firebase-applet-config.json` points to your Firebase project and Firestore database ID (`src/lib/firebase.ts` reads this file directly and passes `firestoreDatabaseId` to `getFirestore`).
2. Ensure **Google** is enabled under **Firebase Console → Authentication → Sign-in method**.
3. Add your development and production hostnames to **Authorized domains** in Firebase Authentication.
4. Deploy `firestore.rules` to your Firebase project before production use.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Express server (`tsx server.ts`) with Vite dev middleware on port `3000`. |
| `npm run build` | Builds the frontend bundle into `dist/` using Vite. |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`). |
| `npx eslint firestore.rules` | Validates `firestore.rules` using `@firebase/eslint-plugin-security-rules`. |
| `npm start` | Runs `node server.ts` (note: set `NODE_ENV=production` after `npm run build`, and verify your Node.js runtime supports direct `.ts` execution or run via `npx tsx server.ts`). |
| `npm run clean` | Removes build output (`dist/`). |

---

## API Endpoints

- `GET /api/health` — Returns `{ ok, service, matchingEngine }` indicating whether `rule-based` or `gemini-ai` matching is active.
- `POST /api/ai/match` — Accepts active lost/found report summaries (sanitized server-side to strip contact PII), evaluates candidate pairs, and returns scored matches with explanations and cautionary notes.

---

## Firestore Collections

- `reports/{reportId}` — Public campus lost and found item reports (no personal contact fields).
- `reports/{reportId}/contact/{contactId}` — Protected reporter contact details (owner and admin read access).
- `reports/{reportId}/inquiries/{inquiryId}` — Verification and claim messages sent to report owners.
- `matches/{matchId}` — Scored match suggestions and human review decisions.
- `notifications/{notificationId}` — Owner alerts for newly identified potential matches.
- `users/{userId}` — Non-PII user display profile and role.
- `users/{userId}/private/{docId}` — Private user email record.
- `admins/{userId}` — Authorized administrator membership documents.
- `appConfig/{docId}` — One-time sample data seed sentinel.

---

## Author

Shaik Mohammed Aameena Thabassum

# DScribe — Patient Admission Management System

An enterprise-grade, full-stack **Patient Admission Management System** built with **React 19**, **FastAPI**, **Pydantic v2**, and **MongoDB Atlas**. Designed for hospital staff to manage patient admissions, ward/department/doctor assignments, search and multi-criteria filtering, patient record updates, atomic discharges, and permanent deletions with strict dual-layer (client + server) validation.

---

## Live Deployment

| Service | URL | Notes |
|---|---|---|
| **Frontend (Vercel)** | https://d-scribe-patient-admission-manageme.vercel.app/ | React 19 SPA with SPA rewrite rules (`vercel.json`) |
| **Backend API (Render)** | https://dscribe-patient-admission-management-md71.onrender.com | FastAPI + Uvicorn |
| **Health Check** | https://dscribe-patient-admission-management-md71.onrender.com/api/v1/health | Returns `{"status": "ok"}` |
| **API Docs (Swagger)** | https://dscribe-patient-admission-management-md71.onrender.com/docs | Interactive OpenAPI documentation |

> **Cold-Start Note:** The backend runs on Render's free tier and sleeps after inactivity. The first request after idle may take up to ~50 seconds; the frontend Axios client is configured with a 60-second timeout and user-friendly retry messaging.

---

## Architecture Overview

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                        Frontend (Vercel / React 19)                     │
│  React Router · TanStack Query · React Hook Form · Zod · Tailwind v4    │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ HTTPS / JSON (Axios, 60s timeout)
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       Backend API (Render / FastAPI)                    │
│  CORS Middleware · Request Logging · Unified Error Envelope             │
│  Pydantic v2 Schemas · Service Layer · Asia/Kolkata Date Validation     │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ PyMongo (Indexed Queries)
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       Database (MongoDB Atlas)                          │
│  Collections: patients · wards · departments · doctors                  │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Features & Capabilities

### Core Workflows
- **Dashboard & Live Metrics:** Real-time admission counts, discharged counts, today's admissions, and visual breakdowns powered by `/api/v1/dashboard/stats` and Recharts.
- **Patient Admission (`Add Patient`):** Admit new patients with automatic `Admitted` status initialization and `Asia/Kolkata` (IST) default admission date.
- **Patient Directory (`View All Patients`):** Paginated list displaying all 8 required fields (`Name`, `Age`, `Gender`, `Ward`, `Department`, `Doctor`, `Admission Date`, `Status`) with serial numbering and quick actions.
- **Multi-Criteria Filtering:** Combinable server-side filters for **Ward**, **Department**, **Doctor**, **Status**, and **Today's Admissions** (`Asia/Kolkata`).
- **Cascading Department → Doctor Selection:** Selecting a department dynamically filters available doctors on both client and server, and the backend rejects mismatched doctor–department pairs.
- **Debounced Name Search:** Case-insensitive search by patient name (`re.escape`-sanitized regex on the backend).
- **Edit Patient:** Update patient demographics, ward, department, doctor, and admission date while preserving admission status.
- **Atomic Discharge Workflow:** Mark an `Admitted` patient as `Discharged` via a confirmation modal and an atomic conditional `find_one_and_update` (`409 Conflict` if already discharged).
- **Permanent Delete (with Confirmation):** Remove patient records via a confirmation dialog with automatic pagination fallback when deleting the last item on a page.
- **CSV Export:** Export filtered patient records directly from the Patient List view.
- **Responsive Design:** Collapsible dark-navy sidebar drawer on mobile, responsive filter grid, desktop data table (`md:block`), and mobile card layout (`md:hidden`).

---

## Dual-Layer Validation Matrix

Validation is enforced independently on **both Frontend (Zod + React Hook Form)** and **Backend (Pydantic v2 + Service Layer)**:

| Field | Frontend Rule | Backend Rule |
|---|---|---|
| **Name** | Required, 2–80 chars, English letters & single spaces (`^[A-Za-z]+( [A-Za-z]+)*$`) | Trimmed, 2–80 chars, letters & single spaces only |
| **Age** | Required, whole number `0–120` | Strict integer `0–120` (booleans/strings rejected) |
| **Gender** | Required, enum (`Male`, `Female`, `Other`) | Strict `Literal["Male", "Female", "Other"]` |
| **Ward** | Required, valid selection | Valid `ObjectId` & verified in `wards` collection |
| **Department** | Required, valid selection | Valid `ObjectId` & verified in `departments` collection |
| **Doctor** | Required, filtered by Department | Valid `ObjectId`, exists in `doctors`, and belongs to `department_id` |
| **Admission Date** | Required, valid calendar date (`YYYY-MM-DD`), not future (IST) | Valid ISO date `>= 1900-01-01` and `<= today_ist()` |
| **Extra Fields** | Stripped by schema | Rejected (`ConfigDict(extra="forbid")`) |

All API errors—including validation, invalid IDs, missing references, and conflicts—return a consistent structured JSON envelope:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "fields": {
      "age": "Age must be between 0 and 120"
    }
  }
}
```

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 6, Tailwind CSS v4, React Router v7, TanStack Query v5, React Hook Form v7, Zod v4, Axios, Lucide React, Recharts |
| **Backend** | Python, FastAPI, Pydantic v2, `pydantic-settings`, PyMongo, Uvicorn, `tzdata` (`Asia/Kolkata` timezone support) |
| **Database** | MongoDB Atlas (persistent storage across server restarts, indexed lookups) |
| **Quality & Testing** | Vitest, React Testing Library, ESLint, Prettier, Pytest, HTTPX, Ruff, GitHub Actions CI |

---

## Project Structure

```text
Dscribe/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── router.py              # API v1 router & /health endpoint
│   │   │   └── v1/
│   │   │       ├── dashboard.py       # /dashboard/stats endpoint
│   │   │       ├── lookups.py         # /wards, /departments, /doctors endpoints
│   │   │       └── patients.py        # /patients CRUD + /discharge endpoints
│   │   ├── core/
│   │   │   ├── config.py              # Environment configuration (pydantic-settings)
│   │   │   ├── dates.py               # Asia/Kolkata (IST) date helpers
│   │   │   ├── exceptions.py          # AppError & unified exception handlers
│   │   │   ├── logging.py             # Request logging middleware
│   │   │   └── object_id.py           # Safe MongoDB ObjectId parser
│   │   ├── database/
│   │   │   ├── connection.py          # Singleton MongoClient & index creation
│   │   │   └── seed.py                # Idempotent database seeder
│   │   ├── dependencies/
│   │   │   └── database.py            # FastAPI DbDep injection
│   │   ├── schemas/                   # Pydantic v2 request/response models
│   │   └── services/                  # Business logic & MongoDB queries
│   ├── tests/                         # Pytest API & validation test suite
│   ├── pyproject.toml
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/                       # App shell, routes, 404 page
│   │   ├── components/
│   │   │   ├── common/                # Reusable UI primitives (Button, Input, Select, ConfirmDialog, etc.)
│   │   │   └── layout/                # DashboardLayout, Header, Sidebar, Footer
│   │   ├── constants/                 # Routes, query keys, status constants
│   │   ├── features/patients/         # Pages, components, hooks, services, Zod schema & tests
│   │   ├── lib/                       # Axios instance & error normalizer
│   │   ├── styles/                    # Tailwind CSS v4 theme & design tokens
│   │   └── utils/                     # IST date helpers, debounce, CSV export
│   ├── vercel.json                    # Vercel SPA rewrite configuration
│   ├── package.json
│   └── .env.example
└── README.md
```

---

## API Reference (Base: `/api/v1`)

| Method | Endpoint | Description | Success Status |
|---|---|---|---|
| `GET` | `/health` | Service health check | `200 OK` |
| `GET` | `/dashboard/stats` | Aggregated patient counts and trend statistics | `200 OK` |
| `GET` | `/wards` | List all hospital wards | `200 OK` |
| `GET` | `/departments` | List all medical departments | `200 OK` |
| `GET` | `/doctors` | List doctors (optional `?department_id=` filter) | `200 OK` |
| `POST` | `/patients` | Admit a new patient (status initialized to `Admitted`) | `201 Created` |
| `GET` | `/patients` | Paginated patient list (`search`, `ward_id`, `department_id`, `doctor_id`, `status`, `admission_date`, `page`, `limit`) | `200 OK` |
| `GET` | `/patients/{patient_id}` | Retrieve a single patient record | `200 OK` |
| `PUT` | `/patients/{patient_id}` | Update patient details (status unchanged) | `200 OK` |
| `DELETE` | `/patients/{patient_id}` | Permanently delete a patient record | `204 No Content` |
| `PATCH` | `/patients/{patient_id}/discharge` | Atomically mark an admitted patient as `Discharged` (`409` if already discharged) | `200 OK` |

---

## Local Setup & Running

### Prerequisites
- **Python** 3.11+
- **Node.js** 18+ and **npm**
- **MongoDB** (MongoDB Atlas URI or local MongoDB instance)

### 1. Backend Setup

```bash
cd backend
python -m venv .venv

# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
```

Configure `backend/.env` with your MongoDB connection string and allowed CORS origin(s), then seed the database (idempotent—safe to run multiple times):

```bash
python -m app.database.seed
```

Start the FastAPI development server:

```bash
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The frontend runs on `http://localhost:5173` and connects to `http://localhost:8000/api/v1` by default.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
|---|---|---|
| `APP_NAME` | Application title | `DScribe Patient Admission Management System` |
| `ENVIRONMENT` | Runtime environment | `development` / `production` |
| `MONGODB_URI` | MongoDB connection URI | `mongodb+srv://<user>:<password>@cluster.mongodb.net/` |
| `MONGODB_DB_NAME` | Primary database name | `dscribe_patients` |
| `MONGODB_TEST_DB_NAME` | Isolated database for Pytest | `dscribe_patients_test` |
| `CORS_ORIGINS` | Comma-separated allowed origins | `http://localhost:5173` |
| `LOG_LEVEL` | Logging verbosity | `INFO` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
|---|---|---|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:8000/api/v1` |

---

## Testing, Linting & Build Verification

### Backend
```bash
cd backend
ruff check .
ruff format --check .
pytest -v
```
> Note: The backend test suite connects to `MONGODB_TEST_DB_NAME` via `MONGODB_URI` to test real MongoDB queries and constraints.

### Frontend
```bash
cd frontend
npm test
npm run lint
npm run format:check
npm run build
```

---

## Screenshots

> Add captured screenshots of the live application before final submission:

- **Desktop Patient List:** `<!-- Add screenshot path or URL -->`
- **Add / Edit Patient Form:** `<!-- Add screenshot path or URL -->`
- **Mobile Responsive View:** `<!-- Add screenshot path or URL -->`

---

## Design Decisions & Known Limitations

- **Synchronous PyMongo with `def` FastAPI Routes:** PyMongo is blocking; using standard `def` route handlers allows FastAPI to execute database operations in its worker threadpool without blocking the async event loop.
- **IST (`Asia/Kolkata`) Date Boundary:** Both client (`Intl.DateTimeFormat`) and server (`zoneinfo` + `tzdata`) evaluate "today" in `Asia/Kolkata`, preventing UTC-hosted servers from rejecting valid same-day admissions.
- **Atomic Discharge Transition:** `find_one_and_update` filters on `{"_id": oid, "status": "Admitted"}` so concurrent discharge requests cannot both succeed.
- **Single-Pass Lookup Resolution:** Patient list serialization fetches `wards`, `departments`, and `doctors` once per request instead of issuing per-row lookup queries.
- **Authentication Scope:** Login/signup and RBAC are intentionally omitted per Round 1 task guidelines; intended for demo data only.

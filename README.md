# DScribe – Patient Admission Management System

A full-stack Patient Admission Management System built with React, Vite, Tailwind CSS, FastAPI, Pydantic v2, and MongoDB Atlas.

## Features

- **Patient Admission & Editing:** Admit new patients and update existing patient records with independent frontend (Zod) and backend (Pydantic v2) validation.
- **Cascading Department → Doctor Selection:** Selecting a department filters available doctors on both client and server, and enforces doctor–department integrity.
- **Atomic Discharge Workflow:** Discharge admitted patients via a single atomic conditional database update (`409 Conflict` if already discharged) with confirmation dialog.
- **Permanent Delete:** Delete patient records with confirmation modal and automatic pagination adjustment.
- **Search, Combinable Filters & Pagination:** Debounced name search (`re.escape`-safe), combinable Ward / Department / Doctor filters, and server-side pagination.
- **Responsive Design:** Dark navy sidebar (collapsible drawer on mobile), desktop data table, and mobile card layout (360px, 768px, 1280px).

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, React Hook Form, Zod, Axios, TanStack Query, Lucide React
- **Backend:** Python, FastAPI, Pydantic v2, pydantic-settings, PyMongo, Uvicorn, `tzdata` (`Asia/Kolkata` timezone validation)
- **Database:** MongoDB Atlas
- **Tooling & Testing:** Ruff, ESLint, Prettier, Pytest + HTTPX

## Folder Structure

```text
Dscribe/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── router.py
│   │   │   └── v1/
│   │   │       ├── lookups.py
│   │   │       └── patients.py
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── dates.py
│   │   │   ├── exceptions.py
│   │   │   ├── logging.py
│   │   │   └── object_id.py
│   │   ├── database/
│   │   │   ├── connection.py
│   │   │   └── seed.py
│   │   ├── dependencies/
│   │   │   └── database.py
│   │   ├── schemas/
│   │   │   ├── lookup.py
│   │   │   └── patient.py
│   │   ├── services/
│   │   │   ├── lookup_service.py
│   │   │   └── patient_service.py
│   │   └── main.py
│   ├── tests/
│   │   ├── conftest.py
│   │   ├── test_health.py
│   │   ├── test_lookups.py
│   │   └── test_patients.py
│   ├── pyproject.toml
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   └── layout/
│   │   ├── constants/
│   │   ├── features/patients/
│   │   ├── lib/
│   │   ├── styles/
│   │   └── utils/
│   ├── vercel.json
│   ├── package.json
│   └── .env.example
└── docs/
    └── spec.md
```

## Local Setup

### 1. Backend

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env with your MongoDB Atlas URI
```

Seed the database (idempotent — safe to run multiple times):

```bash
python -m app.database.seed
```

Run the backend server:

```bash
uvicorn app.main:app --reload --port 8000
```

Run backend tests and lint checks:

```bash
ruff check .
ruff format --check .
pytest -v
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Run frontend checks and build:

```bash
npm run lint
npm run format:check
npm run build
```

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
|---|---|---|
| `APP_NAME` | Application title | `DScribe Patient Admission Management System` |
| `ENVIRONMENT` | Runtime environment | `development` / `production` |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |
| `MONGODB_DB_NAME` | Primary database name | `dscribe_patients` |
| `MONGODB_TEST_DB_NAME` | Isolated database for Pytest | `dscribe_patients_test` |
| `CORS_ORIGINS` | Comma-separated allowed origins | `http://localhost:5173` |
| `LOG_LEVEL` | Logging level | `INFO` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
|---|---|---|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:8000/api/v1` |

## API Endpoints (Base `/api/v1`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET` | `/wards` | List all wards |
| `GET` | `/departments` | List all departments |
| `GET` | `/doctors` | List doctors (optional `department_id`) |
| `POST` | `/patients` | Admit a new patient (`201`) |
| `GET` | `/patients` | List patients (`search`, `ward_id`, `department_id`, `doctor_id`, `page`, `limit`) |
| `GET` | `/patients/{id}` | Get single patient |
| `PUT` | `/patients/{id}` | Update patient details (status unchanged) |
| `DELETE` | `/patients/{id}` | Permanently delete patient (`204`) |
| `PATCH` | `/patients/{id}/discharge` | Atomically mark admitted patient as discharged (`409` if already discharged) |

## Design Decisions & Assumptions

- **Synchronous PyMongo + `def` FastAPI routes:** PyMongo is blocking; using `def` lets FastAPI run handlers in its threadpool without stalling the event loop.
- **IST (`Asia/Kolkata`) date validation:** Both frontend (`Intl.DateTimeFormat`) and backend (`zoneinfo` + `tzdata`) evaluate "today" in `Asia/Kolkata` so UTC Render servers never reject valid same-day admissions.
- **Atomic discharge update:** `find_one_and_update` filters on `status: "Admitted"` so concurrent discharge requests cannot both succeed.
- **Unified error envelope:** Every API error (including Pydantic 422 validation errors) returns `{ "error": { "code", "message", "fields" } }`.
- **Single-pass lookup resolution:** Patient list queries load the small `wards`, `departments`, and `doctors` collections once instead of running per-row queries.

## Live URLs

- **Frontend (Vercel):** `<add-your-vercel-url>`
- **Backend (Render):** `<add-your-render-url>/api/v1/health`

## Screenshots

- `<add-desktop-patient-list-screenshot>`
- `<add-mobile-responsive-screenshot>`

## Known Limitations

- **No authentication or RBAC:** Out of scope for Round 1; intended for **demo data only**.
- **Cold-start latency:** Free-tier Render instances sleep after inactivity, so the first request may take up to ~50 seconds (handled by a 60s Axios timeout).

# DScribe – Patient Admission Management System

## Technical Architecture & Implementation Planning Document

**Project:** Full Stack Developer Intern – Round 1 Assignment
**Organization:** DScribe – Unriddle Technologies Pvt Ltd
**Deadline:** 16 December 2026, 11:59 PM IST

---

# 1. Project Overview

Build a Patient Admission Management System that allows hospital staff to manage admitted patients.

### Core functionalities

- Add a patient.
- View all patients.
- Search patients by name.
- Filter by Ward, Department and Doctor.
- Edit patient details.
- Delete patients with confirmation.
- Mark patients as discharged.
- Responsive UI for mobile, tablet and desktop.

### Patient fields

| Field          | Type                  |
| -------------- | --------------------- |
| Name           | String                |
| Age            | Number                |
| Gender         | Select                |
| Ward           | Select                |
| Department     | Select                |
| Doctor         | Select                |
| Admission Date | Date                  |
| Status         | Admitted / Discharged |

# 2. Finalized Technology Stack

| Layer                   | Technology                 |
| ----------------------- | -------------------------- |
| Frontend                | React.js + Vite            |
| Styling                 | Tailwind CSS               |
| Forms                   | React Hook Form            |
| Frontend validation     | Zod                        |
| API communication       | Axios                      |
| API configuration       | Centralized Axios Instance |
| Server-state management | TanStack Query             |
| Backend                 | Python + FastAPI           |
| Backend validation      | Pydantic                   |
| Database                | MongoDB                    |
| Database driver         | PyMongo                    |
| Testing                 | Pytest, HTTPX, Vitest      |
| Version control         | Git + GitHub               |
| Frontend deployment     | Vercel                     |
| Backend deployment      | Render                     |
| Database hosting        | MongoDB Atlas              |

**Database decision:** MongoDB instead of PostgreSQL because of existing familiarity and limited preparation time.

# 3. Frontend Architecture

### Proposed folder structure

```text
frontend/
│
├── public/
├── src/
│   │
│   ├── app/
│   │   ├── App.jsx
│   │   └── routes.jsx
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Select.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Loader.jsx
│   │   │   └── EmptyState.jsx
│   │   │
│   │   └── layout/
│   │       ├── Sidebar.jsx
│   │       ├── Header.jsx
│   │       └── DashboardLayout.jsx
│   │
│   ├── features/
│   │   └── patients/
│   │       ├── components/
│   │       │   ├── PatientTable.jsx
│   │       │   ├── PatientForm.jsx
│   │       │   ├── PatientFilters.jsx
│   │       │   ├── PatientSearch.jsx
│   │       │   └── DeleteConfirmation.jsx
│   │       │
│   │       ├── hooks/
│   │       │   └── usePatients.js
│   │       │
│   │       ├── services/
│   │       │   └── patientService.js
│   │       │
│   │       ├── validation/
│   │       │   └── patientSchema.js
│   │       │
│   │       └── pages/
│   │           └── PatientsPage.jsx
│   │
│   ├── lib/
│   │   └── axios.js
│   │
│   ├── constants/
│   ├── utils/
│   ├── styles/
│   └── main.jsx
│
├── .env
├── .env.example
└── package.json
```

### Frontend architecture principles

- Feature-based folder organization.
- Reusable and independent components.
- Separate API services from UI components.
- Centralized Axios configuration.
- Separate form validation schemas.
- Centralized constants and utility functions.
- Avoid unnecessary component duplication.

### Axios instance

One centralized Axios instance will handle:

- Base URL.
- Request configuration.
- Timeout.
- Response interceptors.
- Centralized API error handling.

Components will never configure Axios individually.

### Data fetching

TanStack Query will handle:

- Loading states.
- Error states.
- Caching.
- Refetching.
- Query invalidation.
- Duplicate simultaneous request deduplication.

# 4. Backend Architecture

### Architecture pattern

**Layered Modular Monolithic Architecture**

Request flow:

```text
Frontend
   |
   v
API Router
   |
   v
Request Validation
   |
   v
Service Layer
   |
   v
Database Operations
   |
   v
MongoDB
```

### Proposed backend folder structure

```text
backend/
│
├── app/
│   │
│   ├── main.py
│   │
│   ├── core/
│   │   ├── config.py
│   │   ├── exceptions.py
│   │   └── logging.py
│   │
│   ├── database/
│   │   └── connection.py
│   │
│   ├── models/
│   │   ├── patient.py
│   │   ├── doctor.py
│   │   ├── ward.py
│   │   └── department.py
│   │
│   ├── schemas/
│   │   ├── patient.py
│   │   └── common.py
│   │
│   ├── api/
│   │   ├── router.py
│   │   └── v1/
│   │       ├── patients.py
│   │       ├── doctors.py
│   │       ├── wards.py
│   │       └── departments.py
│   │
│   ├── services/
│   │   ├── patient_service.py
│   │   └── lookup_service.py
│   │
│   └── dependencies/
│       └── database.py
│
├── tests/
│   ├── test_patients.py
│   └── test_validation.py
│
├── requirements.txt
├── .env
├── .env.example
└── README.md
```

### Backend responsibilities

| Layer    | Responsibility                  |
| -------- | ------------------------------- |
| Router   | HTTP requests and responses     |
| Schemas  | Request and response validation |
| Services | Business logic                  |
| Models   | Data structure definitions      |
| Database | MongoDB connection              |
| Core     | Configuration and exceptions    |
| Tests    | Automated verification          |

Use PyMongo for database operations. Keep database access and business logic separate from route handlers.

# 5. MongoDB Database Design

Recommended collections:

### 1. patients

```json
{
  "_id": "ObjectId",
  "name": "Rahul Sharma",
  "age": 35,
  "gender": "Male",
  "ward_id": "ObjectId",
  "department_id": "ObjectId",
  "doctor_id": "ObjectId",
  "admission_date": "2026-12-15",
  "status": "Admitted",
  "created_at": "ISODate",
  "updated_at": "ISODate"
}
```

### 2. doctors

```json
{
  "_id": "ObjectId",
  "name": "Dr. Sharma",
  "department_id": "ObjectId"
}
```

### 3. wards

```json
{
  "_id": "ObjectId",
  "name": "General Ward"
}
```

### 4. departments

```json
{
  "_id": "ObjectId",
  "name": "Cardiology"
}
```

### Database considerations

- Use ObjectId for document identification.
- Use references for Ward, Department and Doctor.
- Verify referenced documents before saving patients.
- Maintain valid doctor-department relationships.
- Use appropriate indexes.
- Store admission dates consistently.
- Add created_at and updated_at timestamps.
- Use database-level validation where appropriate.

Do not create unnecessary collections for every field. Keep the schema simple.

# 6. Frontend and Backend Validation

Validation must happen independently on both sides.

### Frontend – Zod

- Name required.
- Name letters only.
- Age between 0 and 120.
- Gender required.
- Ward required.
- Department required.
- Doctor required.
- Admission date required.
- Future admission dates prohibited.

### Backend – Pydantic

Implement the same validation rules independently.

Additional backend checks:

- Valid Gender enum.
- Valid Ward ID.
- Valid Department ID.
- Valid Doctor ID.
- Doctor belongs to selected Department.
- Admission date is not in the future.
- Correct request data types.

### Database

Use appropriate MongoDB validation rules and references verification in application logic.

Backend must never trust frontend validation.

# 7. API Design

| Method | Endpoint                        | Function          |
| ------ | ------------------------------- | ----------------- |
| POST   | /api/v1/patients                | Create patient    |
| GET    | /api/v1/patients                | Get patients      |
| GET    | /api/v1/patients/{id}           | Get patient       |
| PUT    | /api/v1/patients/{id}           | Update patient    |
| DELETE | /api/v1/patients/{id}           | Delete patient    |
| PATCH  | /api/v1/patients/{id}/discharge | Discharge patient |
| GET    | /api/v1/doctors                 | Get doctors       |
| GET    | /api/v1/wards                   | Get wards         |
| GET    | /api/v1/departments             | Get departments   |

### Query parameters

```http
GET /api/v1/patients?search=rahul
GET /api/v1/patients?ward_id=123
GET /api/v1/patients?department_id=456
GET /api/v1/patients?doctor_id=789
```

Combined filtering:

```http
GET /api/v1/patients?search=rahul&ward_id=123&page=1&limit=20
```

# 8. Performance and Optimization

### Frontend

- Debounced search.
- TanStack Query caching.
- Query invalidation after mutations.
- Reusable components.
- Avoid unnecessary re-renders.
- Avoid duplicate API requests.
- Server-side pagination.

### Backend

- MongoDB indexes.
- Efficient filtering.
- Projection to retrieve only necessary fields.
- Pagination using skip/limit initially.
- Avoid unnecessary database calls.
- Reuse database connections.
- Validate IDs before database operations.
- Avoid fetching related documents repeatedly.
- Use MongoDB aggregation or `$lookup` only where needed.

### MongoDB indexing strategy

Consider indexes on:

- ward_id
- department_id
- doctor_id
- status
- admission_date
- name, depending on the search strategy.

Use MongoDB `explain()` to inspect query execution plans when needed.

Do not add indexes blindly. Each index also has storage and write-performance costs.

# 9. Error Handling

### Backend

Centralized exception handling.

Expected cases:

- 400 – Invalid request.
- 404 – Patient not found.
- 422 – Validation error.
- 500 – Internal server error.

Keep response structures consistent.

### Frontend

Handle:

- Loading.
- Success.
- API failure.
- Validation errors.
- Empty results.
- Network errors.
- Delete confirmation.
- Discharge confirmation.

# 10. UI/UX Requirements

Recommended dashboard:

- Sidebar navigation.
- Dashboard overview.
- Total patients.
- Admitted patients.
- Discharged patients.
- Patient management table.
- Search bar.
- Ward filter.
- Department filter.
- Doctor filter.
- Add patient button.
- Edit and delete actions.
- Discharge action.

Use responsive layouts for mobile, tablet and desktop.

# 11. Deployment Architecture

| Application     | Platform      |
| --------------- | ------------- |
| React frontend  | Vercel        |
| FastAPI backend | Render        |
| Database        | MongoDB Atlas |

### Deployment checklist

- Create MongoDB Atlas cluster.
- Create database user.
- Configure database network access.
- Store MongoDB connection URI in backend environment variables.
- Configure backend CORS for deployed frontend.
- Configure frontend API base URL.
- Configure production environment variables.
- Never expose database credentials.
- Test all API endpoints after deployment.
- Verify data persistence after backend restart.

# 12. Testing Strategy

### Backend

- Pytest.
- HTTPX.
- API integration testing.
- Invalid input testing.
- Database operation testing.

### Frontend

- Vitest.
- React Testing Library.
- Form validation testing.
- Component interaction testing.

### Manual testing

- Postman API testing.
- Browser testing.
- Mobile responsiveness testing.

# 13. Implementation Roadmap

| Phase | Work                              |
| ----- | --------------------------------- |
| 1     | Environment setup                 |
| 2     | MongoDB setup and database design |
| 3     | FastAPI project setup             |
| 4     | Models and schemas                |
| 5     | Backend CRUD APIs                 |
| 6     | Backend validation                |
| 7     | Frontend project setup            |
| 8     | Axios and API services            |
| 9     | Reusable UI components            |
| 10    | Forms and validation              |
| 11    | API integration                   |
| 12    | Search, filters and pagination    |
| 13    | Testing and optimization          |
| 14    | Deployment                        |
| 15    | README and submission             |

# 14. Final Review Checklist

## Assignment requirements

- [ ] Add patient
- [ ] View all patients
- [ ] Search by name
- [ ] Filter by Ward
- [ ] Filter by Department
- [ ] Filter by Doctor
- [ ] Edit patient
- [ ] Delete with confirmation
- [ ] Mark as discharged
- [ ] Responsive design

## Architecture

- [ ] Feature-based frontend structure
- [ ] Layered backend structure
- [ ] Reusable components
- [ ] Centralized Axios instance
- [ ] Separate API services
- [ ] TanStack Query integration
- [ ] Service layer for business logic
- [ ] Centralized error handling
- [ ] No unnecessary code duplication

## Validation

- [ ] Frontend validation
- [ ] Backend validation
- [ ] MongoDB data validation where appropriate
- [ ] Invalid ObjectId handling
- [ ] Invalid references rejection
- [ ] Correct doctor-department relationship

## Database and performance

- [ ] Persistent MongoDB database
- [ ] Appropriate indexes
- [ ] Server-side search and filtering
- [ ] Pagination
- [ ] Efficient database queries
- [ ] Connection management

## Deployment and submission

- [ ] Public GitHub repository
- [ ] Working frontend URL
- [ ] Working backend URL
- [ ] MongoDB Atlas connection
- [ ] README
- [ ] Screenshots
- [ ] Environment variables secured
- [ ] Final production testing
- [ ] Submission email

# 15. Additional Decisions Pending

Before implementation, finalize these:

1. Exact Ward, Department, Gender and Doctor options.
2. Whether discharged patients can be edited or read-only.
3. Whether already discharged patients can be discharged again (recommended: no).
4. Whether delete is permanent (assignment does not specify soft deletion).
5. Whether pagination is required (recommended: yes).
6. Whether dashboard statistics should be included (recommended: yes, but not mandatory).
7. Whether to implement frontend automated tests within the available time.
8. Whether to use a single GitHub repository with separate frontend and backend folders.

---

## Important Engineering Principle

The objective is not to build the largest architecture. The objective is to build a working application with:

- Clear separation of responsibilities.
- Reliable data validation.
- Maintainable code.
- Efficient API communication.
- Persistent database storage.
- Proper error handling.
- Successful deployment.

Every architectural decision should have a reason that you can explain confidently in Round 2.

export const ROUTES = {
  HOME: '/',
  PATIENTS: '/patients',
  PATIENT_NEW: '/patients/new',
  PATIENT_DETAIL: '/patients/:id',
  PATIENT_EDIT: '/patients/:id/edit',
  patientDetail: (id) => `/patients/${id}`,
  patientEdit: (id) => `/patients/${id}/edit`,
};

export const API_PATHS = {
  PATIENTS: '/patients',
  patientById: (id) => `/patients/${id}`,
  dischargePatient: (id) => `/patients/${id}/discharge`,
  DASHBOARD_STATS: '/dashboard/stats',
  WARDS: '/wards',
  DEPARTMENTS: '/departments',
  DOCTORS: '/doctors',
};

export const QUERY_KEYS = {
  PATIENTS: 'patients',
  PATIENT: 'patient',
  DASHBOARD_STATS: 'dashboardStats',
  WARDS: 'wards',
  DEPARTMENTS: 'departments',
  DOCTORS: 'doctors',
};

export const GENDERS = ['Male', 'Female', 'Other'];

export const PATIENT_STATUS = {
  ADMITTED: 'Admitted',
  DISCHARGED: 'Discharged',
};

export const DEFAULT_PAGE_SIZE = 10;
export const SEARCH_DEBOUNCE_MS = 400;

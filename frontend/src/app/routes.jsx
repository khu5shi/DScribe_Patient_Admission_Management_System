import { Route, Routes } from 'react-router-dom';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { ROUTES } from '../constants';
import { DashboardPage } from '../features/patients/pages/DashboardPage';
import { PatientDetailsPage } from '../features/patients/pages/PatientDetailsPage';
import { PatientFormPage } from '../features/patients/pages/PatientFormPage';
import { PatientsPage } from '../features/patients/pages/PatientsPage';
import { NotFoundPage } from './NotFoundPage';

export function AppRoutes() {
  return (
    <DashboardLayout>
      <Routes>
        <Route path={ROUTES.HOME} element={<DashboardPage />} />
        <Route path={ROUTES.PATIENTS} element={<PatientsPage />} />
        <Route path={ROUTES.PATIENT_NEW} element={<PatientFormPage />} />
        <Route path={ROUTES.PATIENT_DETAIL} element={<PatientDetailsPage />} />
        <Route path={ROUTES.PATIENT_EDIT} element={<PatientFormPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </DashboardLayout>
  );
}

import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Pencil, User } from 'lucide-react';
import { AlertBanner } from '../../../components/common/AlertBanner';
import { Button } from '../../../components/common/Button';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import { ErrorState } from '../../../components/common/ErrorState';
import { Loader } from '../../../components/common/Loader';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { PATIENT_STATUS, ROUTES } from '../../../constants';
import { formatPatientCode } from '../../../utils';
import {
  useDischargePatientMutation,
  usePatientQuery,
} from '../hooks/usePatients';

export function PatientDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [confirmDischarge, setConfirmDischarge] = useState(false);
  const [banner, setBanner] = useState(null);

  const {
    data: patient,
    isLoading,
    isError,
    error,
    refetch,
  } = usePatientQuery(id);
  const dischargeMutation = useDischargePatientMutation();

  const handleDischarge = async () => {
    try {
      await dischargeMutation.mutateAsync(id);
      setConfirmDischarge(false);
      setBanner({
        type: 'success',
        message: `${patient.name} marked as discharged.`,
      });
    } catch (err) {
      setConfirmDischarge(false);
      setBanner({
        type: 'error',
        message: err?.message || 'Failed to discharge patient.',
      });
    }
  };

  if (isLoading) {
    return <Loader label="Loading patient details..." />;
  }

  if (isError) {
    return (
      <ErrorState
        message={error?.message || 'Failed to load patient details.'}
        onRetry={refetch}
      />
    );
  }

  const isAdmitted = patient.status === PATIENT_STATUS.ADMITTED;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to={ROUTES.PATIENTS}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-blue-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Patients
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Patient Details
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button onClick={() => navigate(ROUTES.patientEdit(patient.id))}>
            <Pencil className="h-4 w-4" />
            Edit
          </Button>
          {isAdmitted && (
            <Button
              onClick={() => setConfirmDischarge(true)}
              className="bg-success hover:bg-emerald-600 focus-visible:ring-success"
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark as Discharged
            </Button>
          )}
        </div>
      </div>

      {banner && (
        <AlertBanner
          type={banner.type}
          message={banner.message}
          onDismiss={() => setBanner(null)}
        />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
              <User className="h-8 w-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-bold text-slate-900">
                  {patient.name}
                </h2>
                <StatusBadge status={patient.status} />
              </div>
              <p className="mt-1 text-sm text-muted">
                Patient ID: {formatPatientCode(patient.id)}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
            <div>
              <p className="text-xs text-muted">Age</p>
              <p className="mt-1 text-base font-semibold text-slate-900">
                {patient.age}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Gender</p>
              <p className="mt-1 text-base font-semibold text-slate-900">
                {patient.gender}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Admission Date</p>
              <p className="mt-1 text-base font-semibold text-slate-900">
                {patient.admission_date}
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <h3 className="text-sm font-semibold text-slate-900">
              Recent Activity
            </h3>
            <div className="mt-3 flex items-center gap-2.5 text-sm text-slate-700">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" />
              <span>Patient admitted on {patient.admission_date}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <p className="text-xs text-muted">Ward</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {patient.ward_name}
            </p>
          </div>
          <div className="border-t border-slate-100 pt-4">
            <p className="text-xs text-muted">Department</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {patient.department_name}
            </p>
          </div>
          <div className="border-t border-slate-100 pt-4">
            <p className="text-xs text-muted">Doctor</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {patient.doctor_name}
            </p>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmDischarge}
        variant="success"
        title="Mark as Discharged"
        message={`Are you sure you want to mark ${patient.name} as discharged?`}
        confirmLabel="Confirm"
        isLoading={dischargeMutation.isPending}
        onConfirm={handleDischarge}
        onCancel={() => setConfirmDischarge(false)}
      />
    </div>
  );
}

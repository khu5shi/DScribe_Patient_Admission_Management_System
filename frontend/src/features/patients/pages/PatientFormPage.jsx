import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AlertBanner } from '../../../components/common/AlertBanner';
import { ErrorState } from '../../../components/common/ErrorState';
import { Loader } from '../../../components/common/Loader';
import { ROUTES } from '../../../constants';
import { PatientForm } from '../components/PatientForm';
import {
  useCreatePatientMutation,
  usePatientQuery,
  useUpdatePatientMutation,
} from '../hooks/usePatients';

export function PatientFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [serverError, setServerError] = useState(null);

  const {
    data: patient,
    isLoading,
    isError,
    error,
    refetch,
  } = usePatientQuery(id);

  const createMutation = useCreatePatientMutation();
  const updateMutation = useUpdatePatientMutation();

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = async (values) => {
    setServerError(null);
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id, payload: values });
        navigate(ROUTES.PATIENTS, {
          state: {
            toast: {
              type: 'success',
              message: `${values.name} updated successfully.`,
            },
          },
        });
      } else {
        await createMutation.mutateAsync(values);
        navigate(ROUTES.PATIENTS, {
          state: {
            toast: {
              type: 'success',
              message: `${values.name} admitted successfully.`,
            },
          },
        });
      }
    } catch (err) {
      setServerError(err);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to={ROUTES.PATIENTS}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Patients
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          {isEdit ? 'Edit Patient' : 'Add Patient'}
        </h1>
        <p className="mt-0.5 text-sm text-muted">
          {isEdit
            ? 'Update patient admission details'
            : 'Enter patient details'}
        </p>
      </div>

      {serverError?.message && (
        <AlertBanner
          type="error"
          message={serverError.message}
          onDismiss={() => setServerError(null)}
        />
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        {isEdit && isLoading ? (
          <Loader label="Loading patient details..." />
        ) : isEdit && isError ? (
          <ErrorState
            message={error?.message || 'Failed to load patient details.'}
            onRetry={refetch}
          />
        ) : (
          <PatientForm
            initialData={isEdit ? patient : null}
            onSubmit={handleSubmit}
            onCancel={() => navigate(ROUTES.PATIENTS)}
            isSubmitting={isSubmitting}
            serverError={serverError}
            submitLabel={isEdit ? 'Update Patient' : 'Save Patient'}
          />
        )}
      </div>
    </div>
  );
}

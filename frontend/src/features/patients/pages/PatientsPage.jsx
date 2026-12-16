import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Download, Plus, X } from 'lucide-react';
import { AlertBanner } from '../../../components/common/AlertBanner';
import { Button } from '../../../components/common/Button';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import { EmptyState } from '../../../components/common/EmptyState';
import { ErrorState } from '../../../components/common/ErrorState';
import { Loader } from '../../../components/common/Loader';
import { Pagination } from '../../../components/common/Pagination';
import {
  DEFAULT_PAGE_SIZE,
  ROUTES,
  SEARCH_DEBOUNCE_MS,
} from '../../../constants';
import {
  exportPatientsToCsv,
  todayIstString,
  useDebounce,
} from '../../../utils';
import { PatientFilters } from '../components/PatientFilters';
import { PatientSearch } from '../components/PatientSearch';
import { PatientTable } from '../components/PatientTable';
import {
  useDeletePatientMutation,
  useDepartmentsQuery,
  useDischargePatientMutation,
  useDoctorsQuery,
  usePatientsQuery,
  useWardsQuery,
} from '../hooks/usePatients';
import { patientService } from '../services/patientService';

export function PatientsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlSearch = searchParams.get('search') || '';
  const statusFilter = searchParams.get('status') || '';
  const admissionDateFilter = searchParams.get('admission_date') || '';

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [wardId, setWardId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState(location.state?.toast ?? null);
  const [confirmState, setConfirmState] = useState({
    type: null,
    patient: null,
  });

  useEffect(() => {
    setSearchInput(urlSearch);
    setPage(1);
  }, [urlSearch]);

  useEffect(() => {
    if (location.state?.toast) {
      navigate(location.pathname + location.search, {
        replace: true,
        state: null,
      });
    }
  }, [location.state, location.pathname, location.search, navigate]);

  const debouncedSearch = useDebounce(searchInput, SEARCH_DEBOUNCE_MS);

  const { data: wards = [] } = useWardsQuery();
  const { data: departments = [] } = useDepartmentsQuery();
  const { data: doctors = [] } = useDoctorsQuery(departmentId);

  const queryFilters = {
    search: debouncedSearch,
    ward_id: wardId,
    department_id: departmentId,
    doctor_id: doctorId,
    status: statusFilter,
    admission_date: admissionDateFilter,
  };

  const { data, isLoading, isError, error, refetch, isFetching } =
    usePatientsQuery({
      ...queryFilters,
      page,
      limit: DEFAULT_PAGE_SIZE,
    });

  const deleteMutation = useDeletePatientMutation();
  const dischargeMutation = useDischargePatientMutation();

  const handleSearchChange = (value) => {
    setSearchInput(value);
    setPage(1);
  };

  const handleWardChange = (value) => {
    setWardId(value);
    setPage(1);
  };

  const handleDepartmentChange = (value) => {
    setDepartmentId(value);
    setDoctorId('');
    setPage(1);
  };

  const handleDoctorChange = (value) => {
    setDoctorId(value);
    setPage(1);
  };

  const todayStr = todayIstString();
  const isTodayOnly = admissionDateFilter === todayStr;

  const handleToggleTodayOnly = () => {
    const next = new URLSearchParams(searchParams);
    if (isTodayOnly) {
      next.delete('admission_date');
    } else {
      next.set('admission_date', todayStr);
    }
    setSearchParams(next);
    setPage(1);
  };

  const handleClear = () => {
    setSearchInput('');
    setWardId('');
    setDepartmentId('');
    setDoctorId('');
    setPage(1);
    if (searchParams.toString()) {
      setSearchParams({});
    }
  };

  const removeUrlParam = (key) => {
    const next = new URLSearchParams(searchParams);
    next.delete(key);
    setSearchParams(next);
    setPage(1);
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const result = await patientService.list({
        ...queryFilters,
        page: 1,
        limit: 100,
      });
      const prefix = statusFilter
        ? `patients-${statusFilter.toLowerCase()}`
        : admissionDateFilter
          ? `patients-${admissionDateFilter}`
          : 'patients';
      exportPatientsToCsv(result.items ?? [], prefix);
    } catch (err) {
      setToast({
        type: 'error',
        message: err?.message || 'Failed to export CSV.',
      });
    } finally {
      setExporting(false);
    }
  };

  const patients = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.total_pages ?? 0;

  const handleConfirmAction = async () => {
    const { type, patient } = confirmState;
    if (!patient) return;

    try {
      if (type === 'delete') {
        await deleteMutation.mutateAsync(patient.id);
        if (patients.length === 1 && page > 1) {
          setPage(page - 1);
        }
        setToast({
          type: 'success',
          message: `${patient.name} deleted permanently.`,
        });
      } else if (type === 'discharge') {
        await dischargeMutation.mutateAsync(patient.id);
        setToast({
          type: 'success',
          message: `${patient.name} marked as discharged.`,
        });
      }
      setConfirmState({ type: null, patient: null });
    } catch (err) {
      setConfirmState({ type: null, patient: null });
      setToast({
        type: 'error',
        message: err?.message || 'Action failed. Please try again.',
      });
    }
  };

  const hasActiveFilters = Boolean(
    searchInput ||
    wardId ||
    departmentId ||
    doctorId ||
    statusFilter ||
    admissionDateFilter
  );

  const isDeleteModal = confirmState.type === 'delete';
  const isMutating = deleteMutation.isPending || dischargeMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
            Patient List
          </h1>
          <p className="mt-1 text-sm font-medium text-muted">
            Manage all admitted patients
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            onClick={handleExportCsv}
            disabled={exporting || total === 0}
          >
            <Download className="h-4 w-4" />
            {exporting ? 'Exporting...' : 'Export CSV'}
          </Button>
          <Button onClick={() => navigate(ROUTES.PATIENT_NEW)}>
            <Plus className="h-4 w-4" />
            Add Patient
          </Button>
        </div>
      </div>

      {toast && (
        <AlertBanner
          type={toast.type}
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      )}

      {(statusFilter || admissionDateFilter) && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-muted">Active view:</span>
          {statusFilter && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-light px-3 py-1 font-medium text-primary">
              Status: {statusFilter}
              <button
                type="button"
                onClick={() => removeUrlParam('status')}
                aria-label="Clear status filter"
                className="rounded-full hover:bg-blue-200/60"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
          {admissionDateFilter && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-light px-3 py-1 font-medium text-primary">
              Admission Date: {admissionDateFilter}
              <button
                type="button"
                onClick={() => removeUrlParam('admission_date')}
                aria-label="Clear admission date filter"
                className="rounded-full hover:bg-blue-200/60"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
        </div>
      )}

      <div className="card-surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center">
          <PatientSearch value={searchInput} onChange={handleSearchChange} />
          <PatientFilters
            wards={wards}
            departments={departments}
            doctors={doctors}
            wardId={wardId}
            departmentId={departmentId}
            doctorId={doctorId}
            isTodayOnly={isTodayOnly}
            onWardChange={handleWardChange}
            onDepartmentChange={handleDepartmentChange}
            onDoctorChange={handleDoctorChange}
            onToggleTodayOnly={handleToggleTodayOnly}
            onClear={handleClear}
            hasActiveFilters={hasActiveFilters}
          />
        </div>

        {isLoading ? (
          <Loader label="Loading patients..." />
        ) : isError ? (
          <ErrorState
            message={error?.message || 'Failed to load patients.'}
            onRetry={refetch}
          />
        ) : patients.length === 0 ? (
          <EmptyState
            title={
              hasActiveFilters
                ? 'No matching patients found'
                : 'No patients admitted yet'
            }
            description={
              hasActiveFilters
                ? 'Try clearing your search or changing the selected filters.'
                : 'Click "Add Patient" to admit the first patient.'
            }
            action={
              hasActiveFilters ? (
                <Button variant="secondary" size="sm" onClick={handleClear}>
                  Clear Filters
                </Button>
              ) : null
            }
          />
        ) : (
          <div className={isFetching ? 'opacity-70 transition-opacity' : ''}>
            <PatientTable
              patients={patients}
              page={page}
              limit={DEFAULT_PAGE_SIZE}
              onEdit={(id) => navigate(ROUTES.patientEdit(id))}
              onDischarge={(patient) =>
                setConfirmState({ type: 'discharge', patient })
              }
              onDelete={(patient) =>
                setConfirmState({ type: 'delete', patient })
              }
            />
            <Pagination
              page={page}
              limit={DEFAULT_PAGE_SIZE}
              total={total}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(confirmState.type)}
        variant={isDeleteModal ? 'danger' : 'success'}
        title={isDeleteModal ? 'Confirm Deletion' : 'Mark as Discharged'}
        message={
          isDeleteModal
            ? `Are you sure you want to delete ${confirmState.patient?.name}? This action cannot be undone.`
            : `Are you sure you want to mark ${confirmState.patient?.name} as discharged?`
        }
        confirmLabel={isDeleteModal ? 'Delete' : 'Confirm'}
        isLoading={isMutating}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState({ type: null, patient: null })}
      />
    </div>
  );
}

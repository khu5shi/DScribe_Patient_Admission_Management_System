import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BedDouble,
  CalendarPlus,
  Check,
  Download,
  Plus,
  Users,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '../../../components/common/Button';
import { ErrorState } from '../../../components/common/ErrorState';
import { Loader } from '../../../components/common/Loader';
import { PATIENT_STATUS, ROUTES } from '../../../constants';
import { exportPatientsToCsv, todayIstString } from '../../../utils';
import { useDashboardStatsQuery } from '../hooks/usePatients';
import { patientService } from '../services/patientService';

export function DashboardPage() {
  const navigate = useNavigate();
  const [exporting, setExporting] = useState(false);
  const { data, isLoading, isError, error, refetch } = useDashboardStatsQuery();

  if (isLoading) {
    return <Loader label="Loading dashboard..." />;
  }

  if (isError) {
    return (
      <ErrorState
        message={error?.message || 'Failed to load dashboard statistics.'}
        onRetry={refetch}
      />
    );
  }

  const todayStr = todayIstString();
  const statCards = [
    {
      key: 'total_patients',
      label: 'Total Patients',
      icon: Users,
      iconClass: 'bg-blue-100/80 text-primary',
      to: ROUTES.PATIENTS,
    },
    {
      key: 'admitted_patients',
      label: 'Admitted',
      icon: BedDouble,
      iconClass: 'bg-emerald-100/80 text-success',
      to: `${ROUTES.PATIENTS}?status=${PATIENT_STATUS.ADMITTED}`,
    },
    {
      key: 'discharged_patients',
      label: 'Discharged',
      icon: Check,
      iconClass: 'bg-violet-600 text-white rounded-full',
      to: `${ROUTES.PATIENTS}?status=${PATIENT_STATUS.DISCHARGED}`,
    },
    {
      key: 'todays_admissions',
      label: "Today's Admissions",
      icon: CalendarPlus,
      iconClass: 'bg-warning text-white',
      to: `${ROUTES.PATIENTS}?admission_date=${todayStr}`,
    },
  ];

  const handleExportAll = async () => {
    setExporting(true);
    try {
      const result = await patientService.list({ page: 1, limit: 100 });
      exportPatientsToCsv(result.items ?? [], 'dscribe-patients');
    } finally {
      setExporting(false);
    }
  };

  const trend = data?.trend ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
          Dashboard
        </h1>
        <p className="mt-1 text-sm font-medium text-muted">
          Overview of hospital admissions
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const CardIcon = card.icon;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => navigate(card.to)}
              className="card-surface flex w-full flex-col items-start p-5 text-left transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconClass}`}
              >
                <CardIcon className="h-5 w-5" />
              </div>
              <p className="mt-3.5 text-sm font-medium text-muted">
                {card.label}
              </p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                {data?.[card.key] ?? 0}
              </p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card-surface p-6 lg:col-span-2">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-950">Patient Trend</h2>
            <div className="flex items-center gap-4 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                Admitted
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-success" />
                Discharged
              </span>
            </div>
          </div>

          {trend.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted">
              No admission data available yet.
            </p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12, fill: '#64748b' }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: '#64748b' }}
                  />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="admitted"
                    name="Admitted"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    dot={{ r: 3.5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="discharged"
                    name="Discharged"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    dot={{ r: 3.5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card-surface p-6">
          <h2 className="text-lg font-bold text-slate-950">Quick Actions</h2>
          <p className="mt-1 text-xs text-muted">
            Common admission management tasks
          </p>
          <div className="mt-5 flex flex-col gap-3">
            <Button
              size="lg"
              onClick={() => navigate(ROUTES.PATIENT_NEW)}
              className="w-full"
            >
              <Plus className="h-4 w-4" />
              Add New Patient
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => navigate(ROUTES.PATIENTS)}
              className="w-full"
            >
              View All Patients
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() =>
                navigate(`${ROUTES.PATIENTS}?status=${PATIENT_STATUS.ADMITTED}`)
              }
              className="w-full"
            >
              View Admitted Patients
            </Button>
            <Button
              variant="secondary"
              size="lg"
              disabled={exporting}
              onClick={handleExportAll}
              className="w-full"
            >
              <Download className="h-4 w-4" />
              {exporting ? 'Exporting...' : 'Export Patients CSV'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

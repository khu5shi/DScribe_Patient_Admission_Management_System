import { useNavigate } from 'react-router-dom';
import { BedDouble, CalendarPlus, CheckCircle2, Users } from 'lucide-react';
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
import { ROUTES } from '../../../constants';
import { useDashboardStatsQuery } from '../hooks/usePatients';

const STAT_CARDS = [
  {
    key: 'total_patients',
    label: 'Total Patients',
    icon: Users,
    iconBg: 'bg-blue-50 text-primary',
  },
  {
    key: 'admitted_patients',
    label: 'Admitted',
    icon: BedDouble,
    iconBg: 'bg-emerald-50 text-success',
  },
  {
    key: 'discharged_patients',
    label: 'Discharged',
    icon: CheckCircle2,
    iconBg: 'bg-violet-50 text-violet-600',
  },
  {
    key: 'todays_admissions',
    label: "Today's Admissions",
    icon: CalendarPlus,
    iconBg: 'bg-amber-50 text-warning',
  },
];

export function DashboardPage() {
  const navigate = useNavigate();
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

  const trend = data?.trend ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-0.5 text-sm text-muted">
          Overview of hospital admissions
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STAT_CARDS.map((card) => {
          const CardIcon = card.icon;
          return (
            <div
              key={card.key}
              className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}
              >
                <CardIcon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted">{card.label}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {data?.[card.key] ?? 0}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              Patient Trend
            </h2>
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
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="discharged"
                    name="Discharged"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            Quick Actions
          </h2>
          <p className="mt-1 text-xs text-muted">
            Common admission management tasks
          </p>
          <div className="mt-4 flex flex-col gap-3">
            <Button onClick={() => navigate(ROUTES.PATIENT_NEW)}>
              Add New Patient
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate(ROUTES.PATIENTS)}
            >
              View All Patients
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

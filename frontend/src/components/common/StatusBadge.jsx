import { PATIENT_STATUS } from '../../constants';

export function StatusBadge({ status }) {
  const isAdmitted = status === PATIENT_STATUS.ADMITTED;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
        isAdmitted
          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20'
          : 'bg-slate-100 text-slate-600 ring-1 ring-slate-500/20'
      }`}
    >
      {status}
    </span>
  );
}

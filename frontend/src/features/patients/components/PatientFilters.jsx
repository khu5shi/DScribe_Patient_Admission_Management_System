import { Calendar } from 'lucide-react';
import { Select } from '../../../components/common/Select';

export function PatientFilters({
  wards = [],
  departments = [],
  doctors = [],
  wardId,
  departmentId,
  doctorId,
  isTodayOnly,
  onWardChange,
  onDepartmentChange,
  onDoctorChange,
  onToggleTodayOnly,
  onClear,
  hasActiveFilters,
}) {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:flex lg:flex-1 lg:items-center">
      <Select
        aria-label="Filter by Ward"
        placeholder="All Wards"
        value={wardId}
        onChange={(e) => onWardChange(e.target.value)}
        options={wards.map((w) => ({ value: w.id, label: w.name }))}
      />
      <Select
        aria-label="Filter by Department"
        placeholder="All Departments"
        value={departmentId}
        onChange={(e) => onDepartmentChange(e.target.value)}
        options={departments.map((d) => ({ value: d.id, label: d.name }))}
      />
      <Select
        aria-label="Filter by Doctor"
        placeholder="All Doctors"
        value={doctorId}
        onChange={(e) => onDoctorChange(e.target.value)}
        options={doctors.map((doc) => ({ value: doc.id, label: doc.name }))}
      />
      <button
        type="button"
        onClick={onToggleTodayOnly}
        aria-pressed={isTodayOnly}
        className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors ${
          isTodayOnly
            ? 'border-primary bg-primary text-white'
            : 'border-slate-200 bg-slate-50/80 text-slate-700 hover:bg-slate-100'
        }`}
      >
        <Calendar className="h-4 w-4" />
        Today
      </button>
      <button
        type="button"
        onClick={onClear}
        disabled={!hasActiveFilters}
        className="shrink-0 text-left text-sm font-medium text-primary hover:text-blue-700 disabled:cursor-not-allowed disabled:text-slate-400 sm:col-span-3 lg:px-2"
      >
        Clear
      </button>
    </div>
  );
}

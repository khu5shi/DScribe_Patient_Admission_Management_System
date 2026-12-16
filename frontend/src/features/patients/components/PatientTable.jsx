import { Link } from 'react-router-dom';
import { CheckCircle2, Pencil, Trash2 } from 'lucide-react';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { PATIENT_STATUS, ROUTES } from '../../../constants';

export function PatientTable({
  patients,
  page,
  limit,
  onEdit,
  onDischarge,
  onDelete,
}) {
  const startIndex = (page - 1) * limit;

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-slate-700">
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Age</th>
              <th className="px-4 py-3">Gender</th>
              <th className="px-4 py-3">Ward</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Doctor</th>
              <th className="px-4 py-3">Admission Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {patients.map((patient, index) => {
              const isAdmitted = patient.status === PATIENT_STATUS.ADMITTED;
              return (
                <tr
                  key={patient.id}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  <td className="px-4 py-3.5 text-slate-500">
                    {startIndex + index + 1}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    <Link
                      to={ROUTES.patientDetail(patient.id)}
                      title={patient.name}
                      className="block max-w-[180px] truncate hover:text-primary hover:underline lg:max-w-[220px]"
                    >
                      {patient.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{patient.age}</td>
                  <td className="px-4 py-3 text-slate-700">{patient.gender}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                    {patient.ward_name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                    {patient.department_name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                    {patient.doctor_name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                    {patient.admission_date}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={patient.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(patient.id)}
                        aria-label={`Edit ${patient.name}`}
                        title={`Edit ${patient.name}`}
                        className="rounded-lg p-1.5 text-primary hover:bg-primary-light"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      {isAdmitted && (
                        <button
                          type="button"
                          onClick={() => onDischarge(patient)}
                          aria-label={`Discharge ${patient.name}`}
                          title={`Discharge ${patient.name}`}
                          className="rounded-lg p-1.5 text-success hover:bg-emerald-50"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDelete(patient)}
                        aria-label={`Delete ${patient.name}`}
                        title={`Delete ${patient.name}`}
                        className="rounded-lg p-1.5 text-error hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-slate-100 md:hidden">
        {patients.map((patient, index) => {
          const isAdmitted = patient.status === PATIENT_STATUS.ADMITTED;
          return (
            <div key={patient.id} className="space-y-2.5 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-muted">
                    #{startIndex + index + 1}
                  </p>
                  <h3 className="break-all font-semibold text-slate-900">
                    <Link
                      to={ROUTES.patientDetail(patient.id)}
                      className="hover:text-primary hover:underline"
                    >
                      {patient.name}
                    </Link>
                  </h3>
                  <p className="text-xs text-muted">
                    {patient.age} yrs · {patient.gender}
                  </p>
                </div>
                <StatusBadge status={patient.status} />
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                <div>
                  <span className="text-muted">Ward: </span>
                  <span className="font-medium text-slate-700">
                    {patient.ward_name}
                  </span>
                </div>
                <div>
                  <span className="text-muted">Dept: </span>
                  <span className="font-medium text-slate-700">
                    {patient.department_name}
                  </span>
                </div>
                <div>
                  <span className="text-muted">Doctor: </span>
                  <span className="font-medium text-slate-700">
                    {patient.doctor_name}
                  </span>
                </div>
                <div>
                  <span className="text-muted">Admitted: </span>
                  <span className="font-medium text-slate-700">
                    {patient.admission_date}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onEdit(patient.id)}
                  aria-label={`Edit ${patient.name}`}
                  title={`Edit ${patient.name}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-primary hover:bg-primary-light"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                {isAdmitted && (
                  <button
                    type="button"
                    onClick={() => onDischarge(patient)}
                    aria-label={`Discharge ${patient.name}`}
                    title={`Discharge ${patient.name}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Discharge
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onDelete(patient)}
                  aria-label={`Delete ${patient.name}`}
                  title={`Delete ${patient.name}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-error hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

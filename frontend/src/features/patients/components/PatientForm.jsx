import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Select } from '../../../components/common/Select';
import { GENDERS, PATIENT_STATUS } from '../../../constants';
import { todayIstString } from '../../../utils';
import {
  useDepartmentsQuery,
  useDoctorsQuery,
  useWardsQuery,
} from '../hooks/usePatients';
import { patientSchema } from '../validation/patientSchema';

export function PatientForm({
  initialData = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
  serverError = null,
  submitLabel = 'Save Patient',
}) {
  const isEdit = Boolean(initialData);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      name: initialData?.name ?? '',
      age: initialData?.age ?? '',
      gender: initialData?.gender ?? '',
      ward_id: initialData?.ward_id ?? '',
      department_id: initialData?.department_id ?? '',
      doctor_id: initialData?.doctor_id ?? '',
      admission_date: initialData?.admission_date ?? todayIstString(),
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name,
        age: initialData.age,
        gender: initialData.gender,
        ward_id: initialData.ward_id,
        department_id: initialData.department_id,
        doctor_id: initialData.doctor_id,
        admission_date: initialData.admission_date,
      });
    }
  }, [initialData, reset]);

  useEffect(() => {
    if (!serverError?.fields) return;
    Object.entries(serverError.fields).forEach(([field, message]) => {
      setError(field, { type: 'server', message });
    });
  }, [serverError, setError]);

  const selectedDepartmentId = watch('department_id');
  const watchedName = watch('name') || '';

  const { data: wards = [] } = useWardsQuery();
  const { data: departments = [] } = useDepartmentsQuery();
  const { data: doctors = [], isFetching: doctorsLoading } =
    useDoctorsQuery(selectedDepartmentId);

  const handleFormSubmit = (values) => {
    onSubmit(values);
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
      className="space-y-6"
    >
      <div className="grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-2">
        <Input
          label="Full Name"
          hint={`${watchedName.length}/80`}
          placeholder="e.g. Rahul Sharma"
          maxLength={80}
          required
          error={errors.name?.message}
          {...register('name', {
            onChange: (e) => {
              const cleaned = e.target.value
                .replace(/[^A-Za-z ]/g, '')
                .slice(0, 80);
              if (cleaned !== e.target.value) {
                setValue('name', cleaned, { shouldValidate: true });
              }
            },
          })}
        />

        <Controller
          name="department_id"
          control={control}
          render={({ field }) => (
            <Select
              id={field.name}
              label="Department"
              placeholder="Select department"
              required
              value={field.value}
              onBlur={field.onBlur}
              onChange={(e) => {
                field.onChange(e.target.value);
                setValue('doctor_id', '', { shouldValidate: false });
              }}
              error={errors.department_id?.message}
              options={departments.map((d) => ({
                value: d.id,
                label: d.name,
              }))}
            />
          )}
        />

        <Input
          label="Age"
          type="number"
          min={0}
          max={120}
          step={1}
          placeholder="e.g. 35"
          required
          error={errors.age?.message}
          onKeyDown={(e) => {
            if (['e', 'E', '+', '-', '.'].includes(e.key)) {
              e.preventDefault();
            }
          }}
          {...register('age', {
            onChange: (e) => {
              const raw = e.target.value.replace(/\D/g, '').slice(0, 3);
              if (raw !== '' && Number(raw) > 120) {
                setValue('age', '120', { shouldValidate: true });
              } else if (raw !== e.target.value) {
                setValue('age', raw, { shouldValidate: true });
              }
            },
          })}
        />

        <Controller
          name="doctor_id"
          control={control}
          render={({ field }) => (
            <Select
              id={field.name}
              label="Doctor"
              placeholder={
                !selectedDepartmentId
                  ? 'Select a department first'
                  : doctorsLoading
                    ? 'Loading doctors...'
                    : 'Select doctor'
              }
              required
              disabled={!selectedDepartmentId}
              value={field.value}
              onBlur={field.onBlur}
              onChange={(e) => field.onChange(e.target.value)}
              error={errors.doctor_id?.message}
              options={doctors.map((doc) => ({
                value: doc.id,
                label: doc.name,
              }))}
            />
          )}
        />

        <Select
          label="Gender"
          placeholder="Select gender"
          required
          error={errors.gender?.message}
          options={GENDERS.map((g) => ({ value: g, label: g }))}
          {...register('gender')}
        />

        <Input
          label="Admission Date"
          type="date"
          min="1900-01-01"
          max={todayIstString()}
          required
          error={errors.admission_date?.message}
          {...register('admission_date')}
        />

        <Controller
          name="ward_id"
          control={control}
          render={({ field }) => (
            <Select
              id={field.name}
              label="Ward"
              placeholder="Select ward"
              required
              value={field.value}
              onBlur={field.onBlur}
              onChange={(e) => field.onChange(e.target.value)}
              error={errors.ward_id?.message}
              options={wards.map((w) => ({ value: w.id, label: w.name }))}
            />
          )}
        />

        <Input
          id="status"
          label="Status"
          value={
            isEdit
              ? (initialData?.status ?? PATIENT_STATUS.ADMITTED)
              : PATIENT_STATUS.ADMITTED
          }
          disabled
          readOnly
        />
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}

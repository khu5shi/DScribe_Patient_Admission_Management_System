import { z } from 'zod';
import { GENDERS } from '../../../constants';
import { todayIstString } from '../../../utils';

const NAME_REGEX = /^[A-Za-z]+( [A-Za-z]+)*$/;

function isValidCalendarDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export const patientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be between 2 and 80 characters')
    .max(80, 'Name must be between 2 and 80 characters')
    .regex(
      NAME_REGEX,
      'Name must contain only English letters with single spaces'
    ),
  age: z.preprocess(
    (val) => {
      if (val === '' || val === null || val === undefined) return undefined;
      if (typeof val === 'number') return val;
      if (typeof val === 'string' && val.trim() !== '') return Number(val);
      return NaN;
    },
    z
      .number({
        required_error: 'Age is required',
        invalid_type_error: 'Age must be a whole number',
      })
      .int('Age must be a whole number')
      .min(0, 'Age must be between 0 and 120')
      .max(120, 'Age must be between 0 and 120')
  ),
  gender: z.enum(GENDERS, {
    errorMap: () => ({ message: 'Please select a gender' }),
  }),
  ward_id: z.string().min(1, 'Please select a ward'),
  department_id: z.string().min(1, 'Please select a department'),
  doctor_id: z.string().min(1, 'Please select a doctor'),
  admission_date: z
    .string()
    .min(1, 'Admission date is required')
    .refine(isValidCalendarDate, 'Admission date must be a valid date')
    .refine(
      (val) => val <= todayIstString(),
      'Admission date cannot be in the future'
    ),
});

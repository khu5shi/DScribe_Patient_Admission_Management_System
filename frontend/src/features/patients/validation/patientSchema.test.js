import { describe, expect, it } from 'vitest';
import { todayIstString } from '../../../utils';
import { patientSchema } from './patientSchema';

const validData = () => ({
  name: 'Rahul Sharma',
  age: 35,
  gender: 'Male',
  ward_id: 'ward-1',
  department_id: 'dept-1',
  doctor_id: 'doc-1',
  admission_date: todayIstString(),
});

describe('patientSchema', () => {
  it('accepts valid patient data and trims name', () => {
    const result = patientSchema.safeParse({
      ...validData(),
      name: '  Rahul Sharma  ',
    });
    expect(result.success).toBe(true);
    expect(result.data.name).toBe('Rahul Sharma');
  });

  it('rejects invalid names', () => {
    expect(
      patientSchema.safeParse({ ...validData(), name: 'Rahul123' }).success
    ).toBe(false);
    expect(patientSchema.safeParse({ ...validData(), name: 'A' }).success).toBe(
      false
    );
    expect(
      patientSchema.safeParse({ ...validData(), name: 'Rahul  Sharma' }).success
    ).toBe(false);
  });

  it('rejects empty age instead of coercing to 0', () => {
    const emptyRes = patientSchema.safeParse({ ...validData(), age: '' });
    expect(emptyRes.success).toBe(false);

    const zeroRes = patientSchema.safeParse({ ...validData(), age: 0 });
    expect(zeroRes.success).toBe(true);

    const overRes = patientSchema.safeParse({ ...validData(), age: 121 });
    expect(overRes.success).toBe(false);
  });

  it('rejects future admission dates in Asia/Kolkata', () => {
    const [y, m, d] = todayIstString().split('-').map(Number);
    const tomorrow = new Date(Date.UTC(y, m - 1, d + 1))
      .toISOString()
      .slice(0, 10);

    const res = patientSchema.safeParse({
      ...validData(),
      admission_date: tomorrow,
    });
    expect(res.success).toBe(false);
  });
});

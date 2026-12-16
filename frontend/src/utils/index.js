import { useEffect, useState } from 'react';

export function useDebounce(value, delayMs = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}

export function formatPatientCode(id) {
  if (!id) return '';
  return `PAT-${id.slice(-6).toUpperCase()}`;
}

export function todayIstString() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportPatientsToCsv(patients, filenamePrefix = 'patients') {
  const headers = [
    'Patient ID',
    'Name',
    'Age',
    'Gender',
    'Ward',
    'Department',
    'Doctor',
    'Admission Date',
    'Status',
  ];

  const rows = patients.map((p) => [
    formatPatientCode(p.id),
    p.name,
    p.age,
    p.gender,
    p.ward_name,
    p.department_name,
    p.doctor_name,
    p.admission_date,
    p.status,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${filenamePrefix}-${todayIstString()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

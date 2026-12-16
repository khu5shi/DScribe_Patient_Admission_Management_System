import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { QUERY_KEYS } from '../../../constants';
import { patientService } from '../services/patientService';

export function usePatientsQuery(params) {
  return useQuery({
    queryKey: [QUERY_KEYS.PATIENTS, params],
    queryFn: () => patientService.list(params),
    placeholderData: keepPreviousData,
  });
}

export function usePatientQuery(id) {
  return useQuery({
    queryKey: [QUERY_KEYS.PATIENT, id],
    queryFn: () => patientService.getById(id),
    enabled: Boolean(id),
  });
}

export function useDashboardStatsQuery() {
  return useQuery({
    queryKey: [QUERY_KEYS.DASHBOARD_STATS],
    queryFn: () => patientService.getDashboardStats(),
  });
}

export function useWardsQuery() {
  return useQuery({
    queryKey: [QUERY_KEYS.WARDS],
    queryFn: () => patientService.getWards(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useDepartmentsQuery() {
  return useQuery({
    queryKey: [QUERY_KEYS.DEPARTMENTS],
    queryFn: () => patientService.getDepartments(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useDoctorsQuery(departmentId) {
  return useQuery({
    queryKey: [QUERY_KEYS.DOCTORS, departmentId || 'all'],
    queryFn: () => patientService.getDoctors(departmentId),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreatePatientMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => patientService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PATIENTS] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.DASHBOARD_STATS],
      });
    },
  });
}

export function useUpdatePatientMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => patientService.update(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PATIENTS] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.PATIENT, variables.id],
      });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.DASHBOARD_STATS],
      });
    },
  });
}

export function useDeletePatientMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => patientService.remove(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PATIENTS] });
      queryClient.removeQueries({ queryKey: [QUERY_KEYS.PATIENT, id] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.DASHBOARD_STATS],
      });
    },
  });
}

export function useDischargePatientMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => patientService.discharge(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PATIENTS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.PATIENT, id] });
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEYS.DASHBOARD_STATS],
      });
    },
  });
}

import apiClient from '../../../lib/axios';
import { API_PATHS } from '../../../constants';

export const patientService = {
  async list(params) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, value]) => value !== '' && value !== null && value !== undefined
      )
    );
    const { data } = await apiClient.get(API_PATHS.PATIENTS, {
      params: cleanParams,
    });
    return data;
  },

  async getById(id) {
    const { data } = await apiClient.get(API_PATHS.patientById(id));
    return data;
  },

  async create(payload) {
    const { data } = await apiClient.post(API_PATHS.PATIENTS, payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await apiClient.put(API_PATHS.patientById(id), payload);
    return data;
  },

  async remove(id) {
    await apiClient.delete(API_PATHS.patientById(id));
  },

  async discharge(id) {
    const { data } = await apiClient.patch(API_PATHS.dischargePatient(id));
    return data;
  },

  async getDashboardStats() {
    const { data } = await apiClient.get(API_PATHS.DASHBOARD_STATS);
    return data;
  },

  async getWards() {
    const { data } = await apiClient.get(API_PATHS.WARDS);
    return data;
  },

  async getDepartments() {
    const { data } = await apiClient.get(API_PATHS.DEPARTMENTS);
    return data;
  },

  async getDoctors(departmentId) {
    const params = departmentId ? { department_id: departmentId } : {};
    const { data } = await apiClient.get(API_PATHS.DOCTORS, { params });
    return data;
  },
};

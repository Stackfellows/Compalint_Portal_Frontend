import apiClient from '../utils/axiosConfig';

// For this demo, we simulate API calls with local storage and delays
const api = apiClient;

// Mock Data removed for production

// Real API functions
export const registerUser = async (userData) => {
  const response = await api.post('/api/auth/register', userData);
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post('/api/auth/login', credentials);
  return response.data;
};

export const getComplaints = async (filter = 'all') => {
  const response = await api.get(`/api/complaints?filter=${filter}`);
  return response.data.complaints;
};

export const createComplaint = async (complaintData) => {
  // Use FormData for file uploads
  const response = await api.post('/api/complaints', complaintData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data.complaint;
};

export const getPublicDepartments = async () => {
  const response = await api.get('/api/complaints/departments');
  return response.data.departments;
};

export const getComplaintById = async (id) => {
  const response = await api.get(`/api/complaints/${id}`);
  return response.data.complaint;
};

export const updateComplaintStatus = async (id, status) => {
  const response = await api.put(`/api/complaints/${id}/status`, { status });
  return response.data.complaint;
};

export const addMessage = async (id, messageData) => {
  // If messageData is FormData, send it directly
  if (messageData instanceof FormData) {
    const response = await api.post(`/api/complaints/${id}/messages`, messageData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data.message;
  }
  
  // Otherwise send as JSON
  const response = await api.post(`/api/complaints/${id}/messages`, { content: messageData });
  return response.data.message;
};

// Admin APIs
export const getAdminStats = async (filter = 'all') => {
  const response = await api.get(`/api/admin/stats?filter=${filter}`);
  return response.data.stats;
};

export const getStaff = async () => {
  const response = await api.get('/api/admin/staff');
  return response.data.staff;
};

export const addStaff = async (staffData) => {
  const response = await api.post('/api/admin/staff', staffData);
  return response.data.staff;
};

export const updateStaff = async (id, staffData) => {
  const response = await api.put(`/api/admin/staff/${id}`, staffData);
  return response.data;
};

export const deleteStaff = async (id) => {
  const response = await api.delete(`/api/admin/staff/${id}`);
  return response.data;
};

export const getAdminReports = async (filter = 'weekly') => {
  const response = await api.get(`/api/admin/reports?filter=${filter}`);
  return response.data;
};

// Department APIs
export const getDepartments = async () => {
  const response = await api.get('/api/admin/departments');
  return response.data;
};

export const addDepartment = async (deptData) => {
  const response = await api.post('/api/admin/departments', deptData);
  return response.data;
};

export const deleteDepartment = async (id) => {
  const response = await api.delete(`/api/admin/departments/${id}`);
  return response.data;
};

// Staff Status API
export const updateStaffStatus = async (id, status) => {
  const response = await api.patch(`/api/admin/staff/${id}/status`, { status });
  return response.data;
};

// ── Manager APIs ──────────────────────────────────────────
export const getManagerStats = async () => {
  const response = await api.get('/api/manager/stats');
  return response.data.stats;
};

export const getManagerTeamPerformance = async () => {
  const response = await api.get('/api/manager/team-performance');
  return response.data.team;
};

export const getManagerTrend = async () => {
  const response = await api.get('/api/manager/trend');
  return response.data.trend;
};

export const getManagerDepartmentStats = async () => {
  const response = await api.get('/api/manager/department-stats');
  return response.data.departments;
};

export const getManagerComplaints = async (params = {}) => {
  const query = new URLSearchParams(params).toString();
  const response = await api.get(`/api/manager/complaints?${query}`);
  return response.data.complaints;
};

export const createManagerAccount = async (data) => {
  const response = await api.post('/api/manager/create', data);
  return response.data.manager;
};

export const deleteComplaint = async (id) => {
  const response = await api.delete(`/api/complaints/${id}`);
  return response.data;
};

export const getStudents = async () => {
  const response = await api.get('/api/admin/students');
  return response.data.students;
};

export const deleteStudent = async (id) => {
  const response = await api.delete(`/api/admin/students/${id}`);
  return response.data;
};

// ── Announcement APIs ─────────────────────────────────────
export const getAnnouncements = async () => {
  const response = await api.get('/api/announcements');
  return response.data.announcements;
};

export const createAnnouncement = async (data) => {
  const response = await api.post('/api/announcements', data);
  return response.data.announcement;
};

export const toggleAnnouncement = async (id) => {
  const response = await api.patch(`/api/announcements/${id}/toggle`);
  return response.data.announcement;
};

export const deleteAnnouncement = async (id) => {
  const response = await api.delete(`/api/announcements/${id}`);
  return response.data;
};

export const rateComplaint = async (id, data) => {
  const response = await api.post(`/api/complaints/${id}/rate`, data);
  return response.data;
};

export default api;


import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth API
export const authAPI = {
  login: (credentials: { login: string; password?: string }) =>
    api.post('/auth/login', credentials),
  
  logout: () => api.post('/auth/logout'),
  
  me: () => api.get('/me'),
};

// Students API
export const studentsAPI = {
  getAll: (params?: any) => api.get('/students', { params }),
  
  getById: (id: string) => api.get(`/students/${id}`),
  
  create: (data: any) => api.post('/students', data),
  
  update: (id: string, data: any) => api.put(`/students/${id}`, data),
  
  delete: (id: string) => api.delete(`/students/${id}`),
  
  import: (data: { items: any[] }) => api.post('/students/import', data),
};

// Teachers API
export const teachersAPI = {
  getAll: (params?: any) => api.get('/teachers', { params }),
  
  getById: (id: string) => api.get(`/teachers/${id}`),
  
  create: (data: any) => api.post('/teachers', data),
  
  update: (id: string, data: any) => api.put(`/teachers/${id}`, data),
  
  delete: (id: string) => api.delete(`/teachers/${id}`),
  
  import: (data: { items: any[] }) => api.post('/teachers/import', data),
};

// Classes API
export const classesAPI = {
  getAll: (params?: any) => api.get('/classes', { params }),
  
  getById: (id: string) => api.get(`/classes/${id}`),
  
  create: (data: any) => api.post('/classes', data),
  
  update: (id: string, data: any) => api.put(`/classes/${id}`, data),
  
  delete: (id: string) => api.delete(`/classes/${id}`),
};

// Majors API
export const majorsAPI = {
  getAll: (params?: any) => api.get('/majors', { params }),
  
  getById: (id: string) => api.get(`/majors/${id}`),
  
  create: (data: any) => api.post('/majors', data),
  
  update: (id: string, data: any) => api.put(`/majors/${id}`, data),
  
  delete: (id: string) => api.delete(`/majors/${id}`),
};

// Schedules API
export const schedulesAPI = {
  getAll: (params?: any) => api.get('/schedules', { params }),
  
  getMySchedules: () => api.get('/me/schedules'),
  
  getByClass: (classId: string) => api.get(`/classes/${classId}/schedules`),
  
  getByTeacher: (teacherId: string) => api.get(`/teachers/${teacherId}/schedules`),
};

// Attendance API
export const attendanceAPI = {
  scan: (data: { token: string }) => api.post('/attendance/scan', data),
  
  manual: (data: any) => api.post('/attendance/manual', data),
  
  getMyAttendance: (params?: any) => api.get('/me/attendance', { params }),
  
  getBySchedule: (scheduleId: string, params?: any) =>
    api.get(`/attendance/schedules/${scheduleId}`, { params }),
  
  markExcuse: (attendanceId: string, data: any) =>
    api.post(`/attendance/${attendanceId}/excuse`, data),
};

// QR Code API
export const qrCodeAPI = {
  generate: (data: any) => api.post('/qrcodes/generate', data),
  
  getActive: () => api.get('/qrcodes/active'),
  
  revoke: (token: string) => api.post(`/qrcodes/${token}/revoke`),
};

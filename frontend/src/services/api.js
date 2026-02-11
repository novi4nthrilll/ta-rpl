import axios from 'axios';
import { API_BASE_URL, TOKEN_KEY } from '../utils/constants';

// Create axios instance
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    timeout: 10000, // 10 detik timeout agar tidak hanging
});

// Request interceptor - add token to requests
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem(TOKEN_KEY);
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor - handle 401 errors
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Clear token and redirect to login only if not already there
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem('userRole');
            localStorage.removeItem('userIdentifier');
            
            if (window.location.pathname !== '/' && !window.location.pathname.startsWith('/login')) {
                window.location.href = '/';
            }
        }
        return Promise.reject(error);
    }
);

// QR Code API Functions
export const generateQRCode = async (scheduleId, duration = 30) => {
    const response = await apiClient.post('qrcodes/generate', {
        schedule_id: scheduleId,
        duration: duration
    });
    return response.data;
};

export const scanQRCode = async (token) => {
    const response = await apiClient.post('attendance/scan', {
        token: token // Backend refactored to expect 'token'
    });
    return response.data;
};

export const getActiveQRCodes = async () => {
    const response = await apiClient.get('qrcodes/active');
    return response.data;
};

// Students API Functions
export const studentsAPI = {
    getAll: (params) => apiClient.get('/students', { params }),
    getById: (id) => apiClient.get(`/students/${id}`),
    create: (data) => apiClient.post('/students', data),
    update: (id, data) => apiClient.put(`/students/${id}`, data),
    delete: (id) => apiClient.delete(`/students/${id}`),
    import: (data) => apiClient.post('/students/import', data),
};

// Classes API Functions
export const classesAPI = {
    getAll: (params) => apiClient.get('/classes', { params }),
};

export default apiClient;
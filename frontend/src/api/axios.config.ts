import axios from 'axios';
import { API_BASE_URL, IMAGE_BASE_URL } from '../config';

export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor para agregar token
api.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Sanitizar mensajes técnicos o con direcciones IP para mostrar siempre mensajes limpios al usuario
export const sanitizeErrorMessage = (msg: any, fallback = 'No se pudo completar la solicitud en este momento. Intenta nuevamente.'): string => {
    if (typeof msg !== 'string' || !msg.trim()) {
        return fallback;
    }
    const technicalPattern = /(\b\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\b|failed to connect|could not connect|\(sequence\)|:1433\b|econnrefused|etimedout|esocket|elogin|connectionerror|requesterror|network error|request failed with status code|mssql|tbl_|sql server|timeout of)/i;
    if (technicalPattern.test(msg)) {
        return 'El servicio no está disponible temporalmente. Por favor, intenta nuevamente en unos momentos.';
    }
    return msg;
};

// Interceptor para manejar errores
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error?.response?.data && typeof error.response.data === 'object') {
            if (typeof error.response.data.error === 'string') {
                error.response.data.error = sanitizeErrorMessage(error.response.data.error);
            }
            if (typeof error.response.data.message === 'string') {
                error.response.data.message = sanitizeErrorMessage(error.response.data.message);
            }
        }
        if (typeof error?.message === 'string') {
            error.message = sanitizeErrorMessage(error.message);
        }

        if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
            sessionStorage.removeItem('token');
            sessionStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
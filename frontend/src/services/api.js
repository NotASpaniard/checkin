/**
 * API Service - Central HTTP client
 * File: frontend/src/services/api.js
 */

import axios from 'axios';

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30000,
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        // Add auth token if needed in the future
        const token = localStorage.getItem('auth_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        console.log(`→ ${config.method.toUpperCase()} ${config.url}`);
        return config;
    },
    (error) => {
        console.error('Request error:', error);
        return Promise.reject(error);
    }
);

// Response interceptor
api.interceptors.response.use(
    (response) => {
        console.log(`← ${response.status} ${response.config.url}`);
        return response;
    },
    (error) => {
        if (error.response) {
            // Server responded with error
            console.error('Response error:', {
                status: error.response.status,
                data: error.response.data,
                url: error.config ? .url
            });

            // Handle specific error codes
            if (error.response.status === 401) {
                // Unauthorized - redirect to login in the future
                console.warn('Unauthorized access');
            } else if (error.response.status === 404) {
                console.warn('Resource not found');
            } else if (error.response.status >= 500) {
                console.error('Server error occurred');
            }
        } else if (error.request) {
            // Request made but no response
            console.error('No response from server:', error.message);
        } else {
            // Something else happened
            console.error('Request setup error:', error.message);
        }

        return Promise.reject(error);
    }
);

export default api;
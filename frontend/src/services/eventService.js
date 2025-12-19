/**
 * Event Service - API calls for events
 * File: frontend/src/services/eventService.js
 */

import api from './api';

const eventService = {
    /**
     * Get all events
     */
    async getEvents(params = {}) {
        try {
            const response = await api.get('/events', { params });
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    },

    /**
     * Get single event by ID
     */
    async getEvent(eventId) {
        try {
            const response = await api.get(`/events/${eventId}`);
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    },

    /**
     * Create new event
     */
    async createEvent(eventData) {
        try {
            const response = await api.post('/events', eventData);
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    },

    /**
     * Update event
     */
    async updateEvent(eventId, eventData) {
        try {
            const response = await api.put(`/events/${eventId}`, eventData);
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    },

    /**
     * Delete event (soft delete)
     */
    async deleteEvent(eventId) {
        try {
            const response = await api.delete(`/events/${eventId}`);
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    },

    /**
     * Activate event (change status to 'ongoing')
     */
    async activateEvent(eventId) {
        try {
            const response = await api.post(`/events/${eventId}/activate`);
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    },

    /**
     * Complete event (change status to 'completed')
     */
    async completeEvent(eventId) {
        try {
            const response = await api.post(`/events/${eventId}/complete`);
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    },

    /**
     * Get event registrations
     */
    async getEventRegistrations(eventId, params = {}) {
        try {
            const response = await api.get(`/registrations/events/${eventId}`, { params });
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    },

    /**
     * Get event check-ins
     */
    async getEventCheckins(eventId, params = {}) {
        try {
            const response = await api.get(`/checkins/events/${eventId}`, { params });
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    },

    /**
     * Sync check-ins from FaceMe
     */
    async syncCheckins(eventId, params = {}) {
        try {
            const response = await api.post(`/checkins/sync/${eventId}`, null, { params });
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    },

    /**
     * Get event analytics
     */
    async getEventAnalytics(eventId) {
        try {
            const [hourly, cameraStats, groupStats, summary] = await Promise.all([
                api.get(`/analytics/events/${eventId}/hourly`),
                api.get(`/analytics/events/${eventId}/camera-stats`),
                api.get(`/analytics/events/${eventId}/group-stats`),
                api.get(`/analytics/events/${eventId}/summary`)
            ]);

            return {
                hourly: hourly.data,
                cameraStats: cameraStats.data,
                groupStats: groupStats.data,
                summary: summary.data
            };
        } catch (error) {
            throw this.handleError(error);
        }
    },

    /**
     * Error handler
     */
    handleError(error) {
        const message = error.response ? .data ? .detail ||
            error.response ? .data ? .message ||
            error.message ||
            'An error occurred';

        return new Error(message);
    }
};

export default eventService;
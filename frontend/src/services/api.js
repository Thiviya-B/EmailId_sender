import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API methods
const apiService = {
  // Dashboard
  getDashboardStats: () => api.get('/api/dashboard/stats'),
  getRecentMeetings: () => api.get('/api/meetings/recent'),
  getRecentActionItems: () => api.get('/api/action-items/recent'),

  // Meetings
  getAllMeetings: (params) => api.get('/api/meetings', { params }),
  getMeeting: (id) => api.get(`/api/meetings/${id}`),
  createMeeting: (data) => api.post('/api/meetings', data),
  updateMeeting: (id, data) => api.put(`/api/meetings/${id}`, data),
  deleteMeeting: (id) => api.delete(`/api/meetings/${id}`),
  uploadMeetingFile: (formData) => {
    return api.post('/api/meetings/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  processMeeting: (id) => api.post(`/api/meetings/${id}/process`),

  // Transcripts
  getAllTranscripts: (params) => api.get('/api/transcripts', { params }),
  getTranscript: (id) => api.get(`/api/transcripts/${id}`),
  getMeetingTranscript: (meetingId) => api.get(`/api/meetings/${meetingId}/transcript`),

  // Summaries
  getAllSummaries: (params) => api.get('/api/summaries', { params }),
  getSummary: (id) => api.get(`/api/summaries/${id}`),
  getMeetingSummary: (meetingId) => api.get(`/api/meetings/${meetingId}/summary`),

  // Action Items
  getAllActionItems: (params) => api.get('/api/action-items', { params }),
  getActionItem: (id) => api.get(`/api/action-items/${id}`),
  createActionItem: (data) => api.post('/api/action-items', data),
  updateActionItem: (id, data) => api.put(`/api/action-items/${id}`, data),
  deleteActionItem: (id) => api.delete(`/api/action-items/${id}`),
  getMeetingActionItems: (meetingId) => api.get(`/api/meetings/${meetingId}/action-items`),

  // Participants
  getMeetingParticipants: (meetingId) => api.get(`/api/meetings/${meetingId}/participants`),
  addParticipant: (meetingId, data) => api.post(`/api/meetings/${meetingId}/participants`, data),
  updateParticipant: (participantId, data) => api.put(`/api/participants/${participantId}`, data),
  deleteParticipant: (participantId) => api.delete(`/api/participants/${participantId}`),

  // Export
  exportMeetingMinutes: (meetingId, format = 'pdf') => {
    return api.get(`/api/meetings/${meetingId}/export/${format}`, {
      responseType: 'blob',
    });
  },
  exportActionItems: (meetingId, format = 'csv') => {
    return api.get(`/api/meetings/${meetingId}/action-items/export/${format}`, {
      responseType: 'blob',
    });
  },

  // Processing Status
  getProcessingStatus: (meetingId) => api.get(`/api/meetings/${meetingId}/status`),
  getProcessingLogs: (meetingId) => api.get(`/api/meetings/${meetingId}/logs`),

  // Search
  searchMeetings: (query) => api.get('/api/search/meetings', { params: { q: query } }),
  searchActionItems: (query) => api.get('/api/search/action-items', { params: { q: query } }),
  searchTranscripts: (query) => api.get('/api/search/transcripts', { params: { q: query } }),

  // Settings
  getSettings: () => api.get('/api/settings'),
  updateSettings: (data) => api.put('/api/settings', data),

  // Health check
  healthCheck: () => api.get('/api/health'),
};

export default apiService;
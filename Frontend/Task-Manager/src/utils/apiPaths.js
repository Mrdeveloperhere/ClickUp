export const BASE_URL = 'http://localhost:5000';

// utils/apiPaths.js
export const API_PATHS = {
    AUTH:{
        LOGIN: `${BASE_URL}/api/auth/login`,
        SIGNUP: `${BASE_URL}/api/auth/signup`,
        PROFILE: `${BASE_URL}/api/auth/profile`,
    },
    USER:{
        GET_ALL_USERS: `${BASE_URL}/api/users`,
        GET_USER_BY_ID: (userId)   => `${BASE_URL}/api/users/${userId}`,
        CREATE_USER: `${BASE_URL}/api/users`,
        UPDATE_USER: (userId) => `${BASE_URL}/api/users/${userId}`,
        DELETE_USER: (userId) => `${BASE_URL}/api/users/${userId}`,
    },

    TASK:{
     GET_DASHBOARD_DATA: `${BASE_URL}/api/tasks/dashboard`,
     GET_USER_DASHBOARD_DATA:   `${BASE_URL}/api/tasks/user-dashboard/`,
     GET_ALL_TASKS: `${BASE_URL}/api/tasks`,
        GET_TASK_BY_ID: (taskId) => `${BASE_URL}/api/tasks/${taskId}`,
        CREATE_TASK: `${BASE_URL}/api/tasks`,
        UPDATE_TASK: (taskId) => `${BASE_URL}/api/tasks/${taskId}`,
        DELETE_TASK: (taskId) => `${BASE_URL}/api/tasks/${taskId}`,

        UPDATE_TASK_STATUS: (taskId) => `${BASE_URL}/api/tasks/${taskId}/status`,
        UPDATE_TASK_CHECKLIST: (taskId) => `${BASE_URL}/api/tasks/${taskId}/todo`,
    },

    REPORT:{
        EXPORT_TASKS: `${BASE_URL}/api/reports/export/tasks`,
        EXPORT_USERS: `${BASE_URL}/api/reports/export/users`,
    },

    IMAGE:{
        UPLOAD_IMAGE: `${BASE_URL}/api/auth/upload-image`,
    },
};
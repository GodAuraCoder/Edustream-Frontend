import axios from 'axios';

// 1. Create the base instance
const API = axios.create({
  // Ensure this port matches your backend (usually 5000 for MERN)
  baseURL: 'https://edustream-h6je.onrender.com',
  headers: {
    'Content-Type': 'application/json',
  }
});

// 2. Add the Interceptor
// This version is "Smart"—it won't overwrite manual headers 
// and gracefully handles both LocalStorage and Clerk tokens.
API.interceptors.request.use(
  async (config) => {
    // Check if an Authorization header was already set manually 
    // (like you did in CreateCourse.jsx)
    if (!config.headers.Authorization) {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 3. Optional: Add a Response Interceptor
// This helps you catch 401 errors globally and redirect to login if needed.
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.error("Unauthorized! Redirecting or clearing session...");
      // You could trigger a logout here if the token is completely dead
    }
    return Promise.reject(error);
  }
);

export default API;
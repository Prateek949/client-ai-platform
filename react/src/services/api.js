import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

// 1. Create an Axios Instance
const api = axios.create({
  baseURL: API_BASE_URL,
});

// 2. Add an Interceptor
// This code runs AUTOMATICALLY before every request to attach the token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

/* ================= TICKETS ================= */

export const getAllTickets = async (params) => {
  const response = await api.get("/tickets" ,{ params });
  return response.data; // Axios returns data in the .data property
};


export const getTicketById = async (ticketId) => {
  if (!ticketId) return null;
  const response = await api.get(`/tickets/${ticketId}`);
  return response.data;
};

export const updateTicketStatus = async (ticketId, status) => {
  const response = await api.put(`/tickets/${ticketId}/status`, { status });
  return response.data;
};

export const assignAgent = async (ticketId, agentName) => {
  const response = await api.put(`/tickets/${ticketId}/assign`, { agentName });
  return response.data;
};



export const addComment = async (ticketId, message) => {
  const response = await api.post(`/tickets/${ticketId}/comment`, { 
    message:message, 
    author: JSON.parse(localStorage.getItem("user"))?.name || "Agent" 
  });
  return response.data;
};

export const createTicket = async (ticketData) => {
  const response = await api.post("/tickets/create", ticketData);
  return response.data;
};

/* ================= ANALYTICS ================= */

export const getAnalytics = async () => {
  const response = await api.get("/analytics");
  return response.data;
};

/* ================= NOTIFICATIONS ================= */

export const fetchNotifications = async () => {
  const response = await api.get("/notifications");
  return response.data;
};

export const markNotificationRead = async (id) => {
  const response = await api.put(`/notifications/${id}/read`);
  return response.data;
};


export const bulkUpdateTickets = async (data) => {
  // data = { ids: [...], updates: { status: "Resolved" } }
  const response = await api.put("/tickets/bulk-update", data);
  return response.data;
};

///----------------- CLIENT PORTAL ----------------

export const  getClientDashboard = async () => {
  const response = await api.get("/tickets/client/");
  return response.data;
}

export const getClientTickets = async () => {
  const response = await api.get("/tickets/client");
  return response.data;
}
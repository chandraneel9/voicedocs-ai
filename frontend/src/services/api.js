import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

// Common Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
});

// Chat API
export async function askQuestion(question) {
  const response = await api.post("/api/chat", {
    question,
  });

  return response.data;
}

// PDF upload API
export async function uploadDocument(file) {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post(
    "/api/documents/upload",
    formData
  );

  return response.data;
}

// Audio processing API
export async function uploadAudio(file) {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post(
    "/api/audio/process",
    formData
  );

  return response.data;
}

// Health check
export async function checkBackendHealth() {
  const response = await api.get("/api/health");

  return response.data;
}

export default api;

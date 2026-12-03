import axios from "axios";

import axios from "axios";

const API_BASE_URL = "http://10.42.0.254:8000";

export const askQuestion = async (question) => {
  const response = await axios.post(
    `${API_BASE_URL}/api/chat`,
    {
      question: question,
    }
  );

  return response.data;
};

export async function askQuestion(question) {
  const response = await api.post("/api/chat", {
    question,
  });

  return response.data;
}

export async function uploadDocument(file) {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post(
    "/api/documents/upload",
    formData
  );

  return response.data;
}

export async function uploadAudio(file) {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post(
    "/api/audio/process",
    formData
  );

  return response.data;
}

export default api;
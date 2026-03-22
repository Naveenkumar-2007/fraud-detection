import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://127.0.0.1:8000" : "")
});

export const predictRisk = async (payload) => {
  const response = await api.post("/api/predict", payload, {
    headers: { "Content-Type": "application/json" }
  });
  return response.data;
};

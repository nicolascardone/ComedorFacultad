export const getApiBaseUrl = () => {
  const apiBase = import.meta.env.VITE_BASE_API_URL ?? "http://localhost:8081";
  return apiBase.replace(/\/$/, ""); // remueve / final si existe
};
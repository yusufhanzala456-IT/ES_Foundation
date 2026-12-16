const API_BASE_URL = "http://localhost:8081";

function getToken() {
  return localStorage.getItem("es_jwt_token");
}

function setToken(token) {
  localStorage.setItem("es_jwt_token", token);
}

function clearToken() {
  localStorage.removeItem("es_jwt_token");
}

async function apiRequest(endpoint, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  const token = getToken();
  if (token) {
    headers["Authorization"] = "Bearer " + token;
  }
  const response = await fetch(API_BASE_URL + endpoint, { ...options, headers });
  const text = await response.text();
  let data = text;
  try { data = JSON.parse(text); } catch (_) {}
  if (!response.ok) {
    throw new Error(typeof data === "object" && data.message ? data.message : "Request failed (" + response.status + ")");
  }
  return data;
}

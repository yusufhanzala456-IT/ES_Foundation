async function loginUser(email, password) {
  const data = await apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
  const token = data.token || data.accessToken || data.jwt;
  if (!token) {
    throw new Error("Login succeeded, but no token field found in response.");
  }
  setToken(token);
  return data;
}

function logoutUser() {
  clearToken();
  renderState();
}

const loginModal = document.getElementById("login-modal");
const openLoginBtn = document.getElementById("open-login-btn");
const closeLoginBtn = document.getElementById("close-login-btn");
const logoutBtn = document.getElementById("logout-btn");
const userPill = document.getElementById("user-pill");
const loginForm = document.getElementById("login-form");
const loginStatus = document.getElementById("login-status");
const enquiryForm = document.getElementById("enquiry-form");
const enqStatus = document.getElementById("enq-status");

function syncAuthUI() {
  const active = Boolean(getToken());
  openLoginBtn.classList.toggle("hidden", active);
  logoutBtn.classList.toggle("hidden", !active);
  userPill.classList.toggle("hidden", !active);
  userPill.textContent = active ? "Signed In" : "";
}

openLoginBtn.addEventListener("click", () => { loginStatus.textContent = ""; loginModal.classList.remove("hidden"); });
closeLoginBtn.addEventListener("click", () => loginModal.classList.add("hidden"));
logoutBtn.addEventListener("click", () => { clearToken(); syncAuthUI(); });

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginStatus.style.color = "#0f172a";
  loginStatus.textContent = "Signing in...";
  try {
    await loginUser(document.getElementById("login-email").value.trim(), document.getElementById("login-password").value);
    loginModal.classList.add("hidden");
    syncAuthUI();
  } catch (err) {
    loginStatus.style.color = "#b91c1c";
    loginStatus.textContent = err.message;
  }
});

enquiryForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  enqStatus.style.color = "#0f172a";
  enqStatus.textContent = "Sending enquiry...";
  const payload = { name: document.getElementById("enq-name").value.trim(), email: document.getElementById("enq-email").value.trim(), message: document.getElementById("enq-msg").value.trim() };
  try {
    await apiRequest("/api/enquiries", { method: "POST", body: JSON.stringify(payload) });
    enqStatus.style.color = "#166534";
    enqStatus.textContent = "Enquiry submitted successfully.";
    enquiryForm.reset();
  } catch (err) {
    enqStatus.style.color = "#b91c1c";
    enqStatus.textContent = "Backend check: " + err.message;
  }
});

syncAuthUI();

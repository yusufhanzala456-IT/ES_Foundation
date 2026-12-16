# E.S. Foundation — Frontend Portal

A clean, easy-to-read web portal for **E.S. Foundation** built with **HTML**, **CSS**, and **JavaScript**, connected to the Spring Boot backend on port **8081**.

---

## 1. What This Frontend Does (In Simple Words)

Think of this frontend as the **front desk and student face** of **E.S. Foundation**:

1. **Home & Programs View:** Shows foundation programs, guidance tracks, and key highlights clearly.
2. **Quick Enquiry Form:** Lets visitors send questions directly to the backend server.
3. **Login Window (JWT):** Lets users sign in and keeps their login token safely in the browser.
4. **Backend Bridge:** Connects smoothly with the Java Spring Boot API at `http://localhost:8081`.

---

## 2. How Frontend & Backend Connect

```text
[ User in Browser ]
       |
       |  1. Fills form or clicks Login
       v
[ js/app.js & js/auth.js ]
       |
       |  2. Sends JSON + Bearer <JWT> (if logged in)
       v
[ js/api.js ]
       |
       |  3. Calls http://localhost:8081
       v
[ Spring Boot Backend ]
```

---

## 3. Frontend Folder Structure

```text
es-foundation-frontend/
├── index.html       # Main landing page, programs, enquiry form & login modal
├── css/
│   └── style.css    # Layout, colors, cards, responsive grid & modal styles
├── js/
│   ├── api.js       # Base URL (http://localhost:8081) & fetch helper with JWT
│   ├── auth.js      # Login, logout & token storage helpers
│   └── app.js       # UI events for login modal, enquiry form & auth state
└── README.md        # Frontend guide
```

---

## 4. Connected API Endpoints

| Action | Method | Endpoint | Token Needed |
| :--- | :--- | :--- | :--- |
| **User Login** | `POST` | `/api/auth/login` | No |
| **Send Enquiry** | `POST` | `/api/enquiries` | No |

---

## 5. How to Run Locally

1. Start the **Spring Boot backend** first so `http://localhost:8081` is active.
2. Open a terminal inside `es-foundation-frontend/` and run:

```bash
python -m http.server 5500
```

3. Open **http://localhost:5500** in your browser.

---

## 6. Clean Frontend Practices

- **Single API Wrapper:** All network calls go through `js/api.js` so headers and errors stay consistent.
- **Clear UI Feedback:** Shows loading, success, and error messages directly on forms and modals.
- **Clean Separation:** HTML handles structure, CSS handles look, and JS handles behavior.

---

## 7. UI Preview & Backend Integration

- **Backend API Target:** `http://localhost:8081` (Spring Boot REST API + Swagger UI at `/swagger-ui/index.html`)
- **Screenshots Folder:** Place app screenshots in `assets/screenshots/` (for example, `home.png` and `login-modal.png`) and link them here once captured:

```markdown
![E.S. Foundation Home](assets/screenshots/home.png)
```

---

## 8. Key Frontend Highlights

- **Centralized API Client (`js/api.js`):** Attaches `Authorization: Bearer <token>` automatically when logged in and normalizes JSON/text error handling.
- **Session & Auth State (`js/auth.js` & `js/app.js`):** Stores JWT in `localStorage`, toggles login/logout UI states cleanly, and handles enquiry submissions.
- **Responsive Layout (`css/style.css`):** Uses CSS Grid/Flexbox, sticky navigation, modal dialog, and mobile breakpoints without heavy frameworks.

---

## 9. Related Repository

- **Backend Service:** `esfoundation-backend` (Java 21, Spring Boot, MySQL `esfoundation-db`, JWT & Gmail SMTP on port `8081`).

# E.S. Foundation — REST API Backend

![Java](https://img.shields.io/badge/Java-21-orange?style=flat-square&logo=openjdk) ![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-brightgreen?style=flat-square&logo=springboot) ![MySQL](https://img.shields.io/badge/MySQL-8.0-blue?style=flat-square&logo=mysql) ![Auth](https://img.shields.io/badge/Security-Stateless%20JWT-red?style=flat-square&logo=jsonwebtokens) ![Build](https://img.shields.io/badge/Build-Maven-C71A36?style=flat-square&logo=apachemaven)

> A clean, layered, production-minded RESTful backend for **E.S. Foundation**, engineered with **Java 21**, **Spring Boot 3**, **MySQL 8**, **JWT Security**, and **Gmail SMTP**.

---

## 1. Overview

This backend powers the core operations of **E.S. Foundation** with strict security, clean separation of concerns, and zero hardcoded credentials:

- **Stateless Authentication:** Secures protected routes using signed JSON Web Tokens (JWT) and BCrypt password hashing.
- **Layered Architecture:** Separates HTTP routing, business rules, data transfer objects, and database persistence.
- **Automated Notifications:** Integrates **Gmail SMTP** to dispatch transactional and status emails automatically.
- **Externalized Configuration:** Reads all database, JWT, and mail secrets dynamically from a git-ignored `.env` file.

---

## 2. How a Request Flows (Live Pipeline)

```text
Client (Web / App / Postman)
       |
       |  HTTP Request + Authorization: Bearer <JWT>
       v
+---------------------------------------+
|  JwtAuthenticationFilter (Security)   | ---> Invalid/Expired? ---> 401 / 403 Blocked
+---------------------------------------+
       |  Valid Token & Role
       v
+---------------------------------------+
|  REST Controller Layer                | ---> Validates Request DTOs
+---------------------------------------+
       |
       v
+---------------------------------------+
|  Service Layer (Core Business Logic)  | ---> Triggers Gmail SMTP Notifications
+---------------------------------------+
       |
       v
+---------------------------------------+
|  JPA Repository (Hibernate ORM)       | ---> Parameterized Queries
+---------------------------------------+
       |
       v
[ MySQL Database: esfoundation-db ]
```

---

## 3. Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Language** | Java 21 (LTS) | Core application runtime |
| **Framework** | Spring Boot 3.x | REST APIs, Dependency Injection, Auto-configuration |
| **Security** | Spring Security + JWT | Stateless authentication & role-based access control |
| **Database** | MySQL 8.0 (`esfoundation-db`) | Relational data storage |
| **ORM** | Spring Data JPA / Hibernate | Entity mapping & repository abstraction |
| **Email** | Spring Mail (Gmail SMTP) | Automated email alerts & verification |
| **Build Tool** | Apache Maven | Dependency management & packaging |

---

## 4. Project Directory Structure

```text
esfoundation-backend/
├── src/main/java/com/esfoundation/
│   ├── config/          # SecurityFilterChain, CORS, PasswordEncoder & Mail setup
│   ├── controller/      # REST API endpoints (entry points for client requests)
│   ├── dto/             # Request & Response Data Transfer Objects
│   ├── entity/          # JPA/Hibernate entities mapped to MySQL tables
│   ├── exception/       # GlobalExceptionHandler for clean, unified JSON errors
│   ├── repository/      # Spring Data JPA interfaces for MySQL persistence
│   ├── security/        # JWT token generation, validation & custom auth filter
│   └── service/         # Core business logic & Gmail SMTP integration
├── src/main/resources/
│   └── application.yml  # Server (port 8081), JPA & SMTP configurations
├── .env.example         # Safe template for required environment variables
├── .gitignore           # Excludes .env, target/, and IDE files from Git
└── pom.xml              # Maven dependencies & Java 21 build setup
```

---

## 5. Environment Configuration

Copy `.env.example` to `.env` in the project root and populate your local credentials before starting the server:

```env
# Database (MySQL)
DB_URL=jdbc:mysql://localhost:3306/esfoundation-db
DB_USERNAME=root
DB_PASSWORD=your_mysql_password

# JWT Security
JWT_SECRET=your_256_bit_secret_key
JWT_EXPIRATION=86400000

# Gmail SMTP
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your_email@gmail.com
MAIL_PASSWORD=your_gmail_app_password
```

---

## 6. Setup & Running Locally

### Prerequisites
- **JDK 21** installed and added to system `PATH`
- **Maven 3.8+**
- **MySQL 8.0** running locally with database `esfoundation-db`

### Run Commands
```bash
# 1. Clone the repository
git clone <your-repository-url>
cd esfoundation-backend

# 2. Build the project
mvn clean install

# 3. Start the Spring Boot server
mvn spring-boot:run
```

The backend server starts on **http://localhost:8081**.

---

## 7. Security & Engineering Standards

- **Zero Hardcoded Secrets:** All sensitive credentials reside exclusively in `.env` (ignored by Git via `.gitignore`).
- **Stateless Sessions:** Configured with `SessionCreationPolicy.STATELESS` so every request is independently verified via JWT.
- **Encrypted Passwords:** User passwords are never stored in plain text; hashed using `BCryptPasswordEncoder`
- **Centralized Error Handling:** Predictable HTTP status codes and clean error payloads via `@RestControllerAdvice`.

---

## 8. API Reference & Interactive Docs

- **Swagger / OpenAPI UI:** `http://localhost:8081/swagger-ui/index.html` (available when the server is running)
- **Base URL:** `http://localhost:8081`

### Sample Login Request & Response
```json
// POST /api/auth/login
{
  "email": "admin@esfoundation.org",
  "password": "YourPassword123"
}
```n```json
// 200 OK Response
{
  "token": "<jwt_bearer_token>",
  "tokenType": "Bearer"
}
```

---

## 9. Key Engineering Decisions

- **Stateless JWT Security:** Uses `SessionCreationPolicy.STATELESS` and a custom JWT filter so every protected API call is verified cleanly without server session overhead.
- **Secret Externalization:** Keeps credentials, JWT secret, and mail settings inside `.env` (git-ignored) and wires them via Spring property placeholders.
- **Centralized Exception Handling:** Uses global exception handling so invalid inputs, auth failures, and runtime errors return clean JSON responses instead of raw stack traces.
- **Relational Persistence & Mail:** Maps domain entities via Spring Data JPA / Hibernate to MySQL (`esfoundation-db`) and supports Gmail SMTP notifications.

---

## 10. Related Repository

- **Frontend Portal:** `es-foundation-frontend` (HTML, CSS, Vanilla JavaScript connected to `http://localhost:8081`).

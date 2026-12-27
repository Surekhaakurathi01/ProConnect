# ProConnect — Full-Stack Project (React + Spring Boot)

ProConnect is a full-stack service-booking platform connecting customers with verified professionals, complete with role-based dashboards (**User**, **Professional**, **Admin**, and **Customer Support**), booking management, portfolio CRUD, support tickets, and a multilingual **Gemini AI** assistant.

## Tech Stack

- **Frontend (`frontend/`):** React 18, Vite, React Router, custom SaaS design system (`Plus Jakarta Sans` + `Inter`)
- **Backend (`backend/`):** Java 21+, **Spring Boot 3.5.4**, Spring Web, **Spring Data JPA**, **H2** file-persistent database, BCrypt (`spring-security-crypto`), **JWT** (`jjwt 0.12.6`)
- **AI Integration:** Google **Gemini API** (`gemini-3.8-flash`) with automatic built-in database-aware fallback

## Folder Structure

```text
professional-master/
├── frontend/                  # React + Vite frontend (port 5173)
│   ├── src/
│   │   ├── api/client.js      # Centralized API client with JWT auth
│   │   ├── components/        # Pages, shared Navbar, and 4 role dashboards
│   │   ├── contexts/          # Persistent AuthContext
│   │   └── styles/theme.css   # Unified SaaS design system
│   ├── package.json
│   └── vite.config.js         # Proxies /api -> http://localhost:5000
├── backend/                   # Spring Boot Maven backend (port 5000)
│   ├── data/                  # Auto-created H2 DB (proconnectdb.mv.db)
│   ├── src/main/
│   │   ├── java/com/proconnect/
│   │   │   ├── config/        # CORS, JWT interceptor, DataSeeder
│   │   │   ├── controller/    # REST API controllers
│   │   │   ├── exception/     # Global JSON error handler
│   │   │   ├── model/         # JPA @Entity classes
│   │   │   ├── repository/    # Spring Data JPA repositories
│   │   │   └── security/      # JWT service, BCrypt, AuthContext
│   │   └── resources/application.properties
│   ├── .env.example
│   └── pom.xml
└── package.json
```

## Quick Start

**Prerequisites:** Java 21+ (tested on Java 25 LTS), Maven 3.9+, Node.js 18+.

1. **Configure optional environment variables (`backend/.env`):**
   ```bash
   cp backend/.env.example backend/.env
   ```
   Add your `GEMINI_API_KEY` if you want live Gemini AI responses (the app works without it using the built-in responder).

2. **Build and run the Spring Boot backend (port 5000):**
   ```bash
   cd backend
   mvn -DskipTests package
   java -jar target/proconnect-backend-1.0.0.jar
   ```
   - Health check: `http://localhost:5000/api/health`
   - H2 Database Console: `http://localhost:5000/h2-console` (JDBC URL: `jdbc:h2:file:./data/proconnectdb`, User: `sa`, Password: empty)

3. **Run the React frontend (port 5173, in a second terminal):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open `http://localhost:5173`. Vite proxies all `/api/*` requests to the Spring Boot server on `http://localhost:5000`.

## Demo Accounts

Seeded automatically on startup by `DataSeeder.java`:

| Role | Email | Password |
|------|-------|----------|
| User | `neha@example.com` | `password123` |
| User | `amit@example.com` | `password123` |
| Professional | `priya@example.com` | `password123` |
| Professional | `ravi@example.com` | `password123` |
| Admin | `admin@proconnect.com` | `admin123` |
| Customer Support | `support@proconnect.com` | `support123` |

## REST API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/health` | Public | Server status and feature flags |
| POST | `/api/auth/signup` | Public | Register a new account and get JWT |
| POST | `/api/auth/login` | Public | Authenticate user and get JWT |
| GET | `/api/auth/me` | Auth | Current user & linked professional profile |
| GET | `/api/professionals?q=` | Public | List or search professionals |
| GET | `/api/professionals/:idOrName` | Public | Get professional details + portfolio |
| POST | `/api/professionals/register` | Public | Self-register as a professional |
| POST | `/api/professionals` | Admin | Add a professional |
| PATCH | `/api/professionals/:id` | Owner/Admin | Update professional profile |
| DELETE | `/api/professionals/:id` | Admin | Remove a professional |
| GET | `/api/users` | Admin | List registered users |
| DELETE | `/api/users/:id` | Admin | Delete a user |
| GET | `/api/bookings` | Auth | Role-scoped bookings list |
| POST | `/api/bookings` | Public/Auth | Create a booking |
| PATCH | `/api/bookings/:id/status` | Role-scoped | Confirm / complete / cancel booking |
| DELETE | `/api/bookings/:id` | Owner/Admin | Delete a booking |
| GET | `/api/portfolio?professionalId=` | Public | List portfolio items |
| POST | `/api/portfolio` | Pro/Admin | Add portfolio item |
| DELETE | `/api/portfolio/:id` | Pro/Admin | Remove portfolio item |
| GET | `/api/tickets` | Auth | List support tickets (all for Support/Admin) |
| POST | `/api/tickets` | Public/Auth | Submit a new support ticket |
| PATCH | `/api/tickets/:id/status` | Support/Admin | Resolve or reopen a ticket |
| DELETE | `/api/tickets/:id` | Support/Admin | Delete a ticket |
| POST | `/api/chat` | Public | Multilingual AI assistant (Gemini or built-in fallback) |
| GET | `/api/chat/history?sessionId=` | Public | Fetch chat history |
| GET | `/api/admin/stats` | Admin | Overview dashboard metrics |

> **Production Security Note:** Before deploying publicly, set a strong `JWT_SECRET` in `backend/.env` and restrict `/api/auth/signup` so users cannot self-assign `admin` or `customer-support` roles.

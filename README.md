# User Management System

A Spring Boot REST API for user registration and login using JWT-based authentication, with a Next.js frontend.

## Current Implementation Status

The following is already implemented in this project:

- User entity and persistence with Spring Data JPA (`users` table)
- User registration endpoint with BCrypt password hashing
- User login endpoint with password verification
- Request validation and structured error responses
- JWT token generation on successful login
- JWT request filter that reads and validates `Authorization: Bearer <token>`
- Spring Security configuration with:
  - Public access to `/api/auth/**`
  - Authentication required for all other endpoints (401 without a valid token)
  - Stateless sessions
- Current user endpoint: `/api/users/me`
- Protected test endpoint: `/api/test/hello`
- PostgreSQL datasource configuration via `application.properties`
- Integration tests for registration, login and protected routes
- Next.js frontend with register, login and account pages

## Tech Stack

Backend:

- Java 25
- Spring Boot 4.0.5
- Spring Web MVC
- Spring Data JPA
- Spring Security
- Spring Validation
- PostgreSQL
- JJWT (0.11.5)
- Lombok
- Maven Wrapper (`mvnw`, `mvnw.cmd`)

Frontend:

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4

## Project Structure

```text
src/main/java/user_management_system
|- Application.java
|- config/
|  \- SecurityConfig.java
|- controller/
|  |- AuthController.java
|  |- DemoController.java
|  \- UserController.java
|- dto/
|  |- ErrorResponse.java
|  |- LoginRequest.java
|  |- RegisterRequest.java
|  \- UserResponse.java
|- entity/
|  \- User.java
|- exception/
|  |- EmailAlreadyUsedException.java
|  |- GlobalExceptionHandler.java
|  \- InvalidCredentialsException.java
|- repository/
|  \- UserRepository.java
|- security/
|  |- JwtFilter.java
|  \- JwtUtil.java
\- service/
   \- UserService.java

frontend/src
|- app/          pages: login, register, dashboard
|- components/   form and membership pass
|- lib/          server actions, API client, session cookie
\- proxy.ts      redirects based on the session cookie
```

## API Endpoints

Base path: `/api`

### 1) Register User

- **Method:** `POST`
- **Path:** `/api/auth/register`
- **Auth required:** No
- **Request body:**

```json
{
  "userName": "john",
  "email": "john@example.com",
  "password": "plainPassword"
}
```

- **Rules:** `userName` and `email` are required, `email` must be valid and unused, `password` must be 8 to 72 characters.
- **Behavior:** Password is hashed before saving and never returned.
- **Response:**

```json
{
  "id": 1,
  "userName": "john",
  "email": "john@example.com"
}
```

### 2) Login User

- **Method:** `POST`
- **Path:** `/api/auth/login`
- **Auth required:** No
- **Request body:**

```json
{
  "email": "john@example.com",
  "password": "plainPassword"
}
```

- **Response:** JWT token (string)

### 3) Current User

- **Method:** `GET`
- **Path:** `/api/users/me`
- **Auth required:** Yes (Bearer token)
- **Response:** The logged-in user, in the same format as the register response

### 4) Protected Hello Endpoint

- **Method:** `GET`
- **Path:** `/api/test/hello`
- **Auth required:** Yes (Bearer token)
- **Response:** `hello`

### Errors

| Status | When |
| --- | --- |
| 400 | Invalid input or malformed request body |
| 401 | Wrong email or password, or a missing, invalid or expired token |
| 409 | Email is already registered |

Validation, login and duplicate email errors have this body. `fieldErrors` is empty when no single field is at fault. A missing or invalid token returns 401 with no body.

```json
{
  "message": "Validation failed",
  "fieldErrors": {
    "email": "Enter a valid email address"
  }
}
```

## Security Flow

1. User registers via `/api/auth/register`.
2. User logs in via `/api/auth/login` and receives a JWT.
3. Client sends JWT in `Authorization` header for protected routes.
4. `JwtFilter` extracts user email and sets authentication in security context.

In the frontend, Next.js is the client: it calls the API from the server and keeps the JWT in an `httpOnly` cookie, so the browser never calls the API directly and page scripts can't read the token.

## Configuration

Backend properties go in `src/main/resources/application.properties`. This file is ignored by Git, so create it after cloning:

- `spring.datasource.*` for PostgreSQL connection
- `spring.jpa.*` for Hibernate behavior
- `jwt.secret` and `jwt.expiration` for token settings

The frontend calls the API at `http://localhost:8080` by default. To change that, copy `frontend/.env.example` to `frontend/.env.local` and set `BACKEND_URL`.

For production use, move secrets and DB credentials to environment variables or a secure secret manager.

## How to Run

Start the API from the project root:

```powershell
.\mvnw.cmd spring-boot:run
```

The API will start on http://localhost:8080 with the configured datasource and properties.

Then start the frontend in a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

## Run Tests

```powershell
.\mvnw.cmd test
```

The tests need the PostgreSQL database from `application.properties` and roll back their changes.

To check the frontend, run these in `frontend/`:

```powershell
npm run lint
npm run build
```

## Current Gaps / Next Improvements

- Add role-based authorization and authorities
- Add refresh token flow
- Add user management: list, edit and delete users
- Add automated frontend tests
- Add API documentation (OpenAPI/Swagger)


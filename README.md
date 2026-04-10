# User Management System

A Spring Boot REST API for basic user registration and login using JWT-based authentication.

## Current Implementation Status

The following is already implemented in this project:

- User entity and persistence with Spring Data JPA (`users` table)
- User registration endpoint with BCrypt password hashing
- User login endpoint with password verification
- JWT token generation on successful login
- JWT request filter that reads and validates `Authorization: Bearer <token>`
- Spring Security configuration with:
  - Public access to `/api/auth/**`
  - Authentication required for all other endpoints
- Protected test endpoint: `/api/test/hello`
- PostgreSQL datasource configuration via `application.properties`
- Basic application startup test (`contextLoads`)

## Tech Stack

- Java 25
- Spring Boot 4.0.5
- Spring Web MVC
- Spring Data JPA
- Spring Security
- PostgreSQL
- JJWT (0.11.5)
- Lombok
- Maven Wrapper (`mvnw`, `mvnw.cmd`)

## Project Structure

```text
src/main/java/user_management_system
|- Application.java
|- config/
|  \- SecurityConfig.java
|- controller/
|  |- AuthController.java
|  \- DemoController.java
|- entity/
|  \- User.java
|- repository/
|  \- UserRepository.java
|- security/
|  |- JwtFilter.java
|  \- JwtUtil.java
\- service/
   \- UserService.java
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

- **Behavior:** Password is hashed before saving.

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

### 3) Protected Hello Endpoint

- **Method:** `GET`
- **Path:** `/api/test/hello`
- **Auth required:** Yes (Bearer token)
- **Response:** `hello`

## Security Flow

1. User registers via `/api/auth/register`.
2. User logs in via `/api/auth/login` and receives a JWT.
3. Client sends JWT in `Authorization` header for protected routes.
4. `JwtFilter` extracts user email and sets authentication in security context.

## Configuration

Current properties are in `src/main/resources/application.properties`:

- `spring.datasource.*` for PostgreSQL connection
- `spring.jpa.*` for Hibernate behavior
- `jwt.secret` and `jwt.expiration` for token settings

For production use, move secrets and DB credentials to environment variables or a secure secret manager.

## How to Run

From the project root:

```powershell
.\mvnw.cmd spring-boot:run
```

The API will start with the configured datasource and properties.

## Run Tests

```powershell
.\mvnw.cmd test
```

## Current Gaps / Next Improvements

- Add DTOs for request/response validation
- Add global exception handling with structured error responses
- Add role-based authorization and authorities
- Add refresh token flow
- Add integration tests for auth and protected routes
- Add API documentation (OpenAPI/Swagger)


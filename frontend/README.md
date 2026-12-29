# Frontend

Next.js app for the User Management System: register, log in, view your account, log out.

## Run

Start the Spring Boot API on port 8080 first (`.\mvnw.cmd spring-boot:run` in the repository root), then:

```powershell
npm install
npm run dev
```

Open http://localhost:3000. If the API is elsewhere, copy `.env.example` to `.env.local` and change `BACKEND_URL`.

## How sign-in works

The browser only talks to Next.js. Server actions call the API and keep the JWT in an `httpOnly` cookie, so page scripts can't read it. `src/proxy.ts` redirects signed-out visitors, and the API checks the token on every request for data.

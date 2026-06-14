**Task Manager API**

A professional, full-stack task management application with a React + Vite TypeScript frontend and a Fastify + TypeScript backend. Designed for clarity, extensibility, and production-readiness: authentication, user and task management, and a clear separation between client and server concerns.

**Highlights**
- **Clean separation:** Client (React + Vite + TypeScript + Tailwind) and Server (Fastify + TypeScript) in separate folders.
- **Auth & security:** JWT-based authentication, password hashing, and environment-configured secrets.
- **Data persistence:** Mongoose models for users and tasks, ready for MongoDB deployments.
- **Developer experience:** TypeScript across the stack, fast dev loops with `vite` and `ts-node-dev`.

**Key Features**
- **User authentication:** Sign up, login, protected routes, and role-based endpoints.
- **Task management:** Create, update, assign, and list tasks per user or team.
- **Admin capabilities:** User and task administration endpoints and utilities.

**Architecture**
- Client: Single Page Application implemented with React, Vite, and TypeScript. UI components are in `client/src/components`, pages in `client/src/pages`, and API helpers in `client/src/api`.
- Server: Fastify + TypeScript API. Routes are organized under `server/src/routes`, controllers under `server/src/controllers`, and Mongoose models under `server/src/models`.
- Database: MongoDB accessed via Mongoose. Connection logic lives in `server/src/db/connect.ts`.

**Technologies**
- Frontend: React, Vite, TypeScript, Tailwind CSS, react-hook-form, zod, axios.
- Backend: Node.js, TypeScript, Fastify, Mongoose, dotenv, bcryptjs, jsonwebtoken, pino.
- Tooling: Vite, ts-node-dev, ESLint, TypeScript.

**Project Structure (important files)**
- **Client entry:** [client/src/main.tsx](client/src/main.tsx#L1)
- **Server entry:** [server/src/server.ts](server/src/server.ts#L1)
- **DB connect:** [server/src/db/connect.ts](server/src/db/connect.ts#L1)
- **API helpers:** [client/src/api/api.ts](client/src/api/api.ts#L1)
- **Auth middleware:** [server/src/middlewares/authMiddleware.ts](server/src/middlewares/authMiddleware.ts#L1)

**Quickstart (local development)**

Prerequisites: Node.js (v18+ recommended), npm or Yarn, and a running MongoDB instance (local or cloud).

1. Install dependencies for root (if applicable) and each package.

```bash
# From project root
cd server
npm install

cd ../client
npm install
```

2. Configure environment variables for the server. Create a `.env` file in `server/` with the following minimum values:

- `MONGODB_URI` — MongoDB connection string.
- `JWT_SECRET` — Secret used to sign JWT tokens.
- `PORT` — (optional) API port, defaults typically to `3000` or as configured in code.

3. Run the server and client in development mode (two terminals):

```bash
# Terminal 1 — server
cd server
npm run dev

# Terminal 2 — client
cd client
npm run dev
```

Open the client development URL shown by Vite (usually http://localhost:5173) and ensure the server API port is reachable by the client (set `CLIENT_URL` / proxy as needed).

**Scripts**
- Client scripts: `dev` (vite), `build` (tsc + vite build), `preview`.
- Server scripts: `dev` (ts-node-dev for rapid TypeScript development).

**Environment variables (recommended)**
- `MONGODB_URI` — MongoDB connection URI.
- `JWT_SECRET` — Signing secret for JWTs.
- `PORT` — Server listen port.
- `CLIENT_URL` — Frontend origin for CORS (if required).

**API Overview**
- Authentication endpoints for register/login and token issuance.
- Protected task endpoints to create, update, list, and delete tasks.
- Admin endpoints for user/task management.

Refer to `server/src/routes` and `server/src/controllers` for endpoint definitions and payload expectations.

**Testing & Linting**
- Linting is configured for the client with ESLint. Add test harnesses or CI workflows as a next step.

**Deployment notes**
- Build the client (`npm run build`) and serve static assets behind a CDN or static host. Deploy the server to any Node-compatible host; set `MONGODB_URI` to a managed MongoDB instance and ensure `JWT_SECRET` is set to a secure value.

**Contributing**
- Follow the existing TypeScript patterns. Add tests and update documentation for new endpoints.

**Contact & Next Steps**
- If you want, I can:
- - Add a Swagger/OpenAPI spec for the backend.
- - Add a `docker-compose` file for local dev with MongoDB.
- - Scaffold CI workflows for lint, build, and test.

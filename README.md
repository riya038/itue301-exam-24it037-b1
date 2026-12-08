# MediSlot – Clinic Appointment Booking System (ITUE301 Set B)

Stack: React (Vite) + Express.js + MongoDB (Mongoose) · jsonwebtoken, bcrypt, node-cache, Node.js EventEmitter

Roll No: 24IT037  
Batch: B1  
Name: Riya Kalariya

## Folder structure
```text
/backend   Express API (server.js, models, controllers, routes, middleware, events, listeners, cache)
/frontend  React + Vite app (pages, components, context)
```

## MongoDB setup
1. Install MongoDB locally (or create a free Atlas cluster) and copy the connection string.
2. `cd backend && cp .env.example .env` and set `MONGO_URI`, `JWT_SECRET`, `PORT`.
3. Seed data: `npm run seed` (creates 4 doctors, one with `isAvailable:false`, and a doctor login `doctor@medislot.com` / `Doctor@123` with `role: 'doctor'`).

## Run – Backend
```bash
cd backend
npm install
npm run seed
npm start
```
Backend URL: `http://localhost:5000`

## Run – Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Frontend URL: `http://localhost:5173`

## API endpoints (/api/v1)

| Method | Endpoint | Access |
|---|---|---|
| POST | /auth/register | Public (role always patient) |
| POST | /auth/login | Public (JWT id+role, 1h) |
| GET | /doctors | Public (cached 60s, X-Cache header) |
| PATCH | /doctors/:id | Doctor (toggle isAvailable, clears cache) |
| POST | /appointments | Patient |
| GET | /appointments/my | Patient |
| PATCH | /appointments/:id/cancel | Owner only |
| PATCH | /appointments/:id/status | Doctor |

## Richardson Maturity Model

**Level 2.** The API uses resources (nouns like `/doctors`, `/appointments`) with the proper HTTP verbs and status codes (GET/POST/PATCH, 200/201/400/401/403/404/409). It does not provide hypermedia links (HATEOAS), so it does not reach Level 3.

## Task 2 – Bundle size (npm run build)

| Build | Main JS bundle size |
|---|---:|
| Before lazy loading (static import of DoctorPanel) | 178.76 kB |
| After lazy loading (React.lazy + Suspense) | 179.32 kB |
| Separate DoctorPanel chunk after lazy loading | 0.59 kB |

DoctorPanel is loaded as a separate JavaScript chunk when the doctor route is accessed. The main bundle is slightly larger due to code-splitting overhead, while the DoctorPanel code is separated from the main bundle.

## Task 5(b) – Cache response times (GET /api/v1/doctors)

| Request | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | 8 | 6 |
| 2 | 5 | 11 |
| 3 | 5 | 9 |
| **Average** | **6.00** | **8.67** |

**Interpretation:** In this test, the measured MISS average was 6.00 ms and the HIT average was 8.67 ms. The HIT requests were not faster in these particular measurements. Small timing differences can occur due to network, system load and measurement variation. More repeated tests may provide a more reliable comparison.

## Task 5(d) – Scaling analysis (3 instances behind a load balancer)

- **node-cache** lives in each process's memory, so each instance has its own copy: after a doctor toggles availability on instance A, instances B and C still serve stale data for up to 60 s. Replace it with a shared cache such as Redis (one key `doctors:all`, delete it centrally).
- **In-process EventEmitter** events only exist inside the instance that handled the request; if that instance crashes the reminder is lost and nothing can be shared or retried. Replace it with a message queue / broker (Redis + BullMQ, RabbitMQ, Kafka) with separate worker processes.
- **Slot-clash check** (`findOne` then `create`) is not atomic: two patients booking the same slot on different instances at the same moment can both pass the check. Add a unique (partial) index on `{doctorId, date, timeSlot}` for non-cancelled appointments, so the database rejects the second write (duplicate key -> 409), or use a transaction / distributed lock.
- All three problems come from keeping state inside a single process. Stateless services keep state in shared systems (database, Redis, queue), so any instance can serve any request and instances can be added or removed freely.

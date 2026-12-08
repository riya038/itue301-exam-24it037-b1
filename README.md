# MediSlot – Clinic Appointment Booking System (ITUE301 Set B)

Stack: React (Vite) + Express.js + MongoDB (Mongoose) · jsonwebtoken, bcrypt, node-cache, Node.js EventEmitter

Roll No: 24IT037  
Batch: B1  
Name: Riya Kalariya

## Folder structure
```
/backend   Express API (server.js, models, controllers, routes, middleware, events, listeners, cache)
/frontend  React + Vite app (pages, components, context)
```

## MongoDB setup
1. Install MongoDB locally (or create a free Atlas cluster) and copy the connection string.
2. `cd backend && cp .env.example .env` and set `MONGO_URI`, `JWT_SECRET`, `PORT`.
3. Seed data: `npm run seed` (creates 4 doctors, one with `isAvailable:false`, and a doctor login
   `doctor@medislot.com` / `Doctor@123` with `role: 'doctor'`).

## Run – Backend
```
cd backend
npm install
npm run seed      # once
npm start         # or: node server.js   -> http://localhost:5000
```

## Run – Frontend
```
cd frontend
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:5000
npm run dev               # http://localhost:5173
```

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
**Level 2.** The API uses resources (nouns like `/doctors`, `/appointments`) with the proper HTTP verbs and status codes
(GET/POST/PATCH, 200/201/400/401/403/404/409). It does not provide hypermedia links (HATEOAS), so it does not reach Level 3.

## Task 2 – Bundle size (npm run build)
| Build | Main JS bundle size |
|---|---|
| Before lazy loading (static import of DoctorPanel) | ___ kB |
| After lazy loading (React.lazy + Suspense) | ___ kB (DoctorPanel in its own chunk) |

## Task 5(b) – Cache response times (GET /api/v1/doctors, Postman)
| Request | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | ___ | ___ |
| 2 | ___ | ___ |
| 3 | ___ | ___ |
| **Average** | ___ | ___ |

Interpretation: ______ (e.g. HIT responses are much faster because the data is served from memory and MongoDB is not queried.)

## Task 5(d) – Scaling analysis (3 instances behind a load balancer)
- **node-cache** lives in each process's memory, so each instance has its own copy: after a doctor toggles availability on instance A, instances B and C still serve stale data for up to 60 s. Replace it with a shared cache such as Redis (one key `doctors:all`, delete it centrally).
- **In-process EventEmitter** events only exist inside the instance that handled the request; if that instance crashes the reminder is lost and nothing can be shared or retried. Replace it with a message queue / broker (Redis + BullMQ, RabbitMQ, Kafka) with separate worker processes.
- **Slot-clash check** (`findOne` then `create`) is not atomic: two patients booking the same slot on different instances at the same moment can both pass the check. Add a unique (partial) index on `{doctorId, date, timeSlot}` for non-cancelled appointments, so the database rejects the second write (duplicate key -> 409), or use a transaction / distributed lock.
- All three problems come from keeping state inside a single process. Stateless services keep state in shared systems (database, Redis, queue), so any instance can serve any request and instances can be added or removed freely.

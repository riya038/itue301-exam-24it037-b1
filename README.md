# MediSlot – Clinic Appointment Booking System (ITUE301 Set B)

**Technology Stack:** React (Vite), Express.js, MongoDB (Mongoose), JWT, bcrypt, node-cache, Node.js EventEmitter

| Student Details | Information |
|---|---|
| Roll Number | 24IT037 |
| Batch | B1 |
| Name | Riya Kalariya |
| Exam | ITUE301 – Advanced Web Development Frameworks |
| Project | MediSlot – Clinic Appointment Booking System |

## 1. Project Overview

MediSlot is a clinic appointment booking system that allows patients to register, log in, book appointments, view their appointments and cancel bookings. Doctors can manage their availability and update appointment statuses.

The application uses React for the frontend, Express.js for the backend and MongoDB with Mongoose for database management.

## 2. Folder Structure

```text
MediSlot/
├── backend/
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── events/
│   ├── listeners/
│   ├── cache/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── context/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## 3. MongoDB Setup

1. Install MongoDB locally and connect using MongoDB Compass, or create a MongoDB Atlas cluster.
2. Open the backend folder.
3. Copy `.env.example` to `.env`.
4. Configure the following environment variables:

```env
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_secret_key
PORT=5000
```

5. Install backend dependencies and seed the database.

The seed script creates four doctors, including one unavailable doctor, and a doctor login account.

**Doctor Login:**
- Email: `doctor@medislot.com`
- Password: `Doctor@123`

## 4. How to Run the Application

### Backend

Open a terminal in VS Code:

```powershell
cd backend
npm install
npm run seed
npm start
```

Backend runs at: `http://localhost:5000`

### Frontend

Open another terminal:

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend runs at: `http://localhost:5173`

**Note:** Configure `VITE_API_URL=http://localhost:5000` in the frontend `.env` file.

## 5. API Endpoints

Base URL: `/api/v1`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register patient |
| POST | `/auth/login` | Public | Login and generate JWT |
| GET | `/doctors` | Public | Get doctor list |
| PATCH | `/doctors/:id` | Doctor | Update doctor availability |
| POST | `/appointments` | Patient | Book appointment |
| GET | `/appointments/my` | Patient | Get patient appointments |
| PATCH | `/appointments/:id/cancel` | Owner only | Cancel appointment |
| PATCH | `/appointments/:id/status` | Doctor | Update appointment status |

## 6. Richardson Maturity Model

**Level 2 – HTTP Verbs and Resources.**

The API uses resource-based URLs such as `/doctors` and `/appointments` with appropriate HTTP methods like GET, POST and PATCH. It uses HTTP status codes for responses but does not implement HATEOAS, so it does not reach Level 3.

## 7. Task 2 – Bundle Size and Lazy Loading

The production build was tested using `npm run build` before and after implementing lazy loading for DoctorPanel.

| Build | Main JavaScript Bundle |
|---|---:|
| Before lazy loading (static import) | 178.76 kB |
| After lazy loading (React.lazy + Suspense) | 179.32 kB |
| Separate DoctorPanel chunk | 0.59 kB |

**Observation:**

React.lazy() and Suspense were used to load DoctorPanel separately. The build generated a separate JavaScript chunk for DoctorPanel. Browser DevTools Network testing under Slow 3G confirmed that the separate chunk was loaded when the `/doctor` route was opened.

## 8. Task 5(b) – Cache Response Time Measurement

Endpoint tested: `GET /api/v1/doctors`

The response times were recorded using Thunder Client.

| Request | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | 8 | 6 |
| 2 | 5 | 11 |
| 3 | 5 | 9 |
| **Average** | **6.00** | **8.67** |

**Interpretation:**

The measured average response time was 6.00 ms for MISS requests and 8.67 ms for HIT requests. In this particular test, HIT requests were not faster than MISS requests. Small differences may occur due to system load and measurement variation. Additional repeated tests can provide more reliable performance results.

## 9. Task 5(d) – Scaling Analysis

When MediSlot runs three backend instances behind a load balancer, the following issues may occur:

- **In-memory cache:** Each instance maintains its own node-cache. Updating doctor availability on one instance may leave stale data on other instances. A shared cache such as Redis can solve this issue.
- **EventEmitter:** Events are limited to the process in which they are emitted. A message broker such as RabbitMQ, Kafka or Redis with BullMQ can provide reliable background processing.
- **Slot-clash check:** A separate database check followed by insertion is not atomic. Two instances may accept the same slot simultaneously. A unique partial database index or transaction can prevent duplicate bookings.
- **Stateless design:** Shared systems such as MongoDB, Redis and message queues allow multiple instances to work consistently without depending on individual process memory.

## 10. Conclusion

MediSlot provides a clinic appointment booking platform with patient and doctor functionality. It implements REST APIs, JWT authentication, MongoDB data management, appointment validation, caching and event-driven background processing.

Lazy loading improves route-level code splitting, while caching and asynchronous reminders demonstrate scalable web application concepts.


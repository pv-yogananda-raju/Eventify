# EVENTIFY: Smart Event Management System
## 5th Semester Computer Science & Engineering — Academic Project Report

**Project Developers:** Rohit B Somaraddi, Preethem S  
**Project Chief:** P V Yogananda Raju

---

## 1. Abstract
**Eventify** is a full-stack Smart Event Management System engineered using **Angular 19**, **Node.js**, **Express.js**, **TypeScript**, and **MongoDB**. The platform streamlines the entire event lifecycle—from event creation and administrative moderation to participant discovery, atomic ticket reservation, cryptographic QR code ticketing, real-time venue check-in, and post-event feedback analytics. Designed with role-based access control (RBAC) for **Administrators**, **Event Organizers**, and **Participants**, Eventify solves common academic and community event challenges such as ticket overselling, manual attendance tracking, and fragmented reporting.

---

## 2. Introduction
Campus and community events—such as technical summits, hackathons, workshops, and cultural festivals—require seamless coordination between organizers, administrators, and attendees. Traditional approaches rely on spreadsheets, static Google Forms, and manual paper or PDF lists, leading to duplicate registrations, slow check-in queues, and lack of real-time analytics. Eventify provides a unified, modern SaaS-grade web application to manage these workflows reliably.

---

## 3. Problem Statement
1. Manual registration forms lack real-time seat inventory checks, causing **ticket overselling**.
2. Event organizers lack a centralized **approval workflow** and **attendance verification** mechanism.
3. Static QR codes without server-side cryptographic verification are vulnerable to forgery and duplicate entry.
4. Administrators lack live **database-driven analytics** across categories, users, and registrations.

---

## 4. Existing System
Existing manual or basic CRUD systems suffer from:
- Disconnected registration and ticketing tools.
- No atomic concurrency control during simultaneous bookings.
- No role-based separation between platform moderators, organizers, and participants.
- Hardcoded or manual Excel-based reporting.

---

## 5. Proposed System
Eventify introduces:
- **Role-Based Dashboards** for Admin, Organizer, and Participant.
- **Event Approval Lifecycle**: `draft -> pending_approval -> published / rejected -> completed / cancelled`.
- **Atomic Ticket Reservation**: MongoDB conditional `findOneAndUpdate` ensures zero overselling.
- **HMAC-SHA256 Signed QR Tickets**: Cryptographically signed tokens verified against MongoDB to block tampered or duplicate check-ins.
- **Live Analytics & CSV Export**: Powered by MongoDB Aggregation Pipelines and Chart.js.

---

## 6. Objectives
- Implement secure JWT authentication and bcrypt password hashing.
- Enforce strict frontend and backend RBAC.
- Build an intuitive, responsive Angular SaaS UI.
- Demonstrate normalized NoSQL database design using 10 MongoDB collections with `ObjectId` references and indexes.
- Provide verifiable automated tests covering core workflows and edge cases.

---

## 7. Scope
The system covers public event discovery, user registration/login, organizer event CRUD, admin approval/user management, participant ticket booking (with simulated payment for paid events and direct booking for free events), QR attendance check-in, wishlists, notifications, feedback, and CSV reporting.

---

## 8. Functional Requirements
- **Admin**: View analytics, manage users (activate/suspend/delete), approve/reject events with reason, manage categories, export reports.
- **Organizer**: Create/edit/delete draft events, submit for approval, manage multiple ticket categories, scan/verify QR tickets, view attendees & analytics, export participant CSV.
- **Participant**: Search/filter/sort events, book tickets, view/download QR digital tickets, cancel eligible bookings, manage wishlist, submit post-event feedback.

---

## 9. Non-Functional Requirements
- **Security**: Helmet HTTP headers, CORS, rate-limiting on auth routes, Zod input validation, bcrypt hashing, HMAC-signed QR tokens.
- **Reliability**: Atomic MongoDB updates prevent race conditions during ticket booking and check-in.
- **Usability**: Responsive Tailwind CSS + Angular Material interface with clear feedback toasts.
- **Maintainability**: Modular layered backend (`models`, `services`, `controllers`, `routes`, `validators`) and lazy-loaded Angular feature components.

---

## 10. Hardware Requirements
- **Processor**: Intel Core i3 / AMD Ryzen 3 or higher
- **RAM**: 8 GB minimum
- **Storage**: 2 GB free disk space
- **Network**: Broadband internet (for package installation & external Unsplash event images)

---

## 11. Software Requirements
- **OS**: Windows 10/11, macOS, or Linux
- **Runtime**: Node.js v20+ / v24+
- **Frontend**: Angular 19, TypeScript 5.7, Tailwind CSS 3, Angular Material 19, Chart.js 4, Lucide Icons
- **Backend**: Express.js 4, Mongoose 8, Zod 3, JSONWebToken, bcryptjs, qrcode
- **Database**: MongoDB 7.x (or `mongodb-memory-server` fallback in development)

---

## 12. System Architecture
```mermaid
flowchart LR
  Client["Angular 19 SPA (Tailwind + Chart.js)"] -->|HTTPS / REST JSON + JWT| API["Express.js REST API (Middleware + Zod)"]
  API --> Services["Business Services (Atomic Booking, QR Verify, Aggregations)"]
  Services --> DB[("MongoDB (10 Mongoose Collections)")]
```

---

## 13. Use Case Diagram
```mermaid
flowchart TD
  Admin((Administrator))
  Org((Event Organizer))
  Part((Participant))

  Admin --> UC1["Approve / Reject Events"]
  Admin --> UC2["Manage Users & Categories"]
  Admin --> UC3["View Platform Analytics"]

  Org --> UC4["Create & Submit Events"]
  Org --> UC5["QR Check-In & Attendance"]
  Org --> UC6["Export Participant CSV"]

  Part --> UC7["Discover & Filter Events"]
  Part --> UC8["Book Tickets & View QR Pass"]
  Part --> UC9["Wishlist, Cancel & Feedback"]
```

---

## 14. Data Flow Diagram (Level 1)
```mermaid
flowchart LR
  U[User] -->|Credentials| Auth[Auth & JWT Service]
  Auth -->|User Record| UsersDB[(Users)]
  Org[Organizer] -->|Event Data| EvSvc[Event Service]
  EvSvc --> EventsDB[(Events)]
  Part[Participant] -->|Booking Request| BookSvc[Booking Service]
  BookSvc -->|Atomic $inc| EventsDB
  BookSvc --> RegDB[(Registrations & Tickets)]
  Org -->|QR Scan| AttSvc[Attendance Service]
  AttSvc --> AttDB[(Attendance)]
```

---

## 15. Database Design & How MongoDB Represents Relationships
Although MongoDB is a document-oriented NoSQL database, Eventify models **1-to-Many** and **Many-to-Many** relationships using **Mongoose `ObjectId` references (`ref`)** and `populate()` / `$lookup` aggregation stages:
1. **Users (`users`)**: Unique index on `email`.
2. **Categories (`categories`)**: Unique indexes on `name` and `slug`.
3. **Events (`events`)**: References `organizer` (`User`) and `category` (`Category`); embeds `ticketTypes` subdocuments; text index on `title`, `description`, `city`, `venueName`.
4. **Registrations (`registrations`)**: References `event` and `participant`; unique index on `bookingReference`.
5. **Tickets (`tickets`)**: References `registration`, `event`, `participant`; unique indexes on `ticketCode` and `qrToken`.
6. **Payments (`payments`)**: References `registration`, `participant`, `event`; unique `transactionId`.
7. **Wishlists (`wishlists`)**: Compound unique index `(participant, event)` prevents duplicate saves.
8. **Feedback (`feedbacks`)**: Compound unique index `(event, participant)` prevents duplicate reviews.
9. **Notifications (`notifications`)**: References `user`.
10. **Attendance (`attendances`)**: Unique index on `ticket` prevents duplicate venue check-ins.

---

## 16. ER Diagram
```mermaid
erDiagram
  USERS ||--o{ EVENTS : organizes
  CATEGORIES ||--o{ EVENTS : categorizes
  USERS ||--o{ REGISTRATIONS : books
  EVENTS ||--o{ REGISTRATIONS : receives
  REGISTRATIONS ||--|{ TICKETS : generates
  REGISTRATIONS ||--|| PAYMENTS : records
  TICKETS ||--o| ATTENDANCE : verifies
  USERS ||--o{ WISHLISTS : saves
  EVENTS ||--o{ WISHLISTS : saved_in
  USERS ||--o{ FEEDBACK : submits
  EVENTS ||--o{ FEEDBACK : receives
  USERS ||--o{ NOTIFICATIONS : receives
```

---

## 17. Module Descriptions
1. **Authentication & RBAC Module**: Handles registration, login, JWT issuance, profile updates, and role guards.
2. **Event Management Module**: Multi-section event creation, validation, draft/approval/publish lifecycle.
3. **Event Discovery Module**: Text search, category/date/price filters, sorting, and pagination.
4. **Registration & Atomic Booking Module**: Prevents overselling via atomic MongoDB conditional updates and simulated payment confirmation.
5. **Digital Ticketing & QR Attendance Module**: Generates unique `TKT-` codes and HMAC-SHA256 QR tokens; verifies and marks attendance once.
6. **Analytics & Reporting Module**: MongoDB aggregation pipelines for Chart.js visualizations and RFC-4180 CSV exports.

---

## 18. API Documentation (Summary)
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/me`
- `GET /api/events`, `GET /api/events/:id`, `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`
- `POST /api/events/:id/submit`, `POST /api/events/:id/approve`, `POST /api/events/:id/reject`, `POST /api/events/:id/cancel`
- `GET /api/categories`, `POST /api/categories`, `PUT /api/categories/:id`, `DELETE /api/categories/:id`
- `POST /api/bookings`, `GET /api/bookings/my-registrations`, `GET /api/bookings/my-tickets`, `POST /api/bookings/:id/cancel`
- `POST /api/attendance/check-in`, `GET /api/attendance/event/:eventId`
- `GET /api/wishlist`, `POST /api/wishlist`, `DELETE /api/wishlist/:eventId`
- `POST /api/feedback`, `GET /api/feedback/event/:eventId`
- `GET /api/analytics/admin`, `GET /api/analytics/organizer`, `GET /api/analytics/participant`, `GET /api/analytics/export/participants`

---

## 19. Screenshots
*(Capture live screenshots of Home, Explore Events, Event Details & Booking, Digital QR Ticket, Organizer QR Check-In, and Admin Analytics Dashboard during demonstration.)*

---

## 20. Testing and Test Cases
Automated integration tests in `backend/src/tests/eventify.test.ts` verify:
- User registration, duplicate email rejection (409), valid/invalid login (200/401), and RBAC enforcement (403).
- Event creation, submission, admin rejection with reason, and admin approval.
- Search, category/price filtering, atomic overselling prevention (409), and cancelled event booking block (400).
- QR token verification, duplicate scan blocking (409), registration cancellation, post-event feedback, duplicate feedback block, CSV export, and live analytics.

---

## 21. Results
All backend TypeScript checks (`tsc --noEmit`), backend integration tests, and Angular 19 production builds are executed and verified against live MongoDB operations.

---

## 22. Limitations
- Payment processing is simulated for academic demonstration (no live Razorpay/Stripe gateway keys).
- Email/SMS notifications are stored in-app in the `notifications` collection rather than dispatched via external SMTP.

---

## 23. Future Enhancements
- Live Razorpay/Stripe webhook integration.
- WebRTC / browser camera QR scanner integration (`html5-qrcode`) alongside manual/scanner-gun input.
- Automated PDF ticket attachments via SMTP.

---

## 24. Conclusion
Eventify successfully demonstrates full-stack engineering principles using Angular, Node.js, Express, and MongoDB—combining clean SaaS UI/UX, strict security, atomic concurrency control, and real-time analytics in an evaluation-ready academic project.

# Eventify — Smart Event Management System

A full-stack **Event Management System** built with **Angular 19**, **Node.js**, **Express.js**, **TypeScript**, and **MongoDB (Mongoose)** for 5th-semester Computer Science & Engineering academic evaluation.

### Project Team
- **Project Developers**: Rohit B Somaraddi, Preethem S
- **Project Chief**: P V Yogananda Raju

## Tech Stack
- **Frontend**: Angular 19, TypeScript, Tailwind CSS, Angular Material, Chart.js, Lucide Icons
- **Backend**: Node.js, Express.js, TypeScript, JWT, bcryptjs, Zod, Helmet, CORS, Rate Limiting, QRCode
- **Database**: MongoDB with Mongoose ODM (10 normalized collections + aggregation pipelines + atomic operations)

## Demo Login Credentials (Development)
| Role | Email | Password |
|---|---|---|
| **Administrator** | `admin@eventify.in` | `Admin@123` |
| **Organizer (TechPulse)** | `aarav@techsummit.in` | `Organizer@123` |
| **Organizer (CultureHub)** | `priya@culturehub.in` | `Organizer@123` |
| **Participant** | `rohit@student.in` | `Participant@123` |

> **Tip**: On the `/login` page, use the **1-Click Fill** buttons for Admin, Organizer, or Participant.

## Running Locally

### 1. Backend
```bash
cd backend
npm install
npm run seed      # Seeds 1 admin, 2 organizers, 5 participants, 8 categories, 13 Indian events
npm run dev       # Starts Express API at http://localhost:5000
```
> If local `mongod` is not running on port 27017, the backend automatically starts `mongodb-memory-server` in development mode.

### 2. Frontend
```bash
cd frontend
npm install
npm start         # Starts Angular dev server at http://localhost:4200
```

### 3. Running Tests & Builds
```bash
# Backend integration tests (19 scenarios)
cd backend && npm test && npm run typecheck && npm run build

# Frontend production build
cd frontend && npm run build
```

## Documentation
See [docs/ACADEMIC_PROJECT_REPORT.md](docs/ACADEMIC_PROJECT_REPORT.md) for the complete 24-section CSE project report including Architecture, ER Diagram, DFD, Use Case Diagram, API Reference, and Test Cases.

# ResourceHub — Smart Multi-Campus Equipment & Lab Management Platform

A modern, full-stack enterprise resource booking and laboratory equipment management platform built with **Next.js 16 (App Router)**, **React 19**, **Node.js/Express**, **TypeScript**, and **MongoDB**.

ResourceHub provides multi-campus institutional tenancy, real-time slot availability checking, automated issue/return tracking, and comprehensive analytical reporting for university laboratories, research centers, and academic institutions.

---

## Live Deployments

- **Web Application (Frontend):** [https://nextjs-project-beryl-mu.vercel.app/](https://nextjs-project-beryl-mu.vercel.app/) *(Hosted on Vercel)*
- **REST API (Backend):** [https://booking-system-y2nh.onrender.com](https://booking-system-y2nh.onrender.com) *(Hosted on Render)*
- **API Health Status:** [https://booking-system-y2nh.onrender.com/api/health](https://booking-system-y2nh.onrender.com/api/health)

---

## Architecture Overview

```
nextjs_project/
├── frontend/                     # Next.js App Router Client (Port 3000 / 3001)
│   ├── public/                   # Static assets & public vectors
│   ├── src/
│   │   ├── app/                  # File-system routing (App Router)
│   │   │   ├── (admin)/admin/    # Admin portal (Analytics, Bookings, Calendar, Inventory, Users)
│   │   │   ├── (auth)/           # Authentication flows (Login, Register with Zod validation)
│   │   │   ├── (user)/           # Student portal (Catalog, Bookings, Availability, Profile)
│   │   │   ├── layout.tsx        # Root layout with theme & notifications
│   │   │   └── page.tsx          # Institutional landing page
│   │   ├── components/           # Reusable UI widgets & vector icon components
│   │   │   ├── bookings/         # Booking cards, date pickers, timelines & status dialogs
│   │   │   ├── dashboard/        # Analytics charts & usage statistics
│   │   │   ├── inventory/        # Equipment tables, filters & inventory modals
│   │   │   ├── issue-return/     # Issue/return workflows, condition logs & return modals
│   │   │   ├── layout/           # Sidebars, navigation headers & user dropdowns
│   │   │   ├── resources/        # Resource cards, search grids & creation forms
│   │   │   └── ui/               # Pure SVG icons, badges & modal primitives
│   │   ├── lib/                  # API client, constants & Zod validation schemas
│   │   ├── services/             # Client-side API service connectors
│   │   ├── store/                # Reactive state management stores
│   │   └── types/                # Strict TypeScript domain interfaces
│   ├── package.json
│   └── tsconfig.json
│
├── backend/                      # Express.js REST API (Port 5000)
│   ├── src/
│   │   ├── config/               # Database connection & MongoDB setup
│   │   ├── controllers/          # Business logic handlers (Auth, Bookings, Resources, etc.)
│   │   ├── middleware/           # JWT auth guard, RBAC middleware & global error handler
│   │   ├── models/               # Mongoose data schemas (User, University, Resource, Booking, Issue, Return)
│   │   ├── routes/               # Modular Express API endpoints
│   │   ├── services/             # Real-time slot availability & inventory calculation
│   │   ├── utils/                # API response wrappers, reference generators & seed scripts
│   │   ├── validators/           # Zod server-side request body validators
│   │   ├── app.ts                # Express application middleware configuration
│   │   └── server.ts             # Server entry point & database connection bootstrap
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

---

## Key Features

### 1. Multi-Campus Institutional Tenancy
- **Unique Campus Codes:** Each institution generates an isolated university code (e.g., `UNI-SWARNIM-2026`).
- **Data Isolation:** Students and faculty view and reserve equipment strictly belonging to their registered campus.

### 2. Role-Based Access Control (RBAC)
- **Administrator / Lab In-Charge:**
  - Full catalog and equipment inventory control.
  - Approve, reject, or mark equipment check-outs and returns.
  - Inspect item condition (Good, Fair, Needs Maintenance, Damaged).
  - Manage user permissions and review system audit activity logs.
- **Student / Researcher / User:**
  - Browse departmental resources with category, search, and availability filters.
  - Real-time time-slot collision detection before reserving.
  - Active booking dashboard with cancellation and extension controls.

### 3. Equipment & Inventory Management
- Real-time availability computation based on overlapping reservation intervals.
- Track total units, currently available units, and maintenance status.
- Support for diverse lab domains: Electronics, Robotics, Computing, Media Equipment, Mechanical Tools, and 3D Printers.

### 4. Issue & Return Workflow
- Streamlined digital handover from booking request to physical checkout.
- Automated reference generation for audit trails.
- Return condition logging with overdue tracking and return confirmation dialogs.

### 5. Robust Zod Validation
- **End-to-End Type Safety:** Runtime validation on registration, login, resource creation, and booking requests.
- **Client Feedback:** Immediate inline validation errors and clear input status indicators without page reloads.

### 6. Design & User Experience
- 100% pure SVG line vectors with zero emoji dependencies for a clean enterprise interface.
- Glassmorphic UI elements and responsive layouts styled with Tailwind CSS.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS v4, Zod |
| **Backend** | Node.js, Express.js 4, TypeScript 5, tsx runtime |
| **Database** | MongoDB, Mongoose 8 |
| **Auth & Security** | JWT (JSON Web Tokens), bcryptjs password hashing, CORS |
| **Validation** | Zod (v3 & v4) across client forms and server routes |

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0.0 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas URI)
- [Git](https://git-scm.com/)

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/priyabratasahoo780/nextjs_project.git
cd nextjs_project
```

---

### Step 2: Backend Setup
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create and configure environment variables in `.env`:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/resourcehub
   JWT_SECRET=resourcehub_dev_secret_key_change_in_production_2026
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:3000
   ADMIN_REGISTRATION_KEY=RHB_ADMIN_2026
   ```
5. *(Optional)* Seed initial demo data:
   ```bash
   npm run seed
   ```
6. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The API will start at `http://localhost:5000`.*

---

### Step 3: Frontend Setup
1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure `frontend/.env.local` for local development (production builds default to `https://booking-system-y2nh.onrender.com/api`):
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```
4. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   *The web portal will open at `http://localhost:3000` (or `http://localhost:3001`).*

---

## Demo Credentials

You can use the built-in **"Fill Demo"** buttons on the Login page or log in with these credentials:

| Portal | Email | Password | Access Role | University Code |
| :--- | :--- | :--- | :--- | :--- |
| **Administrator** | `admin@resourcehub.edu` | `Admin@1234` | `ADMIN` | `UNI-SWARNIM-2026` |
| **Student / User** | `alex.morgan@campus.edu` | `User@1234` | `USER` | `UNI-SWARNIM-2026` |

> **Admin Registration Key:** When registering a new administrator account, use security key `RHB_ADMIN_2026`.

---

## API Endpoints Reference

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new student or university administrator
- `POST /api/auth/login` — Sign in and receive JWT token
- `GET /api/auth/me` — Retrieve active authenticated user session

### Resources (`/api/resources`)
- `GET /api/resources` — List campus resources with search and filters
- `GET /api/resources/:id` — Get detailed resource metadata and specifications
- `POST /api/resources` — Create a new resource *(Admin only)*
- `PUT /api/resources/:id` — Update resource details *(Admin only)*
- `DELETE /api/resources/:id` — Remove resource from inventory *(Admin only)*

### Bookings (`/api/bookings`)
- `GET /api/bookings` — Fetch bookings (filtered by user or campus)
- `POST /api/bookings` — Create a new equipment reservation
- `GET /api/bookings/availability` — Check slot availability for specific date & time
- `PATCH /api/bookings/:id/status` — Approve, reject, or cancel a booking

### Issues & Returns (`/api/issues`, `/api/returns`)
- `GET /api/issues` — View all active equipment check-outs
- `POST /api/issues` — Issue equipment against approved booking
- `POST /api/returns` — Process return, log condition, and close transaction

### Analytics (`/api/analytics`)
- `GET /api/analytics/dashboard` — High-level statistics, booking trends, and inventory utilization

---

## Scripts Reference

### Frontend
- `npm run dev` — Run development server with Hot Module Replacement
- `npm run build` — Compile production-ready Next.js bundle
- `npm run start` — Start production server
- `npm run lint` — Execute ESLint static analysis

### Backend
- `npm run dev` — Start backend server with `tsx` live-reload watcher
- `npm run build` — Compile TypeScript to `dist/`
- `npm run start` — Run compiled production build from `dist/server.js`
- `npm run seed` — Seed initial campus, equipment, and user data

---

## License

Distributed under the [MIT License](LICENSE).

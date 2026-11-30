# RentFlow

**RentFlow** is a rental property management application built with **React**, **TypeScript**, **Tailwind CSS**, **Electron**, and a **NestJS + Prisma** backend. It provides an end-to-end workspace for managing property owners, buildings, rooms, tenants, rent & utility billing, pending dues, payments, and financial reporting—both as a web app and as a desktop application.

---

## Key Features

- **Dashboard & Analytics**: Overview of occupancy, collections, and revenue trends powered by `recharts`.
- **Property Owners & Buildings**: Manage multiple property owners and multi-building portfolios.
- **Room & Tenant Management**: Track room availability, tenant assignments, lease details, and occupancy status.
- **Rent & Fixed Electricity Charges**: Configure monthly rent schedules and fixed utility/electricity charges.
- **Payments & Pending Dues**: Record rent/utility payments, monitor overdue balances, and generate receipts.
- **Reports & Excel Ledger Export**: Export structured financial ledgers to `.xlsx` via `xlsx` and generate printable receipts.
- **Desktop & Web Support**: Run in the browser with Vite or as a native Windows desktop app via Electron.
- **Local & Enterprise Persistence**: Supports client-side SQLite (`sql.js`) as well as a full NestJS + Prisma REST API with JWT authentication and Swagger documentation.

---

## Tech Stack

### Frontend & Desktop
- **Framework**: React 18, TypeScript, Vite
- **Styling & UI**: Tailwind CSS, Framer Motion, Lucide Icons
- **Charts & Exports**: Recharts, SheetJS (`xlsx`)
- **Local Database**: `sql.js` (SQLite in WebAssembly)
- **Desktop**: Electron, `electron-builder`

### Backend (`backend/`)
- **Framework**: NestJS 10, TypeScript
- **ORM & Database**: Prisma 5
- **Authentication**: Passport, JWT (`@nestjs/jwt`, `@nestjs/passport`), `bcrypt`
- **Validation & Docs**: `class-validator`, `class-transformer`, `@nestjs/swagger`

---

## Project Structure

```text
RentFlow_v1/
├── backend/                 # NestJS + Prisma API server
│   ├── prisma/              # Prisma schema & seed scripts
│   └── src/                 # Modules: auth, buildings, rooms, tenants,
│                            #          owners, invoices, payments, reports
├── electron/                # Electron main & preload scripts
│   ├── main.cjs
│   └── preload.cjs
├── public/                  # Static assets & app icons
├── scripts/                 # Utility scripts
├── src/                     # React frontend source
│   ├── components/          # Reusable UI, layout, and modal components
│   ├── context/             # RentFlowContext state management
│   ├── data/                # Seed / mock data
│   ├── screens/             # Application screens (Dashboard, Buildings, Rooms,
│   │                        #   Tenants, Rent, Electricity, Payments, Dues,
│   │                        #   Owners, Reports, Settings)
│   ├── types/               # TypeScript definitions
│   └── utils/               # Excel ledger export & receipt generator
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18+ recommended)
- **npm**

### 1. Frontend / Desktop Setup

Install root dependencies:

```bash
npm install
```

Run the web development server:

```bash
npm run dev
```

Run the Electron desktop app in development mode:

```bash
npm run electron:dev
```

Build for production:

```bash
# Web build
npm run build

# Windows Electron build (outputs to release/)
npm run electron:build
```

### 2. Backend Setup (Optional)

If you are running the NestJS backend:

```bash
cd backend
npm install
```

Configure your environment variables in `backend/.env` (database connection, JWT secret, etc.), then initialize Prisma and start the server:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run start:dev
```

---

## Available Scripts

### Root (`package.json`)
| Script | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Type-check with `tsc` and build production bundle |
| `npm run preview` | Preview the production Vite build |
| `npm run electron:dev` | Run Vite + Electron concurrently in development |
| `npm run electron:build` | Build frontend and package Windows Electron app |

### Backend (`backend/package.json`)
| Script | Description |
| :--- | :--- |
| `npm run start:dev` | Start NestJS server in watch mode |
| `npm run build` | Compile NestJS TypeScript build |
| `npm run start:prod` | Run compiled production server (`node dist/main`) |
| `npm run prisma:generate` | Generate Prisma Client |
| `npm run prisma:migrate` | Run Prisma database migrations |
| `npm run prisma:push` | Push Prisma schema to database |
| `npm run prisma:seed` | Seed database with initial data |
| `npm run format` | Format backend source files with Prettier |

# ROOBOOK — FCSIT Room Booking System

ROOBOOK is a room booking web application for the Faculty of Computer Science & Information Technology (FCSIT), Universiti Malaya. Students and staff can browse computer labs, seminar rooms and discussion rooms, check availability, submit booking requests, join waiting lists and report room issues. Administrators can review booking requests, manage the room directory and track issue reports.

> **Note:** This is currently a front-end prototype. All data (rooms, bookings, notifications, issues) is held in in-memory sample data and resets on page refresh. Authentication is simulated — there is no real account system or database yet.

## Features

**Student / Staff**
- Homepage with room search (type, date, time, group size)
- Browse rooms with filters
- Room details with availability timetable
- Booking requests with optional equipment reservation
- My Bookings with status tracking (Pending / Approved / Rejected)
- Waiting list for fully booked rooms
- Notifications
- Room issue reporting

**Administrator**
- Dashboard with live statistics
- Manage booking requests (approve / reject with conflict checking)
- Manage rooms (add / edit)
- Manage room issues (status updates)

## Tech Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS 4
- pnpm

## Getting Started

### Prerequisites

- Node.js 20 or later
- pnpm (`npm install -g pnpm`)

### Install and run

```bash
pnpm install
pnpm dev
```

Open http://localhost:8443 in your browser.

### Production build

```bash
pnpm build
pnpm preview
```

## Project Structure

```
├── index.html          # SPA entry shell
├── src/
│   ├── App.tsx         # Application UI and state (all pages)
│   ├── index.css       # Tailwind theme (colors, fonts)
│   └── main.tsx        # React entry point
├── public/
│   └── rooms/          # Room and hero photos
└── .figma/make/        # Figma Make tooling configuration
```

## Demo Accounts

Sign-in is a demo view switcher, not real authentication:
- **Student / Staff** — explore the booking experience as a sample student
- **Administrator** — open the admin dashboard (no password required in this prototype)

## Roadmap

- Persistent storage (localStorage or backend database)
- Real authentication and user accounts
- Backend API for bookings, rooms and notifications

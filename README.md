# Prewise Request Manager

A full-stack request-management application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Zod**.

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features & Backend Validation

- **Roles (`USER`, `MANAGER`, `ADMIN`)**: Passed via the `x-user-role` request header and enforced strictly on API routes (`DELETE` is restricted to `ADMIN`).
- **Fixed Status Workflow**:
  - `OPEN` -> `IN_REVIEW` | `REJECTED`
  - `IN_REVIEW` -> `APPROVED` | `REJECTED`
  - `APPROVED` -> `COMPLETED`
  - `REJECTED` -> `OPEN`
  - `COMPLETED` -> (terminal)
- **Schema Validation**: Zod validates all `POST` and `PATCH` payloads server-side, returning structured `400`, `403`, and `422` errors.

## Assumptions & Design Decisions

- Uses an in-memory store attached to `globalThis` so the app runs zero-config locally and deploys cleanly without external database credentials.
- Includes a role switcher in the UI header solely for easy testing and walkthrough demonstration.

## Demo Video

- Add your Loom / YouTube demo video link here.
- https://drive.google.com/file/d/1nJg7PoMHPEzalcHxrWsXYJyicTKJdFvG/view?usp=sharing

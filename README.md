# Habit Tracker

[🇧🇷 Leia em Português](README.pt-BR.md)

A scalable habit and routine management platform built with Go and a microservices architecture.

The project starts as a personal habit tracker and is designed to evolve into a social and enterprise productivity platform, where users can manage habits and routines individually or within groups.


<p align="center">
  <img src="docs/demo.gif" alt="Habitflow demo: sign in, daily check-in, routines, new habit, history, community and dark mode" width="860">
</p>

<table>
  <tr>
    <td><img src="docs/screenshots/dashboard-light.png" alt="Dashboard, light theme"></td>
    <td><img src="docs/screenshots/dashboard-dark.png" alt="Dashboard, dark theme"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/habits.png" alt="Habits and routines"></td>
    <td><img src="docs/screenshots/history-dark.png" alt="History, dark theme"></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/login.png" alt="Sign in" width="560">
  <img src="docs/screenshots/mobile-dashboard.png" alt="Mobile dashboard" width="180">
  <img src="docs/screenshots/mobile-habits-dark.png" alt="Mobile habits, dark theme" width="180">
</p>

## Overview

Habit Tracker allows users to:

* Create and manage habits
* Create and manage routines
* Add habits to routines
* Mark habits and routines as completed
* Track completion history
* Track statistics and streaks
* Manage user profiles
* Communicate through real-time chat

The main differentiator of the project is the **Group system**, which allows the platform to support both social and enterprise use cases.

## Groups

Users can create or join **public or private groups**.

The group's type determines how it operates.

### Social Groups

Designed for friends, communities, and collaborative activities.

Members can:

* Share habits and routines
* Participate in challenges
* Compete through leaderboards
* Unlock achievements
* Interact through group chat

### Enterprise Groups

Designed for teams and organizations.

Administrators can:

* Manage members
* Define mandatory habits
* Define optional habits
* Create shared routines
* Create challenges
* Create custom achievements
* Monitor team activity through dashboards
* Manage roles and permissions

This allows the same platform to support use cases ranging from:

> "My friends and I want to create a challenge."

to:

> "Our company wants to manage routines and goals for a team."

---

# Architecture

The project follows a **microservices architecture**, with each service responsible for a specific domain.

## Current Services

* API Gateway
* Auth Service
* User Service
* Habit Service
* Stats Service
* Social Service

The Routine Service may eventually be separated from the Habit Service as the project grows.

## Planned Services

* Group Service (with subgroups)
* Challenge Service
* Achievement Service
* Notification Service
* Dashboard Service
* Workspace Service
* Feed Service
* File Service
* Routine Service

---

# Technologies

## Frontend

* Angular 21 (standalone components, signals, new control flow)
* RxJS
* Vitest
* Prettier

## Backend

* Go
* Node.js
* gRPC
* Protocol Buffers
* PostgreSQL
* Redis

## Infrastructure

* Docker
* Docker Compose
* Nginx

## Development Tools

* sqlc
* Goose
* protoc

---

# Service Responsibilities

### Auth Service

Responsible for authentication and authorization.

### User Service

Responsible for user data and profiles.

### Habit Service

Responsible for:

* Habits
* Routines
* Habit logs
* Routine logs
* Relationships between habits and routines

### Stats Service

Responsible for aggregated user statistics:

* Completed habits
* Completed routines
* Current habit streak
* Longest habit streak
* Current routine streak
* Longest routine streak

The Stats Service does not own habit or routine data. That data belongs to the Habit Service.

### Social Service

Responsible for social functionality and interactions between users.

### API Gateway

Acts as the unified entry point for the platform.

The Gateway is responsible for:

* Exposing HTTP/REST endpoints
* Routing requests to internal services
* Communicating with backend services through gRPC
* Handling authentication at the API entry point
* Standardizing API responses
* Providing request metadata and response timing information

---

# Communication

Services currently communicate primarily through **gRPC**.

The architecture is also designed to support asynchronous communication through **RabbitMQ**.

For example:

```text
Habit Service
      |
      | HabitCompleted
      v
   RabbitMQ
      |
      v
Stats Service
```

This allows services such as the Stats Service to process events without requiring synchronous communication with the Habit Service.

---

# API Responses

The API Gateway uses a standardized response structure.

Example:

```json
{
  "timestamp": "2026-09-23T02:55:07Z",
  "api_version": "v1",
  "duration_ms": 35,
  "message": "user found",
  "data": {
    "id": "9979b255-9042-45ad-b321-8f1875d8d562",
    "name": "Matheus",
    "email": "matheusteste4@gmail.com"
  },
  "status": "success",
  "http": {
    "method": "GET",
    "url": "/api/v1/user/GetUserByID/9979b255-9042-45ad-b321-8f1875d8d562"
  }
}
```

The response format provides consistent metadata across API endpoints, including API versioning, execution time, HTTP information, operation status, and response data.

---

# Authentication

Protected API endpoints use **JWT-based authentication**.

Clients must provide a valid JWT through the `Authorization` header:

```http
Authorization: Bearer <token>
```

The API Gateway validates authenticated requests before forwarding them to the appropriate internal service.

---

# Frontend

The web app (**Habitflow**) is an Angular 21 single-page app that talks only to the API Gateway through `/api/v1`. No mocks: every screen uses real endpoints.

## Features

* **Today**: one-tap habit check-in, progress ring, 7-day bars, streak card, key metrics, a 26-week activity heatmap with 30-day insights, and routines you can complete in one go
* **Habits & routines**: create and edit habits in a dialog, a 14-day strip and streak per habit, routines with removable habit chips, rename, complete and delete with confirmation
* **History**: totals, active days, best run, a heatmap, and a day-by-day timeline filtered by habits or routines
* **Community**: search as you type, follow and unfollow, following/followers tabs, and public profiles with shared habits and routines
* **Profile**: edit name and e-mail, achievements from the Stats Service, light/dark theme picker, and sign out
* **Installable PWA**: install prompt on desktop and Android (Add to Home Screen steps on iOS), opens offline from the service worker cache, and offers new versions with an in-app *Update* button. API responses are never cached, so check-ins always hit the server. The service worker ships only in production builds (`npm run build`, Docker `prod`).
* Light and dark themes (follows the system on first visit), responsive layout with a bottom tab bar on mobile, toasts, skeleton loading, and accessible labels and focus states

## Design system

Global styles live in `frontend/src/styles/`: `tokens.css` (colors, type, spacing, radius, shadows for both themes), `base.css` (reset), and `components.css` (buttons, cards, inputs, tabs, chips, badges, empty and loading states). Headings use *Fraunces*, UI text uses *Plus Jakarta Sans*, and icons are inline SVG.

## Structure

```text
frontend/src/
├── styles/                  # design tokens, base and component styles
└── app/
    ├── core/
    │   ├── guards/          # route protection
    │   ├── interceptors/    # JWT and refresh
    │   ├── models/          # TypeScript contracts
    │   └── services/        # API clients, activity aggregation, theme
    ├── layout/shell/        # sidebar, mobile top bar and tab bar
    ├── shared/
    │   ├── ui/              # icon, dialog, toast, avatar, heatmap, progress ring, logo
    │   └── utils/           # date and streak helpers
    └── features/            # lazy-loaded pages
        ├── auth/
        ├── dashboard/
        ├── habits/
        ├── history/
        ├── profile/
        └── social/
```

## Commands

```bash
cd frontend
npm ci
npm start                     # dev server with API proxy
npm test -- --watch=false     # unit tests (Vitest)
npx prettier --check .        # formatting, also checked in CI
npm run build                 # production build
```

---

# How to Run

## With Docker Compose

Compose starts the frontend, API Gateway, Auth, Go services, PostgreSQL, and Redis, and generates local gRPC certificates automatically. Go and Node.js do not need to be installed on the host.

Production (frontend at [http://localhost:18080](http://localhost:18080); use `http://localhost:8080` if that port is free):

```bash
FRONTEND_PORT=18080 docker compose -f infra/compose/prod/docker-compose.yaml up --build
```

Development with hot reload (frontend at [http://localhost:14200](http://localhost:14200); use `http://localhost:4200` if that port is free):

```bash
FRONTEND_DEV_PORT=14200 docker compose -f infra/compose/dev/docker-compose.yaml up --build
```

The gateway is also available at `http://localhost:8084` and Auth at `http://localhost:3000`. To open a shell inside the development frontend container, run `docker compose -f infra/compose/dev/docker-compose.yaml exec frontend sh`. PostgreSQL data persists in the `postgres_data` volume. Stop the stack with `Ctrl+C` or `docker compose -f infra/compose/dev/docker-compose.yaml down` (or use the `prod` path).

Default password/JWT values are for local testing only. Before exposing the stack, set `POSTGRES_PASSWORD`, `JWT_SECRET`, and `JWT_REFRESH_SECRET` in the environment or the root `.env` file.

## Running from Source

Clone the repository:

```bash
git clone https://github.com/MatheusMendesL/Habit-tracker.git
cd Habit-tracker
```

Run a Go service locally:

```bash
cd services/habit-service
go run cmd/main.go
```

Repeat the process for `user-service`, `stats-service`, and `social-service`.

Run the Auth Service:

```bash
cd backend/auth-service-node
npm install
npm start
```

The API Gateway can be run locally from its respective service directory.

### Environment Variables

Each service expects its own `.env` file.

See the `.env.example` file inside each service directory for the required environment variables, including database connections, gRPC ports, and other service-specific configuration.

---

# Infrastructure

The project is designed to run using containerized services through Docker and Docker Compose.

The infrastructure also includes:

* PostgreSQL
* Redis
* Nginx
* OCI infrastructure

The Auth Service is currently deployed to Oracle Cloud Infrastructure (OCI). Local Compose runs each service in its own container.

---

# Roadmap

Planned improvements include:

* Deploy all services to OCI
* Complete the API Gateway
* Introduce asynchronous event-driven communication through RabbitMQ
* Implement Group Service
* Implement Challenge Service
* Implement Achievement Service
* Implement Notification Service
* Implement Dashboard Service
* Implement Workspace Service
* Implement Feed Service
* Implement File Service
* Separate the Routine Service from the Habit Service as the domain grows

---

# Project Status

The project is actively under development.

The core microservices are being developed independently, while the API Gateway, authentication flow, inter-service communication, infrastructure, and future domain services are being progressively integrated into the platform.

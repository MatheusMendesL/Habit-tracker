# Habitflow — frontend

Angular 21 app for the Habit Tracker platform. It talks only to the API Gateway through `/api/v1`.

![Habitflow demo](../docs/demo.gif)

## Run

```bash
npm ci
npm start                     # http://localhost:4200, proxies /api to the backend
```

To run the whole stack (frontend, gateway and services) with Docker, see the [root README](../README.md#how-to-run).

## Test and build

```bash
npm test -- --watch=false     # unit tests (Vitest)
npx prettier --check .        # formatting, checked in CI
npm run build                 # production build in dist/
```

## Structure

```text
src/
├── styles/            # design tokens (light/dark), base and component styles
└── app/
    ├── core/          # guards, interceptors, models, API services, theme
    ├── layout/shell/  # sidebar, mobile top bar and tab bar
    ├── shared/ui/     # icon, dialog, toast, avatar, heatmap, progress ring, logo
    ├── shared/utils/  # date and streak helpers
    └── features/      # lazy-loaded pages: auth, dashboard, habits, history, profile, social
```

Conventions:

- Standalone components with signals, `OnPush` and the built-in control flow (`@if`, `@for`).
- Each page keeps its own `.ts`, `.html` and `.css`; shared look and feel comes from the global styles and `shared/ui`.
- Colors, spacing and radius come from CSS variables in `src/styles/tokens.css`, so both themes stay in sync.
- User-facing text is in Brazilian Portuguese.

# Jornify App

Personal time tracker: clock in, lunch, temporary exits and clock out, fix punches, log remote days, holidays or
medical appointments, and see weekly and monthly totals. One React Native codebase for Android, iOS and the mobile web.

**Stack:** Expo SDK 58 · React 19 · Expo Router · TypeScript 7 · TanStack Query · Zod · Firebase Auth (Google) · Biome · Jest

## Getting started

1. In Firebase, enable **Authentication → Google** and register a web app.
2. Copy `.env.example` to `.env` and fill in the values. The backend must use the same `FIREBASE_PROJECT_ID`.
3. Run:

```bash
npm install
npm run web       # browser
npm run android   # native dev build (Google Sign-In does not work in Expo Go)
```

Native Google Sign-In also needs the Android app (`com.jornify.app`) registered in Firebase with its SHA-1.

## Structure (vertical slices)

```
src/
├── app/        # Expo Router routes only: each file re-exports a feature screen
├── features/   # one folder per feature, one subfolder per slice (today, history, editPunch…)
└── shared/     # api client, config, firebase, session, theme, ui primitives, date/duration helpers
```

- Features never import each other; shared code lives in `shared/`.
- Slices only share their feature's root files (`*.schema.ts`, `services/`, `components/`).
- Platform-specific code uses suffixes: `file.ts` (native) and `file.web.ts` (web).

## Scripts

| Command | Description |
|---|---|
| `npm run typecheck` | TypeScript 7 (`tsc --noEmit`) |
| `npm run lint` | Biome (typescript-eslint does not support TS 7) |
| `npm test` | Jest |
| `npm run build:web` | Static web build in `dist/` |

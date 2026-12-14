# Ravand frontend architecture

This project uses a small feature-oriented React + Vite structure. It intentionally avoids Next.js conventions, duplicate page wrappers, barrel `index` files, and unnecessary abstraction layers.

```text
src/
├── app/                 # App providers, router, error boundary
├── components/          # Shared UI and application layout
│   ├── layout/
│   └── ui/
├── features/            # One folder per product capability
│   ├── assistant/
│   ├── customers/       # Page + data hooks
│   ├── dashboard/
│   ├── data-backup/
│   ├── inventory/
│   ├── invoices/        # Page + data hooks + schema
│   ├── products/        # Page + data hooks + schema
│   ├── reports/
│   └── service-announcements/
├── lib/                 # IndexedDB, AI adapter, formatting and utilities
├── stores/              # Zustand stores
├── styles/              # Global CSS
└── main.tsx              # Vite entry point
```

## Rules
- Every route imports its page component directly from its feature folder. There is no second `pages` copy.
- Feature-specific UI, schemas, and data hooks stay inside that feature.
- Truly reusable UI lives in `components/ui`.
- App-wide infrastructure lives in `app`; generic utilities and persistence live in `lib`.
- No `index.ts`/`index.tsx` barrel files are used. Imports point to concrete files.
- `use client` is not used: it is a Next.js directive and has no role in this Vite SPA.

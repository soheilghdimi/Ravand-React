# Ravand | روند

**A lightweight, offline-first business management application built with React.**

Ravand is a business management application designed to help small businesses manage their daily operations, including products, invoices, customers, inventory, and service announcements — through a clean, responsive, and Persian-first interface.

The project is built with React and TypeScript, with a focus on maintainable architecture, reusable components, and a smooth user experience across desktop and mobile devices.

---

## Features

- **Dashboard:** An overview of business activities and key information.
- **Product Management:** Create, edit, and manage products.
- **Invoice Management:** Manage invoices and their details.
- **Customer Management:** Keep customer information organized.
- **Inventory Management:** Track product inventory.
- **Service Announcements:** Create and manage service announcements with voice input support.
- **Reports:** View business-related reports.
- **AI Assistant:** An interface for AI-powered business assistance.
- **Data Backup:** Support for backing up and restoring local data.
- **Responsive UI:** Optimized for desktop and mobile screens.
- **Offline-first:** Local data storage using IndexedDB.

## Tech Stack

| Technology | Purpose |
|---|---|
| React | UI development |
| TypeScript | Type safety |
| Vite | Development server and build tool |
| Tailwind CSS v4 | Styling |
| React Router | Client-side routing |
| Zustand | State management |
| Dexie.js | IndexedDB management |
| TanStack Query | Server-state management |
| React Hook Form | Form management |
| Zod | Schema validation |
| vite-plugin-pwa | Progressive Web App support |

## Project Structure

The project follows a feature-oriented structure to keep related code together and make the application easier to maintain and extend.

```text
src/
├── app/
│   ├── providers/
│   └── router.tsx
│
├── assets/
├── components/
│   ├── layout/
│   └── ui/
│
├── features/
│   ├── assistant/
│   ├── customers/
│   ├── dashboard/
│   ├── data-backup/
│   ├── inventory/
│   ├── invoices/
│   ├── products/
│   ├── reports/
│   └── service-announcements/
│
├── lib/
│   ├── ai/
│   └── db/
│
├── stores/
├── styles/
└── main.tsx
```

### Architecture Guidelines

- Each feature owns its page, components, hooks, schemas, and related logic.
- Shared UI components are placed in `components/ui`.
- Application-wide layout components live in `components/layout`.
- Shared utilities and infrastructure are maintained in `lib`.
- Global state is managed through `stores`.
- Routing and application providers are configured in `app`.
- Avoid unnecessary barrel files (`index.ts` / `index.tsx`) and duplicate components.

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm

### Installation

Clone the repository:

```bash
git clone https://github.com/soheilghdimi/Ravand-React.git
```

Navigate to the project directory:

```bash
cd Ravand-React
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript checks |
| `npm run test:e2e` | Run end-to-end tests |

## Data Storage

Ravand uses IndexedDB through Dexie.js for local data persistence.

This allows the application to store and access business data locally, including when an internet connection is unavailable.

> Local persistence does not automatically synchronize data between different devices. Cross-device synchronization requires a backend service.

## Voice Input

The service announcement feature supports voice input through the browser's Web Speech API.

- Persian speech recognition (`fa-IR`).
- Microphone permission handling.
- Browser capability detection.
- iPhone and unsupported-browser fallback messaging.

Voice recognition availability depends on browser and platform support. iPhone browsers may not support the required Web Speech API functionality.

## Deployment

The project is configured for deployment on GitHub Pages.

Production build:

```bash
npm run build
```

The generated static files are available in the `dist/` directory.

GitHub Pages deployment uses the repository base path:

```text
/Ravand-React/
```

Live Demo:

[https://soheilghdimi.github.io/Ravand-React/](https://soheilghdimi.github.io/Ravand-React/)

## Current Development Status

Ravand is under active development.

Some features, including AI-assisted workflows and backend integration, may require further implementation.

## Contributing

Contributions, suggestions, and bug reports are welcome.

If you find an issue or have an idea for improvement, feel free to open an issue or submit a pull request.

## License

No license has been specified yet.

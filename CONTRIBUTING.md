# Contributing to Pax Pilot

Thank you for your interest in contributing to Pax Pilot! This guide will help you get started.

## Development Setup

### Prerequisites

- Node.js 20+
- npm 10+
- Git

### Getting started

```bash
# Fork and clone the repo
git clone https://github.com/<your-username>/pax-pilot.git
cd pax-pilot

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Start the dev server
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000).

### Google Calendar (optional)

If you're working on the Google Calendar integration, follow the setup guide in the [README](README.md#google-calendar-setup).

## Code Style

- **TypeScript** — strict mode enabled. No `any` unless absolutely necessary.
- **Tailwind CSS v4** — utility-first styling. Use existing design tokens (see `globals.css`).
- **Components** — use shadcn/ui components from `src/components/ui/`. Don't reinvent existing primitives.
- **Imports** — use the `@/` path alias (maps to `src/`).
- **Naming** — PascalCase for components, camelCase for functions/variables, kebab-case for files.

### Linting

```bash
npm run lint
```

Fix any lint errors before submitting a PR.

## Project Structure

```
src/
  app/              # Next.js App Router pages and API routes
    api/            # Backend API routes (auth, calendar sync)
    calendar/       # Calendar page
    projects/       # Projects pages (list + detail)
    people/         # People pages (list + detail)
    tasks/          # Kanban board
    skills/         # Skill tracking
    agent/          # AI agent interface (preview)
  components/
    ui/             # shadcn/ui base components
    sidebar.tsx     # Navigation sidebar
    top-bar.tsx     # Header bar
    store-provider.tsx  # React Context provider
    session-provider.tsx # NextAuth session wrapper
  lib/
    types.ts        # TypeScript interfaces
    store.ts        # Client-side state management + CRUD
    seed-data.ts    # Default sample data
    google-calendar.ts  # Google Calendar API wrapper
    utils.ts        # Utility functions
```

## Pull Request Process

1. **Branch** — create a feature branch from `master` (`feature/your-feature` or `fix/your-fix`).
2. **Scope** — keep PRs focused on a single change. If your work touches multiple areas, consider splitting it.
3. **Test** — make sure `npm run build` passes before submitting.
4. **Describe** — write a clear PR description explaining what changed and why.
5. **Review** — a maintainer will review your PR. Address feedback and push updates to the same branch.

## Issue Templates

We provide two issue templates:

- **Bug Report** — for reporting bugs with reproduction steps
- **Feature Request** — for proposing new features

Please use these templates when creating issues to help us understand and triage effectively.

## Questions?

If you have questions about contributing, open a Discussion or reach out in an issue. We're happy to help!

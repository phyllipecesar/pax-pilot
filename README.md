# Pax Pilot

**Your personal executive dashboard for running a company.**

Pax Pilot is an open source command center that brings your projects, people, tasks, calendar, and skills into a single, focused interface. Built for founders, executives, and team leads who need to stay on top of everything without switching between a dozen tools.

<!-- TODO: Add screenshot here -->
<!-- ![Pax Pilot Dashboard](docs/screenshot.png) -->

## Features

- **Dashboard** — at-a-glance overview of active projects, upcoming meetings, overdue tasks, and people to follow up with
- **Projects** — track project health (going well / needs attention / at risk), action items, and linked people
- **People** — CRM-lite contact management with automatic "poke" reminders when you haven't reached out in a while
- **Tasks** — kanban board with priority levels (P0-P3) and columns for Today, This Week, Later, and Done
- **Calendar** — week view with Google Calendar sync, local event creation, and attendee management
- **Skills** — personal skill inventory with proficiency tracking
- **Agent** — AI assistant interface (coming soon)
- **Google Calendar Integration** — OAuth2 sync that merges your Google Calendar events alongside local ones
- **Dark Mode** — beautiful dark-first design with carefully tuned color system

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) 20 or later
- npm 10 or later

### Installation

```bash
# Clone the repository
git clone https://github.com/pax-pilot/pax-pilot.git
cd pax-pilot

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

The app works immediately out of the box with sample data and local storage. Google Calendar integration is optional — see below for setup.

## Google Calendar Setup

To connect your Google Calendar, you need OAuth2 credentials from Google Cloud Platform.

### Step 1: Create a Google Cloud Project

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Click **Select a project** > **New Project**
3. Name it (e.g., "Pax Pilot") and click **Create**

### Step 2: Enable the Calendar API

1. Go to **APIs & Services** > **Library**
2. Search for "Google Calendar API"
3. Click **Enable**

### Step 3: Configure the OAuth Consent Screen

1. Go to **APIs & Services** > **OAuth consent screen**
2. Choose **External** user type (or Internal if using Google Workspace)
3. Fill in the app name ("Pax Pilot"), support email, and developer email
4. Add scopes: `calendar.readonly` and `calendar.events`
5. Add your email as a test user (required while in "Testing" status)
6. Click **Save**

### Step 4: Create OAuth Credentials

1. Go to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **OAuth client ID**
3. Application type: **Web application**
4. Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
5. Click **Create** and copy the Client ID and Client Secret

### Step 5: Configure Environment Variables

Add your credentials to `.env.local`:

```env
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-with-openssl-rand-base64-32
```

Generate the NextAuth secret:

```bash
openssl rand -base64 32
```

### Step 6: Connect

1. Start the app with `npm run dev`
2. Go to the **Calendar** page
3. Click **Connect Google Calendar**
4. Authorize with your Google account
5. Your events will appear alongside local events with a "Google" badge

## Architecture

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js](https://nextjs.org/) 16 (App Router) |
| UI | [React](https://react.dev/) 19 |
| Styling | [Tailwind CSS](https://tailwindcss.com/) v4 |
| Components | [shadcn/ui](https://ui.shadcn.com/) |
| Icons | [Lucide](https://lucide.dev/) |
| Auth | [NextAuth.js](https://authjs.dev/) v4 |
| Calendar API | [Google APIs](https://developers.google.com/calendar) |
| Storage | Browser localStorage (no database required) |

### Folder Structure

```
src/
  app/                  # Next.js App Router
    api/                # API routes (auth, calendar sync)
    calendar/           # Calendar page with Google sync
    projects/           # Project list + detail pages
    people/             # People list + detail pages
    tasks/              # Kanban task board
    skills/             # Skill tracking
    agent/              # AI agent (preview)
  components/
    ui/                 # shadcn/ui base components
    sidebar.tsx         # Navigation
    top-bar.tsx         # Header
  lib/
    types.ts            # TypeScript interfaces
    store.ts            # Client-side state (localStorage)
    google-calendar.ts  # Google Calendar API wrapper
    seed-data.ts        # Sample data
```

## Configuration

All configuration is done through environment variables. See [`.env.example`](.env.example) for the full list.

| Variable | Required | Description |
|----------|----------|-------------|
| `GOOGLE_CLIENT_ID` | For Google sync | OAuth client ID from GCP |
| `GOOGLE_CLIENT_SECRET` | For Google sync | OAuth client secret from GCP |
| `NEXTAUTH_URL` | For Google sync | App URL (`http://localhost:3000`) |
| `NEXTAUTH_SECRET` | For Google sync | Random secret for session encryption |

## Roadmap

Planned features and improvements:

- [ ] AI agent integration for natural language task/project management
- [ ] Data export/import (JSON)
- [ ] Database backend (PostgreSQL/SQLite) as optional replacement for localStorage
- [ ] Multi-user support with team workspaces
- [ ] Google Calendar two-way sync (create events from Pax Pilot)
- [ ] Email integration (Gmail, Outlook)
- [ ] Mobile-responsive improvements
- [ ] Keyboard shortcuts
- [ ] Notifications and reminders
- [ ] Dashboard widgets customization
- [ ] Recurring tasks
- [ ] Time tracking

## Contributing

We welcome contributions! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on:

- Setting up your development environment
- Code style and conventions
- Pull request process
- Issue templates

## License

[MIT](LICENSE) &copy; 2026 Phyllipe Cesar

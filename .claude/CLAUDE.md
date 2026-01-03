# Client Portal — Project Brief

## Vision

A two-sided client portal that makes freelancers look professional and keeps clients informed. One link, no login for clients, your brand.

**Core Value Prop:** "One link replaces scattered emails"

---

## Current Status (as of Jan 2026)

### What's Built & Working

**Phase 1 MVP: COMPLETE**
- [x] Authentication (login, register, logout)
- [x] Dashboard with real stats
- [x] Client CRUD + portal link copy
- [x] Project CRUD with status/progress
- [x] Project updates (timeline)
- [x] File upload/download/delete (10MB max)
- [x] Client portal (no-login access via accessCode)
- [x] Portal files page

**Phase 2 Stage Workflow: COMPLETE**
- [x] Stage templates system (user-defined reusable workflows)
- [x] Default "Web Project" template auto-created for new users
- [x] Project stages with structured fields (JSONB schema)
- [x] Stage notes (free-form text)
- [x] Stage-specific file attachments
- [x] Stage status (pending/in_progress/completed)
- [x] Client visibility toggle per stage
- [x] Tabbed UI for stage navigation
- [x] Settings → Templates management
- [x] Template editor with field schema builder
- [x] Apply template to project (new projects auto-apply default)
- [x] Portal shows stages + stage files to clients

### Database Migrations

| File | Status | Description |
|------|--------|-------------|
| `00001_initial_schema.sql` | ✅ Applied | Core tables (profiles, clients, projects, updates, files) |
| `00002_storage_bucket.sql` | ✅ Applied | Storage bucket for project files |
| `00003_stage_workflow.sql` | ⚠️ NEEDS TO BE RUN | Stage templates, stages, stage_files |
| `seed_existing_user_template.sql` | ⚠️ RUN AFTER 00003 | Creates default template for existing users |

**To apply migrations:**
```bash
# Via Supabase CLI
npx supabase db push

# Or manually in Supabase Dashboard → SQL Editor
```

### What's Next (TODO)

**Polish & Fixes:**
- [ ] Profile editing (business name, etc.)
- [ ] Delete functionality for clients/projects/updates
- [ ] Search/filter improvements
- [ ] Pagination for long lists
- [ ] Comprehensive E2E tests

**Future Ideas (see `other_app_ideas.md`):**
- [ ] Email notifications on stage changes
- [ ] Client file uploads
- [ ] Real-time updates (Supabase Realtime)
- [ ] Custom branding/white-label
- [ ] Invoicing integration
- [ ] Multiple template types (Brand Identity, Video Production, etc.)

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, Server Components default)
- **Database:** Supabase (Postgres + Auth + Storage + RLS)
- **Styling:** Tailwind CSS + shadcn/ui
- **Testing:** Playwright (E2E)
- **Deployment:** Vercel

## MCP Servers Required

1. **Supabase MCP** — All database operations, auth, storage
2. **Playwright MCP** — UI testing after each feature

## Next.js 15 Specific Notes

- `cookies()` and `headers()` are now async — always `await cookies()`
- Use `await` when accessing request-time data in Server Components
- Dynamic route params are also async — `await params` in page components

## Architecture Principles

### Keep It Simple

- Server Components by default, Client Components only when needed (interactivity)
- One file = one responsibility
- No premature abstraction
- No god components (max 150 lines per component)

### Data Flow

```
Supabase Auth → Middleware → Server Components → Supabase DB
                                    ↓
                            Client Components (when interactive)
```

### Security Model

- Freelancers: Authenticated via Supabase Auth
- Clients: Access via unique `accessCode` in URL (no auth required)
- All data scoped via RLS policies

---

## Database Schema (Phase 1 MVP)

### Table: profiles

Extends Supabase auth.users

```sql
id              UUID PRIMARY KEY REFERENCES auth.users(id)
email           TEXT NOT NULL
full_name       TEXT
business_name   TEXT
created_at      TIMESTAMPTZ DEFAULT now()
updated_at      TIMESTAMPTZ DEFAULT now()
```

### Table: clients

```sql
id              UUID PRIMARY KEY DEFAULT gen_random_uuid()
user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE
name            TEXT NOT NULL
email           TEXT
company         TEXT
access_code     TEXT UNIQUE NOT NULL DEFAULT nanoid(12)
created_at      TIMESTAMPTZ DEFAULT now()
```

### Table: projects

```sql
id              UUID PRIMARY KEY DEFAULT gen_random_uuid()
client_id       UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE
name            TEXT NOT NULL
description     TEXT
status          TEXT DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'review', 'completed'))
progress        INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100)
due_date        DATE
created_at      TIMESTAMPTZ DEFAULT now()
updated_at      TIMESTAMPTZ DEFAULT now()
```

### Table: updates

```sql
id              UUID PRIMARY KEY DEFAULT gen_random_uuid()
project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE
content         TEXT NOT NULL
created_at      TIMESTAMPTZ DEFAULT now()
```

### Table: files

```sql
id              UUID PRIMARY KEY DEFAULT gen_random_uuid()
project_id      UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE
name            TEXT NOT NULL
storage_path    TEXT NOT NULL
file_type       TEXT
file_size       INTEGER
uploaded_by     TEXT DEFAULT 'freelancer' CHECK (uploaded_by IN ('freelancer', 'client'))
created_at      TIMESTAMPTZ DEFAULT now()
```

### RLS Policies Summary

- profiles: Users can only read/update their own profile
- clients: Users can only CRUD their own clients
- projects: Users can only CRUD projects belonging to their clients
- updates: Users can only CRUD updates for their projects
- files: Users can only CRUD files for their projects
- Portal access: Clients can SELECT projects/updates/files via access_code join

---

## Database Schema (Phase 2 — Stage Workflow)

### Table: stage_templates

User-owned reusable workflow templates.

```sql
id              UUID PRIMARY KEY DEFAULT gen_random_uuid()
user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE
name            TEXT NOT NULL
description     TEXT
is_default      BOOLEAN DEFAULT false
created_at      TIMESTAMPTZ DEFAULT now()
updated_at      TIMESTAMPTZ DEFAULT now()
```

### Table: stage_template_stages

Individual stages within a template (ordered).

```sql
id              UUID PRIMARY KEY DEFAULT gen_random_uuid()
template_id     UUID NOT NULL REFERENCES stage_templates(id) ON DELETE CASCADE
name            TEXT NOT NULL
description     TEXT
position        INTEGER NOT NULL DEFAULT 0
field_schema    JSONB DEFAULT '[]'  -- [{key, label, type, required}]
created_at      TIMESTAMPTZ DEFAULT now()
```

### Table: project_stages

Stages applied to a specific project.

```sql
id                UUID PRIMARY KEY DEFAULT gen_random_uuid()
project_id        UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE
template_stage_id UUID REFERENCES stage_template_stages(id) ON DELETE SET NULL
name              TEXT NOT NULL
description       TEXT
position          INTEGER NOT NULL DEFAULT 0
field_schema      JSONB DEFAULT '[]'
field_values      JSONB DEFAULT '{}'  -- {key: value} filled by freelancer
notes             TEXT
status            TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed'))
visible_to_client BOOLEAN DEFAULT true
created_at        TIMESTAMPTZ DEFAULT now()
updated_at        TIMESTAMPTZ DEFAULT now()
```

### Table: stage_files

Files attached to specific stages.

```sql
id              UUID PRIMARY KEY DEFAULT gen_random_uuid()
stage_id        UUID NOT NULL REFERENCES project_stages(id) ON DELETE CASCADE
name            TEXT NOT NULL
storage_path    TEXT NOT NULL
file_type       TEXT
file_size       INTEGER
uploaded_by     TEXT DEFAULT 'freelancer'
created_at      TIMESTAMPTZ DEFAULT now()
```

### Default Template: Web Project

Created automatically for new users via trigger:

| Stage | Fields |
|-------|--------|
| Planning & Kickoff | Project Goals, Target Audience, Timeline, Technical Requirements |
| Design & Development | Design Direction, Color Palette, Copy Strategy, Development Notes |
| Post Production | SEO Strategy, Meta Data, Testing Checklist, Launch Notes |

---

## File Structure

```
project-portal/
├── .claude/
│   └── CLAUDE.md                 # This file
├── app/
│   ├── layout.tsx                # Root layout, fonts, providers
│   ├── page.tsx                  # Landing (redirect to login or dashboard)
│   ├── globals.css               # Tailwind imports
│   │
│   ├── (auth)/
│   │   ├── login/page.tsx        # Login form
│   │   └── register/page.tsx     # Registration form
│   │
│   ├── (dashboard)/
│   │   ├── layout.tsx            # Dashboard shell (sidebar, header)
│   │   ├── dashboard/page.tsx    # Overview: stats, recent activity
│   │   ├── clients/
│   │   │   ├── page.tsx          # Clients list
│   │   │   └── [id]/page.tsx     # Single client + their projects
│   │   ├── projects/
│   │   │   ├── page.tsx          # All projects list
│   │   │   └── [id]/page.tsx     # Project detail with stage tabs
│   │   └── settings/
│   │       ├── page.tsx          # Redirects to /settings/templates
│   │       └── templates/
│   │           ├── page.tsx      # Templates list
│   │           ├── new/page.tsx  # Create template
│   │           └── [id]/page.tsx # Edit template
│   │
│   └── portal/
│       └── [accessCode]/
│           ├── page.tsx          # Client portal: overview
│           ├── files/page.tsx    # Client portal: files view
│           └── projects/
│               └── [projectId]/page.tsx  # Portal project detail with stages
│
├── components/
│   ├── ui/                       # shadcn/ui components
│   ├── dashboard/
│   │   ├── sidebar.tsx
│   │   ├── header.tsx
│   │   ├── stats-cards.tsx
│   │   ├── client-card.tsx
│   │   ├── project-card.tsx
│   │   ├── project-status-badge.tsx
│   │   ├── project-status-select.tsx
│   │   ├── project-progress-slider.tsx
│   │   ├── update-form.tsx
│   │   ├── updates-timeline.tsx
│   │   ├── file-uploader.tsx
│   │   ├── file-list.tsx
│   │   ├── add-client-dialog.tsx
│   │   ├── add-project-dialog.tsx    # Now with template selection
│   │   ├── copy-portal-link.tsx
│   │   ├── stages/                   # Stage workflow components
│   │   │   ├── stage-tabs.tsx
│   │   │   ├── stage-content.tsx
│   │   │   ├── stage-fields-form.tsx
│   │   │   ├── stage-notes-editor.tsx
│   │   │   ├── stage-files.tsx
│   │   │   ├── stage-status-badge.tsx
│   │   │   └── project-stages-view.tsx
│   │   └── templates/                # Template management
│   │       ├── template-card.tsx
│   │       ├── template-editor.tsx
│   │       ├── field-schema-builder.tsx
│   │       └── apply-template-dialog.tsx
│   └── portal/
│       ├── portal-header.tsx
│       ├── project-overview.tsx      # Updated with stage indicators
│       ├── file-list.tsx
│       └── stages/
│           ├── portal-stage-indicator.tsx
│           ├── portal-stage-content.tsx
│           ├── portal-stage-files.tsx
│           └── portal-project-stages-view.tsx
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Browser client
│   │   └── server.ts             # Server client
│   ├── utils.ts                  # cn() helper, formatters
│   └── types.ts                  # TypeScript types (includes Stage types)
│
├── middleware.ts                 # Next.js middleware for auth protection
│
├── tests/                        # Playwright E2E tests
│   ├── auth.spec.ts
│   ├── clients.spec.ts
│   ├── projects.spec.ts
│   └── portal.spec.ts
│
├── supabase/
│   ├── migrations/
│   │   ├── 00001_initial_schema.sql
│   │   ├── 00002_storage_bucket.sql
│   │   └── 00003_stage_workflow.sql    # Stage tables + triggers
│   └── seed_existing_user_template.sql # Run after 00003 for existing users
│
├── other_app_ideas.md            # Brainstorming for other verticals
└── .env.local                    # Environment variables
```

---

## Page Specifications

### Landing Page (/)

- If authenticated → redirect to /dashboard
- If not → redirect to /login

### Login Page (/login)

- Email + password form
- Link to register
- Supabase auth

### Register Page (/register)

- Email + password + full name
- Creates auth user + profile
- Redirects to /dashboard

### Dashboard (/dashboard)

- Stats: total clients, active projects, completed this month
- Recent activity (latest updates across projects)
- Quick actions: add client, add project

### Clients List (/clients)

- Table/cards of all clients
- Each shows: name, company, project count, portal link (copy button)
- Add client modal/form

### Client Detail (/clients/[id])

- Client info header
- Portal link with copy button
- List of their projects
- Add project button

### Projects List (/projects)

- All projects across all clients
- Filter by status
- Sort by due date, updated

### Project Detail (/projects/[id])

- Header: name, client, status dropdown, progress slider, due date
- Updates section: timeline of updates, add update form
- Files section: upload area, file list with download/delete
- Danger zone: delete project

### Client Portal (/portal/[accessCode])

- NO AUTH — access code in URL is the auth
- Branded header (freelancer's business name)
- Project cards with status, progress bar
- Latest update per project
- Link to files

### Client Portal Files (/portal/[accessCode]/files)

- All files across all projects for this client
- Download buttons
- Grouped by project

---

## Component Specifications

### Dashboard Sidebar

- Logo/brand area
- Nav items: Dashboard, Clients, Projects
- User menu at bottom (name, logout)

### Project Status Badge

- not_started: gray
- in_progress: blue
- review: yellow
- completed: green

### Update Form

- Textarea for content
- Submit button
- Shows timestamp after posting

### File Uploader

- Drag and drop zone
- Or click to select
- Shows upload progress
- Max 10MB per file

### Portal Header

- Freelancer's business_name
- Simple, clean, no navigation clutter

---

## API Routes (if needed)

For MVP, prefer Server Actions over API routes. Only create API routes if needed for:

- Webhook handlers
- External integrations

---

## Testing Strategy

After EACH feature implementation:

1. **Build check:** `npm run build` must pass
2. **Type check:** `npm run type-check` must pass
3. **E2E test:** Relevant Playwright test must pass

### Test Coverage Requirements

- Auth: login, register, logout, protected routes
- Clients: create, view, copy portal link
- Projects: create, update status, add update, upload file
- Portal: access with code, view projects, view files, invalid code rejected

---

## Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Implementation Order

This is critical — build in this exact order:

### Phase A: Foundation

1. Next.js project setup with Tailwind + shadcn/ui
2. Supabase project creation + environment variables
3. Database schema creation (all tables + RLS)
4. Supabase client utilities (client.ts, server.ts)
5. TypeScript types generation

### Phase B: Auth

6. Auth middleware setup
7. Login page + functionality
8. Register page + functionality
9. Auth E2E tests

### Phase C: Dashboard Shell

10. Dashboard layout (sidebar, header)
11. Dashboard overview page (placeholder stats)
12. Navigation between pages

### Phase D: Clients

13. Clients list page
14. Add client functionality
15. Client detail page
16. Copy portal link functionality
17. Clients E2E tests

### Phase E: Projects

18. Projects list page
19. Add project functionality (from client page)
20. Project detail page
21. Update project status
22. Add project updates
23. Projects E2E tests

### Phase F: Files

24. File upload component
25. File storage integration
26. File list with download
27. File delete
28. Files E2E tests

### Phase G: Client Portal

29. Portal layout + header
30. Portal overview (projects + status)
31. Portal files page
32. Invalid access code handling
33. Portal E2E tests

### Phase H: Polish

34. Dashboard real stats
35. Loading states
36. Error handling
37. Empty states
38. Final E2E test suite run

---

## Design Guidelines

### Colors (using Tailwind)

- Primary: slate (professional, neutral)
- Accent: blue-600 (actions, links)
- Success: green-600
- Warning: amber-500
- Error: red-600

### Typography

- Headings: font-semibold
- Body: font-normal
- Small/muted: text-sm text-muted-foreground

### Spacing

- Page padding: p-6 or p-8
- Card padding: p-4 or p-6
- Stack spacing: space-y-4 or space-y-6

### Components to Install from shadcn/ui

- button
- card
- input
- label
- textarea
- select
- badge
- avatar
- dropdown-menu
- dialog
- table
- tabs
- progress
- toast

---

## Common Patterns

### Server Component Data Fetching

```tsx
// app/(dashboard)/clients/page.tsx
import { createServerClient } from "@/lib/supabase/server";

export default async function ClientsPage() {
  const supabase = await createServerClient();
  const { data: clients } = await supabase
    .from("clients")
    .select("*")
    .order("created_at", { ascending: false });

  return <ClientsList clients={clients ?? []} />;
}
```

### Client Component with Action

```tsx
// components/dashboard/add-client-form.tsx
"use client";

import { createClient } from "@/lib/supabase/client";

export function AddClientForm() {
  const handleSubmit = async (formData: FormData) => {
    const supabase = createClient();
    // ... insert logic
  };
  // ... form JSX
}
```

### Portal Access Pattern (Next.js 15 async params)

```tsx
// app/portal/[accessCode]/page.tsx
import { createServerClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

type Params = Promise<{ accessCode: string }>;

export default async function PortalPage({ params }: { params: Params }) {
  const { accessCode } = await params;
  const supabase = await createServerClient();

  const { data: client } = await supabase
    .from("clients")
    .select("*, projects(*)")
    .eq("access_code", accessCode)
    .single();

  if (!client) notFound();

  return <PortalOverview client={client} />;
}
```

### Supabase Server Client (Next.js 15)

```tsx
// lib/supabase/server.ts
import { createServerClient as createClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createServerClient() {
  const cookieStore = await cookies();

  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from Server Component — ignore
          }
        },
      },
    }
  );
}
```

---

## What NOT To Do

1. **No API routes for basic CRUD** — Use Server Actions or direct Supabase calls
2. **No global state management** — Server Components + props are enough for MVP
3. **No custom auth** — Use Supabase Auth as-is
4. **No premature optimization** — No caching strategies, no ISR, just SSR
5. **No extra features** — No invoices, no messages, no branding customization in Phase 1
6. **No over-componentization** — If it's used once, it can stay in the page file

---

## Success Criteria

### Phase 1 MVP — COMPLETE ✅

- [x] Freelancer can register and login
- [x] Freelancer can add clients
- [x] Freelancer can copy client portal link
- [x] Freelancer can create projects for clients
- [x] Freelancer can update project status and progress
- [x] Freelancer can post updates to projects
- [x] Freelancer can upload files to projects
- [x] Client can access portal via link (no login)
- [x] Client can see their projects and status
- [x] Client can see and download files
- [x] `npm run build` succeeds

### Phase 2 Stage Workflow — COMPLETE ✅

- [x] Freelancer can create/edit stage templates
- [x] Freelancer can apply template when creating project
- [x] Freelancer can navigate stages via tabs
- [x] Freelancer can fill structured fields per stage
- [x] Freelancer can add notes per stage
- [x] Freelancer can upload files to specific stages
- [x] Freelancer can update stage status (pending/in_progress/completed)
- [x] Freelancer can toggle stage visibility to clients
- [x] Client can see visible stages in portal
- [x] Client can view stage content and download stage files
- [x] Default "Web Project" template auto-created for new users

### Still TODO

- [ ] Profile editing (business name, etc.)
- [ ] Delete clients/projects/updates
- [ ] Comprehensive E2E tests
- [ ] Run migration `00003_stage_workflow.sql` on Supabase
- [ ] Run `seed_existing_user_template.sql` for existing user

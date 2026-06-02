# ROUTE_MAP.md — DeerFlow Frontend (frontend-yuan)

Generated: 2026-05-29

---

## 1. Route Tree

```
src/app/
├── layout.tsx                          ← Root Layout (ThemeProvider, I18nProvider)
│
├── page.tsx                            ← / (Landing Page)
│
├── (auth)/                             ← Route Group (no URL segment)
│   ├── layout.tsx                      ← Auth Gate (server-side getServerSideUser)
│   ├── login/
│   │   └── page.tsx                    ← /login
│   └── setup/
│       └── page.tsx                    ← /setup
│
├── workspace/                          ← ★ WORKSPACE ENTRY ★
│   ├── layout.tsx                      ← Auth Gate (server-side, strict)
│   ├── workspace-content.tsx           ← Shell: Sidebar, CommandPalette, Toaster
│   ├── page.tsx                        ← /workspace → redirect to /workspace/chats/new
│   ├── chats/
│   │   ├── page.tsx                    ← /workspace/chats (Thread List)
│   │   └── [thread_id]/
│   │       ├── layout.tsx              ← ChatProviders wrapper
│   │       ├── page.tsx                ← /workspace/chats/[thread_id] (Chat UI)
│   │       └── providers.tsx           ← Subtasks + Artifacts + PromptInput providers
│   └── agents/
│       ├── page.tsx                    ← /workspace/agents (Agent Gallery)
│       ├── new/
│       │   └── page.tsx                ← /workspace/agents/new (Create Agent)
│       └── [agent_name]/
│           └── chats/
│               └── [thread_id]/
│                   ├── layout.tsx      ← Agent Chat providers
│                   └── page.tsx        ← /workspace/agents/[agent_name]/chats/[thread_id]
│
├── blog/                               ← Nextra-powered Blog
│   ├── layout.tsx                      ← Nextra Layout (Header + Footer)
│   ├── [[...mdxPath]]/
│   │   └── page.tsx                    ← /blog, /blog/{slug}
│   ├── posts/
│   │   └── page.tsx                    ← /blog/posts
│   └── tags/
│       └── [tag]/
│           └── page.tsx                ← /blog/tags/{tag}
│
├── [lang]/                             ← i18n Docs (en, zh)
│   └── docs/
│       ├── layout.tsx                  ← Nextra Layout with i18n
│       └── [[...mdxPath]]/
│           └── page.tsx                ← /en/docs/..., /zh/docs/...
│
├── api/
│   └── memory/
│       ├── route.ts                    ← /api/memory
│       └── [...path]/
│           └── route.ts                ← /api/memory/{...path}
│
└── mock/
    └── api/
        ├── mcp/config/route.ts
        ├── models/route.ts
        ├── skills/route.ts
        └── threads/
            ├── search/route.ts
            └── [thread_id]/
                ├── artifacts/[[...artifact_path]]/route.ts
                └── history/route.ts
```

---

## 2. Page Inventory

| Path | File | Type | Auth | Notes |
|------|------|------|------|-------|
| `/` | `src/app/page.tsx` | Server | Public | **★ LANDING PAGE** — Hero, CaseStudy, Skills, Sandbox, Community |
| `/login` | `src/app/(auth)/login/page.tsx` | Client | Public (gated) | Login/Register form. Auth gate in `(auth)/layout.tsx` redirects authenticated users away |
| `/setup` | `src/app/(auth)/setup/page.tsx` | Client | Public (gated) | **★ ONBOARDING** — Admin init / password change. Auth gate allows `needs_setup` and `system_setup_required` |
| `/workspace` | `src/app/workspace/page.tsx` | Server | Protected | **★ DEFAULT REDIRECT** → `/workspace/chats/new` (or demo thread in static mode) |
| `/workspace/chats` | `src/app/workspace/chats/page.tsx` | Client | Protected | Thread list with search |
| `/workspace/chats/[thread_id]` | `src/app/workspace/chats/[thread_id]/page.tsx` | Client | Protected | **★ MAIN CHAT UI** — Streaming, messages, artifacts, todos |
| `/workspace/agents` | `src/app/workspace/agents/page.tsx` | Server | Protected | Agent gallery |
| `/workspace/agents/new` | `src/app/workspace/agents/new/page.tsx` | Client | Protected | **★ AGENT CREATION** — Two-step bootstrap flow |
| `/workspace/agents/[agent_name]/chats/[thread_id]` | `src/app/workspace/agents/[agent_name]/chats/[thread_id]/page.tsx` | Client | Protected | Agent-specific chat with agent badge |
| `/blog` | `src/app/blog/[[...mdxPath]]/page.tsx` | Server | Public | Blog index (all posts) |
| `/blog/posts` | `src/app/blog/posts/page.tsx` | Server | Public | All posts list |
| `/blog/tags/[tag]` | `src/app/blog/tags/[tag]/page.tsx` | Server | Public | Posts by tag |
| `/blog/{slug}` | `src/app/blog/[[...mdxPath]]/page.tsx` | Server | Public | Individual blog post (MDX) |
| `/[lang]/docs/...` | `src/app/[lang]/docs/[[...mdxPath]]/page.tsx` | Server | Public | Documentation (MDX via Nextra, i18n: en, zh) |

---

## 3. Layout Hierarchy

```
RootLayout (layout.tsx)
├── ThemeProvider
├── I18nProvider
│
├── [Landing Route /] ....................... No additional layout
│
├── [(auth) Route Group] .................... AuthLayout ((auth)/layout.tsx)
│   ├── AuthProvider
│   └── Server-side auth check → redirect logic
│       ├── /login .......................... LoginPage
│       └── /setup .......................... SetupPage
│
├── [workspace/] ............................ WorkspaceLayout (workspace/layout.tsx)
│   ├── AuthProvider
│   ├── Server-side auth check → redirect logic (stricter than (auth))
│   └── WorkspaceContent (workspace-content.tsx)
│       ├── QueryClientProvider
│       ├── SidebarProvider
│       ├── WorkspaceSidebar
│       ├── SidebarInset
│       │   ├── /workspace ................. Redirect page
│       │   ├── /workspace/chats ........... Thread list
│       │   ├── /workspace/chats/[id] ...... ChatLayout → ChatProviders → ChatPage
│       │   ├── /workspace/agents .......... AgentGallery
│       │   ├── /workspace/agents/new ..... NewAgentPage
│       │   └── /workspace/agents/[name]/chats/[id] .. AgentChatLayout → AgentChatPage
│       ├── CommandPalette
│       └── Toaster
│
├── [blog/] ................................. BlogLayout (Nextra Layout)
│   └── Header + Footer + Nextra Sidebar
│       ├── /blog .......................... Post list / MDX
│       ├── /blog/posts ................... All posts
│       ├── /blog/tags/[tag] .............. Filtered posts
│       └── /blog/{slug} .................. MDX post
│
└── [[lang]/docs/] ......................... DocLayout (Nextra Layout, i18n)
    └── Header + Footer + Nextra Sidebar + Language switcher
        └── /{en,zh}/docs/... ............. MDX docs
```

---

## 4. Auth Protection Matrix

| Auth State | `/` | `/login` | `/setup` | `/workspace/*` |
|------------|-----|----------|----------|----------------|
| **unauthenticated** | render | render | render | redirect → `/login` |
| **needs_setup** | render | render | render | redirect → `/setup` |
| **system_setup_required** | render | render | render | redirect → `/setup` |
| **authenticated** | render | redirect → `/workspace` | redirect → `/workspace` | render |
| **gateway_unavailable** | render | error UI | error UI | error UI |
| **config_error** | throw | throw | throw | throw |

Auth check locations:
- `src/app/(auth)/layout.tsx:16` — `getServerSideUser()` for login/setup pages
- `src/app/workspace/layout.tsx:15` — `getServerSideUser()` for all workspace routes
- `src/app/(auth)/login/page.tsx:64-68` — Client-side `isAuthenticated` redirect
- `src/app/(auth)/setup/page.tsx:32-61` — Client-side mode detection + redirect

**No middleware.ts exists.** All auth gating happens in layout.tsx server components.

---

## 5. Redirect Map

```
┌─────────────────────────────────────────────────────────────────────┐
│                        REDIRECT FLOW                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  /login ──[authenticated]────────────────────► /workspace           │
│     │                                           │                   │
│     └──[needs_setup detected]──► /setup          │                   │
│                                                   │                   │
│  /setup ──[authenticated + !needs_setup]────► /workspace            │
│     │                                            │                   │
│     └──[system already setup + unauth]──► /login │                   │
│                                                   │                   │
│  /workspace ──[default]────────────────► /workspace/chats/new       │
│     │                                            │                   │
│     └──[static mode]──► /workspace/chats/{demo_id}                  │
│                                                                     │
│  /workspace/chats/[thread_id]                                       │
│     └──[on thread create]──► history.replaceState to new URL        │
│                                                                     │
│  /workspace/agents/new                                              │
│     └──[agent created]──► /workspace/agents/{name}/chats/new        │
│                                                                     │
│  Redirect param (?next=):                                           │
│     /login?next=/workspace/chats/123                                │
│       → After login: redirect to /workspace/chats/123               │
│       → Validation: must start with "/", no "//", no ":" protocol   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Redirect sources in code:**

| Source File | Line | From | To | Condition |
|-------------|------|------|----|-----------|
| `(auth)/layout.tsx` | 20 | `/login`, `/setup` | `/workspace` | `result.tag === "authenticated"` |
| `workspace/layout.tsx` | 25 | `/workspace/*` | `/setup` | `result.tag === "needs_setup"` |
| `workspace/layout.tsx` | 27 | `/workspace/*` | `/setup` | `result.tag === "system_setup_required"` |
| `workspace/layout.tsx` | 29 | `/workspace/*` | `/login` | `result.tag === "unauthenticated"` |
| `workspace/page.tsx` | 19 | `/workspace` | `/workspace/chats/new` | default (non-static) |
| `workspace/page.tsx` | 16 | `/workspace` | `/workspace/chats/{id}` | `STATIC_WEBSITE_ONLY === "true"` |
| `login/page.tsx` | 65-67 | `/login` | `?next` or `/workspace` | `isAuthenticated === true` (client) |
| `login/page.tsx` | 77-78 | `/login` | `/setup` | `needs_setup === true` (client fetch) |
| `login/page.tsx` | 122 | `/login` | `?next` or `/workspace` | Login/register success |
| `setup/page.tsx` | 47 | `/setup` | `/login` | System already setup + unauthenticated |
| `setup/page.tsx` | 55 | `/setup` | `/workspace` | Authenticated + !needs_setup |
| `setup/page.tsx` | 92 | `/setup` | `/workspace` | Init admin success |
| `setup/page.tsx` | 137 | `/setup` | `/workspace` | Change password success |
| `agents/new/page.tsx` | 357-359 | agent created | `/workspace/agents/{name}/chats/new` | User clicks "Start Chatting" |
| `agents/new/page.tsx` | 367 | agent created | `/workspace/agents` | User clicks "Back to Gallery" |

---

## 6. Middleware

**No middleware.ts file exists in this project.**

Key implications:
- No request-level URL rewriting or redirecting before Next.js routing
- Auth protection relies entirely on server-component layout checks (`getServerSideUser()`)
- API rewrites handled by `next.config.js` `rewrites()` function
- No edge runtime middleware logic

---

## 7. API Rewrites (next.config.js)

| Source Pattern | Destination | Condition |
|----------------|-------------|-----------|
| `/api/langgraph` | `{gateway}/api` | `NEXT_PUBLIC_LANGGRAPH_BASE_URL` not set |
| `/api/langgraph/:path*` | `{gateway}/api/:path*` | `NEXT_PUBLIC_LANGGRAPH_BASE_URL` not set |
| `/api/agents` | `{gateway}/api/agents` | `NEXT_PUBLIC_BACKEND_BASE_URL` not set |
| `/api/agents/:path*` | `{gateway}/api/agents/:path*` | `NEXT_PUBLIC_BACKEND_BASE_URL` not set |
| `/api/skills` | `{gateway}/api/skills` | `NEXT_PUBLIC_BACKEND_BASE_URL` not set |
| `/api/skills/:path*` | `{gateway}/api/skills/:path*` | `NEXT_PUBLIC_BACKEND_BASE_URL` not set |
| `/api/:path*` | `{gateway}/api/:path*` | `NEXT_PUBLIC_BACKEND_BASE_URL` not set (catch-all) |

Gateway default: `http://127.0.0.1:8001`

---

## 8. Route Link Diagram

```
                         ┌──────────────────────────────┐
                         │         / (Landing)           │
                         │    Hero, CaseStudy, etc.      │
                         └──────────────┬───────────────┘
                                        │
                    ┌───────────────────┼───────────────────┐
                    │                   │                   │
                    ▼                   ▼                   ▼
          ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
          │    /login     │    │    /blog      │    │  /{lang}/docs │
          │  Auth Gate    │    │  Nextra Blog  │    │  Nextra Docs  │
          └──────┬───────┘    └──────────────┘    └──────────────┘
                 │
                 │ auth success
                 ▼
          ┌──────────────┐
          │    /setup     │ ◄── needs_setup / system_setup_required
          │  Onboarding   │
          └──────┬───────┘
                 │
                 │ setup complete
                 ▼
    ┌────────────────────────────────────────────┐
    │              /workspace                     │  ★ WORKSPACE ENTRY
    │         ─────────────────────               │
    │         │ Auth Gate (Strict) │              │
    │         └────────┬──────────┘              │
    │                  │                          │
    │     ┌────────────┼────────────┐             │
    │     │            │            │             │
    │     ▼            ▼            ▼             │
    │  /workspace  /workspace  /workspace         │
    │  /chats      /chats/new  /agents            │
    │  (list)      (redirect)  (gallery)          │
    │     │            │            │              │
    │     ▼            ▼            ▼              │
    │  [thread_id]  [thread_id]  /agents/new      │
    │  Chat UI      Chat UI      (create)         │
    │                              │               │
    │                              ▼               │
    │                     [agent_name]/chats/      │
    │                     [thread_id]              │
    │                     Agent Chat UI            │
    └────────────────────────────────────────────┘
```

---

## 9. Key Findings Summary

| Item | Detail |
|------|--------|
| **★ WORKSPACE ENTRY** | `/workspace` → redirects to `/workspace/chats/new` (or demo thread). Auth-protected at `workspace/layout.tsx`. |
| **★ LANDING PAGE** | `/` — Public marketing page. No auth check. |
| **★ ONBOARDING** | `/setup` — Two modes: `init_admin` (create first user), `change_password` (complete setup after auto-login). |
| **★ DEFAULT REDIRECT** | Unauthenticated access to `/workspace/*` → `/login`. Authenticated access to `/login` or `/setup` → `/workspace`. |
| **Auth Mechanism** | Server-side via `getServerSideUser()` in layout.tsx. No middleware. |
| **Auth States** | 6 states: `authenticated`, `needs_setup`, `system_setup_required`, `unauthenticated`, `gateway_unavailable`, `config_error` |
| **Chat Routes** | Two parallel chat trees: `/workspace/chats/[thread_id]` (generic) and `/workspace/agents/[agent_name]/chats/[thread_id]` (agent-specific). Both use same `useThreadStream()` runtime. |
| **i18n** | Two systems: App i18n via `core/i18n/` (auto-detect), Docs i18n via Nextra `[lang]` param (en, zh). |
| **Static/Demo Mode** | `NEXT_PUBLIC_STATIC_WEBSITE_ONLY="true"` changes `/workspace` redirect to a demo thread. Disables input in chat. |

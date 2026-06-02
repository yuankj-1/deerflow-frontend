# LAYOUT_TREE.md — DeerFlow Frontend (frontend-yuan)

Generated: 2026-05-29

---

## 1. Complete Layout Tree

```
src/app/
│
├── layout.tsx .......................................................... ROOT
│   │  File: src/app/layout.tsx
│   │  Type: Server Component (async)
│   │  Exports: metadata (title: "DeerFlow"), RootLayout
│   │
│   │  Providers mounted:
│   │    <html lang={locale}>
│   │      <body>
│   │        ThemeProvider          ← next-themes (attribute="class")
│   │          I18nProvider         ← src/core/i18n/context
│   │            {children}
│   │
│   │  Affects: ALL routes (no exceptions)
│   │  Risk: LOW — only theming + i18n, no auth, no layout styling
│   │
│   ├── page.tsx ....................................................... / (Landing)
│   │     No additional layout — directly inside RootLayout
│   │
│   ├── (auth)/ ........................................................ ROUTE GROUP
│   │   │  URL segment: NONE (route group — does NOT add /auth to URL)
│   │   │
│   │   ├── layout.tsx ................................................ (AUTH) LAYOUT
│   │   │   │  File: src/app/(auth)/layout.tsx
│   │   │   │  Type: Server Component (async, force-dynamic)
│   │   │   │
│   │   │   │  Auth logic:
│   │   │   │    getServerSideUser() → switch(AuthResult.tag)
│   │   │   │    ┌──────────────────────────────────────────────────┐
│   │   │   │    │ authenticated       → redirect("/workspace")      │
│   │   │   │    │ needs_setup         → AuthProvider(user) + render │
│   │   │   │    │ system_setup_req    → AuthProvider(null) + render │
│   │   │   │    │ unauthenticated     → AuthProvider(null) + render │
│   │   │   │    │ gateway_unavailable → error UI (no AuthProvider)  │
│   │   │   │    │ config_error        → throw Error                 │
│   │   │   │    └──────────────────────────────────────────────────┘
│   │   │   │
│   │   │   │  Providers mounted (conditional):
│   │   │   │    AuthProvider initialUser={user|null}
│   │   │   │
│   │   │   │  Affects: /login, /setup ONLY
│   │   │   │  Risk: MEDIUM — auth gate, but only for auth pages
│   │   │   │
│   │   │   ├── login/
│   │   │   │   └── page.tsx .......................................... /login
│   │   │   │
│   │   │   └── setup/
│   │   │       └── page.tsx .......................................... /setup
│   │   │
│   │   └── (no other routes in this group)
│   │
│   ├── workspace/ ..................................................... WORKSPACE ROOT
│   │   │
│   │   ├── layout.tsx ................................................ WORKSPACE LAYOUT
│   │   │   │  File: src/app/workspace/layout.tsx
│   │   │   │  Type: Server Component (async, force-dynamic)
│   │   │   │
│   │   │   │  Auth logic:
│   │   │   │    getServerSideUser() → switch(AuthResult.tag)
│   │   │   │    ┌──────────────────────────────────────────────────┐
│   │   │   │    │ authenticated       → AuthProvider(user) +        │
│   │   │   │    │                       WorkspaceContent + render   │
│   │   │   │    │ needs_setup         → redirect("/setup")          │
│   │   │   │    │ system_setup_req    → redirect("/setup")          │
│   │   │   │    │ unauthenticated     → redirect("/login")          │
│   │   │   │    │ gateway_unavailable → error UI (no AuthProvider)  │
│   │   │   │    │ config_error        → throw Error                 │
│   │   │   │    └──────────────────────────────────────────────────┘
│   │   │   │
│   │   │   │  Providers mounted (when authenticated):
│   │   │   │    AuthProvider initialUser={result.user}
│   │   │   │      WorkspaceContent
│   │   │   │        {children}
│   │   │   │
│   │   │   │  Affects: ALL /workspace/* routes
│   │   │   │  Risk: HIGH — auth gate for entire workspace
│   │   │   │
│   │   │   ├── workspace-content.tsx ................................ SHELL (server)
│   │   │   │   │  File: src/app/workspace/workspace-content.tsx
│   │   │   │   │  Type: Server Component (async)
│   │   │   │   │  Note: NOT a layout.tsx but functions as one
│   │   │   │   │
│   │   │   │   │  Logic:
│   │   │   │   │    reads cookie("sidebar_state") → parseSidebarOpenCookie()
│   │   │   │   │
│   │   │   │   │  Providers mounted:
│   │   │   │   │    QueryClientProvider     ← @tanstack/react-query
│   │   │   │   │      SidebarProvider       ← src/components/ui/sidebar
│   │   │   │   │      │ defaultOpen={initialSidebarOpen}
│   │   │   │   │      ├── WorkspaceSidebar  ← sidebar (all /workspace/*)
│   │   │   │   │      └── SidebarInset      ← main content wrapper
│   │   │   │   │            {children}
│   │   │   │   │      CommandPalette         ← Cmd+K overlay
│   │   │   │   │      Toaster                ← sonner notifications
│   │   │   │   │
│   │   │   │   │  Affects: ALL /workspace/* routes
│   │   │   │   │  Risk: MEDIUM — provider order, sidebar state, shell UI
│   │   │   │   │
│   │   │   │   ├── page.tsx ........................................ /workspace
│   │   │   │   │     Server Component — redirect to /workspace/chats/new
│   │   │   │   │
│   │   │   │   ├── chats/
│   │   │   │   │   ├── page.tsx ..................................... /workspace/chats
│   │   │   │   │   │     Client Component — thread list with search
│   │   │   │   │   │     Inherits: SidebarProvider, SidebarInset
│   │   │   │   │   │
│   │   │   │   │   └── [thread_id]/
│   │   │   │   │       ├── layout.tsx ............................... CHAT LAYOUT
│   │   │   │   │       │   File: src/app/workspace/chats/[thread_id]/layout.tsx
│   │   │   │   │       │   Type: Server Component
│   │   │   │   │       │   Logic: generateStaticParams (static mode only)
│   │   │   │   │       │
│   │   │   │   │       │   Providers mounted:
│   │   │   │   │       │     ChatProviders  ← from ./providers.tsx
│   │   │   │   │       │       {children}
│   │   │   │   │       │
│   │   │   │   │       │   Affects: /workspace/chats/[thread_id] ONLY
│   │   │   │   │       │   Risk: MEDIUM — runtime provider mount
│   │   │   │   │       │
│   │   │   │   │       ├── providers.tsx ............................ CHAT PROVIDERS
│   │   │   │   │       │   File: src/app/workspace/chats/[thread_id]/providers.tsx
│   │   │   │   │       │   Type: Client Component
│   │   │   │   │       │
│   │   │   │   │       │   Providers mounted:
│   │   │   │   │       │     SubtasksProvider      ← src/core/tasks/context
│   │   │   │   │       │       ArtifactsProvider   ← src/.../artifacts/context
│   │   │   │   │       │         PromptInputProvider ← ai-elements/prompt-input
│   │   │   │   │       │           {children}
│   │   │   │   │       │
│   │   │   │   │       │   Risk: HIGH — runtime state providers
│   │   │   │   │       │
│   │   │   │   │       └── page.tsx ................................. /workspace/chats/[id]
│   │   │   │   │             Client Component — full chat UI
│   │   │   │   │             Inherits: all providers above
│   │   │   │   │
│   │   │   │   └── agents/
│   │   │   │       ├── page.tsx ..................................... /workspace/agents
│   │   │   │       │     Server Component — AgentGallery
│   │   │   │       │     Inherits: SidebarProvider, SidebarInset
│   │   │   │       │
│   │   │   │       ├── new/
│   │   │   │       │   └── page.tsx ................................. /workspace/agents/new
│   │   │   │       │         Client Component — agent creation wizard
│   │   │   │       │         Inherits: SidebarProvider, SidebarInset
│   │   │   │       │         Note: mounts own ThreadContext + ArtifactsProvider inline
│   │   │   │       │
│   │   │   │       └── [agent_name]/
│   │   │   │           └── chats/
│   │   │   │               └── [thread_id]/
│   │   │   │                   ├── layout.tsx ....................... AGENT CHAT LAYOUT
│   │   │   │                   │   File: src/app/workspace/agents/[agent_name]/
│   │   │   │                   │          chats/[thread_id]/layout.tsx
│   │   │   │                   │   Type: Client Component
│   │   │   │                   │
│   │   │   │                   │   Providers mounted:
│   │   │   │                   │     SubtasksProvider
│   │   │   │                   │       ArtifactsProvider
│   │   │   │                   │         PromptInputProvider
│   │   │   │                   │           {children}
│   │   │   │                   │
│   │   │   │                   │   Note: duplicates ChatProviders inline
│   │   │   │                   │         (no separate providers.tsx file)
│   │   │   │                   │   Risk: HIGH — runtime state providers
│   │   │   │                   │
│   │   │   │                   └── page.tsx ......................... /workspace/agents/[name]/chats/[id]
│   │   │   │                         Client Component — agent chat UI
│   │   │   │                         Inherits: all providers above
│   │   │   │
│   │   │   └── (no other routes — settings, memory etc are dialogs not routes)
│   │   │
│   │   └── (workspace layout ends)
│   │
│   ├── blog/ .......................................................... BLOG ROOT
│   │   │
│   │   ├── layout.tsx ................................................ BLOG LAYOUT
│   │   │   │  File: src/app/blog/layout.tsx
│   │   │   │  Type: Server Component (async)
│   │   │   │  Framework: Nextra (nextra-theme-docs)
│   │   │   │
│   │   │   │  Providers mounted:
│   │   │   │    Nextra <Layout>
│   │   │   │      navbar={<Header homeURL="/">}
│   │   │   │      pageMap={blogPageMap}
│   │   │   │      sidebar={{ defaultOpen: true }}
│   │   │   │      footer={<Footer>}
│   │   │   │        {children}
│   │   │   │
│   │   │   │  Affects: ALL /blog/* routes
│   │   │   │  Risk: LOW — Nextra-managed, separate sidebar system
│   │   │   │
│   │   │   ├── [[...mdxPath]]/
│   │   │   │   └── page.tsx .......................................... /blog, /blog/{slug}
│   │   │   │
│   │   │   ├── posts/
│   │   │   │   └── page.tsx .......................................... /blog/posts
│   │   │   │
│   │   │   └── tags/
│   │   │       └── [tag]/
│   │   │           └── page.tsx ...................................... /blog/tags/{tag}
│   │   │
│   │   └── (blog layout ends)
│   │
│   └── [lang]/ ........................................................ LANG ROOT
│       │  Params: lang ∈ {en, zh}
│       │
│       └── docs/
│           ├── layout.tsx ............................................ DOCS LAYOUT
│           │   │  File: src/app/[lang]/docs/layout.tsx
│           │   │  Type: Server Component (async)
│           │   │  Framework: Nextra (nextra-theme-docs)
│           │   │  i18n: [{ locale: "en", name: "English" },
│           │   │          { locale: "zh", name: "中文" }]
│           │   │
│           │   │  Providers mounted:
│           │   │    Nextra <Layout>
│           │   │      navbar={<Header locale={locale} homeURL="/">}
│           │   │      pageMap={docsPageMap}
│           │   │      i18n={[{en}, {zh}]}  ← language switcher
│           │   │      footer={<Footer>}
│           │   │        {children}
│           │   │
│           │   │  Affects: ALL /{lang}/docs/* routes
│           │   │  Risk: LOW — Nextra-managed, separate sidebar system
│           │   │
│           │   └── [[...mdxPath]]/
│           │       └── page.tsx ...................................... /{lang}/docs/...
│           │
│           └── (docs layout ends)
│
└── (root layout ends)
```

---

## 2. Layout Count & Stack Depths

```
ROUTE                          LAYOUT STACK (count)     PROVIDERS
───────────────────────────────────────────────────────────────────────────
/ (Landing)                    RootLayout (1)           Theme, I18n

/login                         RootLayout               Theme, I18n, Auth
                               └── (auth)Layout (2)

/setup                         RootLayout               Theme, I18n, Auth
                               └── (auth)Layout (2)

/workspace                     RootLayout               Theme, I18n, Auth, QueryClient,
                               └── WorkspaceLayout      Sidebar (+ WorkspaceSidebar)
                                   └── WorkspaceContent (3)

/workspace/chats               RootLayout               Theme, I18n, Auth, QueryClient,
                               └── WorkspaceLayout      Sidebar (+ WorkspaceSidebar)
                                   └── WorkspaceContent (3)

/workspace/chats/[id]          RootLayout               Theme, I18n, Auth, QueryClient,
                               └── WorkspaceLayout      Sidebar, Subtasks, Artifacts,
                                   └── WorkspaceContent  PromptInput (+ WorkspaceSidebar)
                                       └── ChatLayout
                                           └── ChatProviders (5)

/workspace/agents              RootLayout               Theme, I18n, Auth, QueryClient,
                               └── WorkspaceLayout      Sidebar (+ WorkspaceSidebar)
                                   └── WorkspaceContent (3)

/workspace/agents/new          RootLayout               Theme, I18n, Auth, QueryClient,
                               └── WorkspaceLayout      Sidebar (+ WorkspaceSidebar)
                                   └── WorkspaceContent (3)
                                   Note: page mounts own ThreadContext+Artifacts inline

/workspace/agents/[name]       RootLayout               Theme, I18n, Auth, QueryClient,
  /chats/[id]                  └── WorkspaceLayout      Sidebar, Subtasks, Artifacts,
                                   └── WorkspaceContent  PromptInput (+ WorkspaceSidebar)
                                       └── AgentChatLayout (5)

/blog, /blog/*                 RootLayout               Theme, I18n, Nextra Layout
                               └── BlogLayout (2)       (own sidebar system)

/{lang}/docs/*                 RootLayout               Theme, I18n, Nextra Layout
                               └── DocsLayout (2)       (own sidebar + i18n system)
```

---

## 3. Provider Mount Map (Where Each Provider Lives)

```
PROVIDER                     MOUNTED IN                 SCOPE               RISK
───────────────────────────────────────────────────────────────────────────────────
ThemeProvider                RootLayout                 ALL routes          Low
I18nProvider                 RootLayout                 ALL routes          Low
AuthProvider                 (auth)/layout.tsx          /login, /setup      Medium
AuthProvider                 workspace/layout.tsx       ALL /workspace/*    High
QueryClientProvider          workspace-content.tsx      ALL /workspace/*    Medium
SidebarProvider              workspace-content.tsx      ALL /workspace/*    Medium
  └── WorkspaceSidebar       workspace-content.tsx      ALL /workspace/*    Low
  └── SidebarInset           workspace-content.tsx      ALL /workspace/*    Low
CommandPalette               workspace-content.tsx      ALL /workspace/*    Low
Toaster                      workspace-content.tsx      ALL /workspace/*    Low
SubtasksProvider             ChatProviders              chats/[id]          High
                             AgentChatLayout            agents/[name]/chats/[id]
ArtifactsProvider            ChatProviders              chats/[id]          High
                             AgentChatLayout            agents/[name]/chats/[id]
                             (inline in agents/new/page.tsx)
PromptInputProvider          ChatProviders              chats/[id]          Medium
                             AgentChatLayout            agents/[name]/chats/[id]
ThreadContext.Provider       chat page.tsx              chats/[id]          CRITICAL
                             agent chat page.tsx        agents/[name]/chats/[id]
                             agents/new page.tsx        agents/new
```

---

## 4. Auth Provider Mount Positions

```
┌──────────────────────────────────────────────────────────────────────────┐
│                    AuthProvider MOUNT LOCATIONS                           │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Position 1: (auth)/layout.tsx                                          │
│    Mounts when: needs_setup, system_setup_required, unauthenticated     │
│    Does NOT mount when: authenticated (redirects away)                  │
│    User prop: result.user (for needs_setup) or null (for unauth)        │
│    Purpose: Client-side auth state on login/setup pages                 │
│                                                                          │
│  Position 2: workspace/layout.tsx                                        │
│    Mounts when: authenticated ONLY                                       │
│    User prop: result.user (always non-null)                             │
│    Purpose: Client-side auth state for logout(), refreshUser()          │
│                                                                          │
│  NOT MOUNTED on:                                                         │
│    / (Landing)        — no auth needed, public page                     │
│    /blog/*            — public content, no auth                         │
│    /{lang}/docs/*     — public docs, no auth                            │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Sidebar Mount Position

```
┌──────────────────────────────────────────────────────────────────────────┐
│                    SIDEBAR MOUNT LOCATION                                 │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  WorkspaceSidebar is mounted ONCE in workspace-content.tsx               │
│                                                                          │
│  Mount path:                                                             │
│    src/app/workspace/workspace-content.tsx                               │
│      SidebarProvider (cookie-based state)                                │
│        WorkspaceSidebar ← ALWAYS renders for /workspace/*               │
│        SidebarInset ← main content wraps all workspace pages            │
│                                                                          │
│  Result: All /workspace/* pages share the SAME sidebar instance          │
│          No remounting when navigating between workspace routes          │
│          Sidebar state persists across workspace navigation              │
│                                                                          │
│  Separate sidebar systems:                                               │
│    /blog          → Nextra sidebar (pageMap-based, MDX)                 │
│    /{lang}/docs   → Nextra sidebar (pageMap-based, MDX, i18n)           │
│    /, /login, /setup → NO sidebar                                       │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 6. Route Group Layout — (auth) Explained

```
ROUTE GROUP: (auth)
───────────────────────────────────────────────────────────────────────────
  - Syntax: parentheses in folder name → (auth)
  - Effect: layout.tsx inside applies to child routes
  - URL: NO segment added — /login NOT /auth/login
  - Purpose: Group auth pages under shared layout without URL prefix

Before (without route group):
  /auth/login     ← /auth/ appears in URL
  /auth/setup

After (with route group):
  /login          ← clean URLs
  /setup          ← (auth)/layout.tsx still applies

Other route groups in project: NONE
Only route group is (auth).
```

---

## 7. Layout Inheritance Table

```
                        RootLayout  (auth)Layout  WorkspaceLayout  ChatLayout  BlogLayout  DocsLayout
                        ──────────  ────────────  ───────────────  ──────────  ──────────  ──────────
/                           ✓            ✗               ✗              ✗           ✗           ✗
/login                      ✓            ✓               ✗              ✗           ✗           ✗
/setup                      ✓            ✓               ✗              ✗           ✗           ✗
/workspace                  ✓            ✗               ✓              ✗           ✗           ✗
/workspace/chats            ✓            ✗               ✓              ✗           ✗           ✗
/workspace/chats/[id]       ✓            ✗               ✓              ✓           ✗           ✗
/workspace/agents           ✓            ✗               ✓              ✗           ✗           ✗
/workspace/agents/new       ✓            ✗               ✓              ✗           ✗           ✗
/workspace/agents/          ✓            ✗               ✓              ✓*          ✗           ✗
  [name]/chats/[id]
/blog                        ✓            ✗               ✗              ✗           ✓           ✗
/blog/posts                  ✓            ✗               ✗              ✗           ✓           ✗
/blog/tags/[tag]             ✓            ✗               ✗              ✗           ✓           ✗
/en/docs/...                 ✓            ✗               ✗              ✗           ✗           ✓
/zh/docs/...                 ✓            ✗               ✗              ✗           ✗           ✓

* AgentChatLayout (not ChatLayout) — separate file, same providers
```

---

## 8. Layout File Inventory

| File | Lines | Type | Key Imports | dynamic |
|------|-------|------|-------------|---------|
| `src/app/layout.tsx` | 28 | Server | ThemeProvider, I18nProvider | — |
| `src/app/(auth)/layout.tsx` | 46 | Server | AuthProvider, getServerSideUser, assertNever | force-dynamic |
| `src/app/workspace/layout.tsx` | 62 | Server | AuthProvider, getServerSideUser, assertNever, WorkspaceContent | force-dynamic |
| `src/app/workspace/workspace-content.tsx` | 35 | Server | QueryClientProvider, SidebarProvider, WorkspaceSidebar, SidebarInset, CommandPalette, Toaster, cookies | — |
| `src/app/workspace/chats/[thread_id]/layout.tsx` | 19 | Server | ChatProviders, isStaticWebsiteOnly | — |
| `src/app/workspace/chats/[thread_id]/providers.tsx` | 15 | Client | SubtasksProvider, ArtifactsProvider, PromptInputProvider | — |
| `src/app/workspace/agents/[agent_name]/chats/[thread_id]/layout.tsx` | 19 | Client | SubtasksProvider, ArtifactsProvider, PromptInputProvider | — |
| `src/app/blog/layout.tsx` | 22 | Server | Nextra Layout, Header, Footer, getBlogIndexData | — |
| `src/app/[lang]/docs/layout.tsx` | 51 | Server | Nextra Layout, Header, Footer, getPageMap, i18n | — |

---

## 9. Duplicated Provider Pattern

```
ChatProviders (chats/[thread_id]/providers.tsx):
  SubtasksProvider → ArtifactsProvider → PromptInputProvider → {children}

AgentChatLayout (agents/[agent_name]/chats/[thread_id]/layout.tsx):
  SubtasksProvider → ArtifactsProvider → PromptInputProvider → {children}

SAME 3 providers, same order, DUPLICATED in two files.
AgentChatLayout does NOT import ChatProviders — it re-implements inline.

agents/new/page.tsx:
  Mounts ArtifactsProvider + ThreadContext.Provider INLINE inside the page
  (no separate layout file)

This is a DRY violation. If adding a fourth provider, must update 3+ places.
```

---

## 10. Safety Classification

### SAFE TO MODIFY

| File | Why |
|------|-----|
| `src/app/layout.tsx` | Only Theme + I18n. Metadata, lang attribute — safe to adjust |
| `src/app/blog/layout.tsx` | Nextra config — navbar, footer, sidebar toggle |
| `src/app/[lang]/docs/layout.tsx` | Nextra config — i18n list, navbar, footer |
| `src/app/workspace/chats/[thread_id]/layout.tsx` | Thin wrapper — just mounts ChatProviders |

### MODIFY WITH CAUTION

| File | Why |
|------|-----|
| `src/app/(auth)/layout.tsx` | Auth gate — changing redirect logic or AuthResult handling affects login flow |
| `src/app/workspace/workspace-content.tsx` | Provider mount order matters. Adding/removing providers affects all workspace routes |
| `src/app/workspace/chats/[thread_id]/providers.tsx` | Runtime provider order. Already duplicated in AgentChatLayout |

### AVOID MODIFYING

| File | Why |
|------|-----|
| `src/app/workspace/layout.tsx` | Primary auth gate for application. `force-dynamic`, exhaustive switch on AuthResult. A mistake here exposes the entire workspace |

---

## 11. Key Findings

**3 layout layers for workspace chat pages:**
RootLayout → WorkspaceLayout → ChatLayout (or AgentChatLayout). Plus WorkspaceContent acting as a 4th pseudo-layout layer.

**AuthProvider mounted in TWO places, but never simultaneously:**
— `(auth)/layout.tsx` for unauthenticated users on login/setup pages
— `workspace/layout.tsx` for authenticated users on workspace pages
Each route gets exactly one AuthProvider instance.

**Sidebar lives in workspace-content.tsx, not in a layout.tsx:**
WorkspaceContent is imported and rendered by workspace/layout.tsx. It's not an App Router layout file — it's a regular component that happens to wrap children. This means it's not affected by layout nesting rules.

**No App Router layout.tsx for agents/new or agents/[name]/chats/[id]:**
The agents/new page self-mounts its providers inline. The agents/[name]/chats/[id] has its own layout.tsx but it's a Client Component (not Server like the others), which is unusual.

**Blog and Docs use Nextra Layout, not custom layouts:**
Both are fully managed by Nextra's `<Layout>` component — separate sidebar, navbar, footer, and page map systems. No interaction with workspace providers.

**force-dynamic on auth layouts prevents caching:**
Both `(auth)/layout.tsx` and `workspace/layout.tsx` export `dynamic = "force-dynamic"`. This ensures `getServerSideUser()` runs on every request — no stale auth state.

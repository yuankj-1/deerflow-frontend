# SIDEBAR_MAP.md — DeerFlow Frontend (frontend-yuan)

Generated: 2026-05-29

---

## 1. Architecture Overview

```
┌──────────────────────────────────────────────────────────────────────────┐
│                         SIDEBAR ARCHITECTURE                              │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  src/app/workspace/workspace-content.tsx                                 │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │  QueryClientProvider                                               │ │
│  │  ┌──────────────────────────────────────────────────────────────┐  │ │
│  │  │  SidebarProvider  ← state owner (open/collapsed)             │  │ │
│  │  │  ┌──────────────────────┬─────────────────────────────┐     │  │ │
│  │  │  │  WorkspaceSidebar    │  SidebarInset               │     │  │ │
│  │  │  │  ┌────────────────┐  │  ┌───────────────────────┐  │     │  │ │
│  │  │  │  │ SidebarHeader  │  │  │ {children}            │  │     │  │ │
│  │  │  │  │  WorkspaceHdr  │  │  │ (chat pages, agents,  │  │     │  │ │
│  │  │  │  │  NewChat Btn   │  │  │  settings...)         │  │     │  │ │
│  │  │  │  ├────────────────┤  │  └───────────────────────┘  │     │  │ │
│  │  │  │  │ SidebarContent │  │                             │     │  │ │
│  │  │  │  │  NavChatList   │  │                             │     │  │ │
│  │  │  │  │  RecentChats   │  │                             │     │  │ │
│  │  │  │  ├────────────────┤  │                             │     │  │ │
│  │  │  │  │ SidebarFooter  │  │                             │     │  │ │
│  │  │  │  │  NavMenu       │  │                             │     │  │ │
│  │  │  │  ├────────────────┤  │                             │     │  │ │
│  │  │  │  │ SidebarRail    │  │                             │     │  │ │
│  │  │  │  └────────────────┘  │                             │     │  │ │
│  │  │  └──────────────────────┴─────────────────────────────┘     │  │ │
│  │  └──────────────────────────────────────────────────────────────┘  │ │
│  │  CommandPalette  (Cmd+K → open)                                    │ │
│  │  Toaster                                                           │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│                                                                          │
│  MOUNTED AT: src/app/workspace/workspace-content.tsx (server component) │
│  ONLY for /workspace/* routes                                           │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Two-Layer Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│  LAYER 1: shadcn/ui Sidebar Primitives                          │
│  src/components/ui/sidebar.tsx                                   │
│  ─────────────────────────────────────────────────────────────── │
│  Auto-generated, ESLint-ignored, DO NOT EDIT                     │
│                                                                  │
│  Exports:                                                        │
│    SidebarProvider    ← Context + state machine                  │
│    Sidebar            ← Container (desktop/mobile variants)      │
│    SidebarTrigger     ← Toggle button (PanelLeftClose/Open icon) │
│    SidebarHeader      ← Header slot                              │
│    SidebarContent     ← Scrollable body slot                     │
│    SidebarFooter      ← Footer slot                              │
│    SidebarGroup       ← Section group                            │
│    SidebarGroupLabel  ← Section label (hidden in icon mode)      │
│    SidebarGroupContent← Section content                          │
│    SidebarMenu        ← <ul> menu list                           │
│    SidebarMenuItem    ← <li> menu item                           │
│    SidebarMenuButton  ← Button/link with active state            │
│    SidebarMenuAction  ← Action button (hover reveal)             │
│    SidebarRail        ← Edge handle for drag-like toggle         │
│    SidebarInset       ← Main content area wrapper                │
│    SidebarInput       ← Styled input                             │
│    SidebarSeparator   ← Styled separator                         │
│    useSidebar()       ← Hook to consume context                  │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│  LAYER 2: Workspace Sidebar Composition                          │
│  src/components/workspace/workspace-sidebar.tsx                  │
│  ─────────────────────────────────────────────────────────────── │
│  Custom composition of primitives, CAN EDIT SAFELY               │
│                                                                  │
│  Composed from:                                                  │
│    WorkspaceHeader        ← Logo + New Chat button               │
│    WorkspaceNavChatList   ← Chats / Agents nav links             │
│    RecentChatList         ← Recent threads with context menu     │
│    WorkspaceNavMenu       ← Settings gear + dropdown menu        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Component Tree (Full)

```
WorkspaceContent ............................... src/app/workspace/workspace-content.tsx
│
├── QueryClientProvider
│
├── SidebarProvider ............................ src/components/ui/sidebar.tsx
│   │  defaultOpen = cookie("sidebar_state")
│   │  state = "expanded" | "collapsed"
│   │  keyboard shortcut: Ctrl/Cmd + B
│   │
│   ├── WorkspaceSidebar ....................... src/components/workspace/workspace-sidebar.tsx
│   │   │  variant="sidebar", collapsible="icon"
│   │   │
│   │   ├── SidebarHeader ...................... shadcn/ui
│   │   │   └── WorkspaceHeader ................ src/components/workspace/workspace-header.tsx
│   │   │       ├── Logo ("DF" collapsed, "DeerFlow" expanded)
│   │   │       ├── SidebarTrigger ............. shadcn/ui (toggle button)
│   │   │       └── SidebarMenu
│   │   │           └── "New Chat" link → /workspace/chats/new
│   │   │
│   │   ├── SidebarContent ..................... shadcn/ui
│   │   │   ├── WorkspaceNavChatList ............ src/components/workspace/workspace-nav-chat-list.tsx
│   │   │   │   ├── "Chats" link → /workspace/chats
│   │   │   │   └── "Agents" link → /workspace/agents
│   │   │   │
│   │   │   └── RecentChatList ................. src/components/workspace/recent-chat-list.tsx
│   │   │       │  (only rendered when isSidebarOpen)
│   │   │       │
│   │   │       ├── Thread links (sorted by updated_at)
│   │   │       ├── Context menu per thread:
│   │   │       │   ├── Rename (dialog)
│   │   │       │   ├── Share (clipboard)
│   │   │       │   ├── Export (Markdown / JSON)
│   │   │       │   └── Delete
│   │   │       └── Rename Dialog
│   │   │
│   │   ├── SidebarFooter ...................... shadcn/ui
│   │   │   └── WorkspaceNavMenu ............... src/components/workspace/workspace-nav-menu.tsx
│   │   │       ├── Settings gear icon
│   │   │       └── DropdownMenu
│   │   │           ├── Settings → opens SettingsDialog
│   │   │           ├── Separator
│   │   │           ├── Official Website (external)
│   │   │           ├── GitHub (external)
│   │   │           ├── Separator
│   │   │           ├── Report Issue (external)
│   │   │           ├── Contact Us (mailto)
│   │   │           ├── Separator
│   │   │           └── About → opens SettingsDialog (about tab)
│   │   │
│   │   └── SidebarRail ........................ shadcn/ui (edge toggle)
│   │
│   └── SidebarInset ........................... shadcn/ui (main content area)
│       └── {children} ......................... page content from App Router
│
├── CommandPalette ............................. src/components/workspace/command-palette.tsx
│   └── Keyboard shortcuts display:
│       ├── Cmd/Ctrl + K → Open command palette
│       ├── Cmd/Ctrl + B → Toggle sidebar
│       └── Cmd/Ctrl + Shift + N → New chat
│
└── Toaster .................................... sonner (toast notifications)
```

---

## 4. State Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          STATE FLOW DIAGRAM                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  [Cookie] sidebar_state = "true" | "false"                              │
│       │                                                                 │
│       ▼                                                                 │
│  workspace-content.tsx (server component)                               │
│       │  reads cookie via next/headers cookies()                        │
│       │  parseSidebarOpenCookie(value) → boolean | undefined            │
│       │                                                                 │
│       ▼                                                                 │
│  SidebarProvider defaultOpen={initialSidebarOpen}                       │
│       │                                                                 │
│       │  ┌─────────────────────────────────────────────────────────┐    │
│       │  │  Internal State:                                        │    │
│       │  │    open: boolean  (controlled or uncontrolled)          │    │
│       │  │    openMobile: boolean  (Sheet open/close)              │    │
│       │  │    isMobile: boolean  (useIsMobile hook)                │    │
│       │  │                                                         │    │
│       │  │  Derived:                                               │    │
│       │  │    state: "expanded" | "collapsed"  (open ? E : C)     │    │
│       │  │                                                         │    │
│       │  │  Actions:                                               │    │
│       │  │    setOpen(boolean)  → updates state + writes cookie   │    │
│       │  │    toggleSidebar()   → isMobile ? toggle sheet :        │    │
│       │  │                          setOpen(!open)                 │    │
│       │  └─────────────────────────────────────────────────────────┘    │
│       │                                                                 │
│       │  SidebarContext.Provider                                         │
│       │       │                                                         │
│       ├───────┼─────────────────────────────────────────────┐           │
│       │       │                                             │           │
│       ▼       ▼                                             ▼           │
│  Workspace   SidebarTrigger    SidebarRail    (any child     │           │
│  Sidebar     (toggle button)   (edge handle)   calling        │           │
│  uses        uses              uses            useSidebar())  │           │
│  useSidebar  useSidebar        useSidebar                     │           │
│                                                               │           │
│  Consumers of useSidebar():                                    │           │
│    • workspace-sidebar.tsx     → { open } for conditional     │           │
│    • workspace-header.tsx      → { state } for logo/collapse  │           │
│    • workspace-nav-menu.tsx    → { open } for icon/text       │           │
│    • artifacts/context.tsx     → { setOpen } auto-collapse    │           │
│    • command-palette.tsx       → keyboard shortcut display     │           │
│                                                                           │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Collapsible Implementation

### 5a. Mode: `collapsible="icon"` (THE ONLY MODE USED)

```
WorkspaceSidebar sets: <Sidebar collapsible="icon" variant="sidebar">

Desktop behavior:
  ┌─────────────┐              ┌──────┐
  │ DeerFlow    │    toggle    │  DF  │
  │ ─────────── │  ────────►  │ ──── │
  │ □ New Chat  │              │  □   │
  │ Chats       │              │  💬  │
  │ Agents      │              │  🤖  │
  │ ─────────── │              │      │
  │ Thread 1    │              │      │
  │ Thread 2    │              │      │
  │ ─────────── │              │  ⚙   │
  │ Settings…   │              │      │
  └─────────────┘              └──────┘
     16rem (256px)              3rem (48px)

  Width: --sidebar-width (16rem)
  Icon width: --sidebar-width-icon (3rem)
  Transition: duration-200 ease-linear

Mobile behavior:
  Sidebar hidden by default (isMobile check)
  Uses Sheet (drawer overlay) instead
  Width: --sidebar-width-mobile (18rem)
```

### 5b. CSS Data Attributes (on group/sidebar-wrapper)

```
[data-state="expanded"]  or  [data-state="collapsed"]
[data-collapsible="icon"]  (only present when collapsed)
```

These are used by child components via Tailwind `group-data-[...]:` modifiers:

| Tailwind Class | Effect |
|----------------|--------|
| `group-data-[collapsible=icon]:w-(--sidebar-width-icon)` | Shrink sidebar gap to icon width |
| `group-data-[collapsible=icon]:size-8!` | Shrink menu buttons to 2rem square |
| `group-data-[collapsible=icon]:p-2!` | Reduce menu button padding |
| `group-data-[collapsible=icon]:-mt-8` | Hide group labels (shift up) |
| `group-data-[collapsible=icon]:opacity-0` | Hide group labels and group content |
| `group-data-[collapsible=icon]:overflow-hidden` | Hide overflow in sidebar content |
| `group-data-[collapsible=icon]:hidden` | Hide menu actions, badges, sub-menus |

### 5c. Cookie Persistence

```
SidebarProvider.setOpen():
  1. Update React state (_setOpen or setOpenProp)
  2. Write cookie: sidebar_state = "true" | "false"
     path: /
     max-age: 604800 (7 days)

Initial load:
  workspace-content.tsx (server) reads cookie → parseSidebarOpenCookie()
  → SidebarProvider defaultOpen={true | false | undefined}
    undefined → falls back to SidebarProvider's default: true (open)

Cookie name: "sidebar_state"
Constants in sidebar.tsx:
  SIDEBAR_COOKIE_NAME = "sidebar_state"
  SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7  (7 days)
```

---

## 6. Navigation Structure

```
Sidebar Navigation Tree:
│
├── [HEADER] WorkspaceHeader
│   ├── Logo (DeerFlow or DF)
│   ├── SidebarTrigger (toggle)
│   └── New Chat → /workspace/chats/new
│
├── [CONTENT - Primary Nav] WorkspaceNavChatList
│   ├── Chats    → /workspace/chats       (active when pathname === "/workspace/chats")
│   └── Agents   → /workspace/agents      (active when pathname.startsWith("/workspace/agents"))
│
├── [CONTENT - Recent Threads] RecentChatList
│   │  (sorted by updated_at, from useThreads() hook)
│   │  (hidden when sidebar collapsed: conditional render on isSidebarOpen)
│   │
│   └── Thread items:
│       ├── Link → /workspace/chats/{thread_id}
│       └── Context Menu (hover):
│           ├── Rename → dialog
│           ├── Share → copy link to clipboard
│           ├── Export → Markdown/JSON download
│           └── Delete → delete + navigate to next thread
│
└── [FOOTER] WorkspaceNavMenu
    └── Settings dropdown:
        ├── Settings → SettingsDialog (appearance tab)
        ├── Official Website → https://deerflow.tech/
        ├── GitHub → https://github.com/bytedance/deer-flow
        ├── Report Issue → GitHub issues
        ├── Contact Us → mailto:support@deerflow.tech
        └── About → SettingsDialog (about tab)
```

---

## 7. Consumers of useSidebar()

| File | Members Used | Purpose |
|------|-------------|---------|
| `workspace-sidebar.tsx` | `{ open }` | Conditional render of RecentChatList (only when expanded) |
| `workspace-header.tsx` | `{ state }` | Switch between "DF" logo (collapsed) and "DeerFlow" header (expanded) |
| `workspace-nav-menu.tsx` | `{ open }` | Switch between icon-only (collapsed) and text+icon (expanded) |
| `artifacts/context.tsx` | `{ setOpen }` | Auto-collapse sidebar when user selects an artifact (saves screen space) |
| `command-palette.tsx` | (text only) | Displays "Cmd+B" shortcut label for toggle sidebar |
| `sidebar.tsx` (internal) | all context | Sidebar, SidebarTrigger, SidebarMenuButton, SidebarRail, etc. |

**Artifact auto-collapse detail** (`artifacts/context.tsx:42-48`):
```
When user selects an artifact:
  → setSidebarOpen(false)
  → Sidebar collapses to icon mode
  → Gives artifact viewing area full screen width
  → Only in non-static mode (skipped for STATIC_WEBSITE_ONLY)
```

---

## 8. SidebarProvider — Full API

```typescript
// src/components/ui/sidebar.tsx

interface SidebarContextProps {
  state:      "expanded" | "collapsed";  // derived from open
  open:       boolean;                    // is sidebar expanded?
  setOpen:    (open: boolean) => void;    // set + persist cookie
  openMobile: boolean;                    // mobile sheet open?
  setOpenMobile: (open: boolean) => void;
  isMobile:   boolean;                    // from useIsMobile()
  toggleSidebar: () => void;              // mobile: toggle sheet | desktop: toggle open
}

// Provider Props
interface SidebarProviderProps {
  defaultOpen?: boolean;     // initial state (from cookie)
  open?: boolean;            // controlled mode
  onOpenChange?: (open: boolean) => void;  // controlled mode callback
}

// Constants
SIDEBAR_COOKIE_NAME = "sidebar_state"
SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7  // 7 days
SIDEBAR_WIDTH = "16rem"                     // expanded width
SIDEBAR_WIDTH_ICON = "3rem"                // collapsed width
SIDEBAR_WIDTH_MOBILE = "18rem"             // mobile sheet width
SIDEBAR_KEYBOARD_SHORTCUT = "b"            // Ctrl/Cmd + B
```

---

## 9. Mount Location & Scope

```
App Router                           Sidebar Active?
─────────────────────────────────────────────────────
/                                    NO — Landing page, no sidebar mounted
/login                               NO — Auth page, no sidebar mounted  
/setup                               NO — Auth page, no sidebar mounted
/blog/*                              NO — Nextra blog, own sidebar system
/[lang]/docs/*                       NO — Nextra docs, own sidebar system
/workspace                           YES — redirects to /chats/new
/workspace/chats                     YES
/workspace/chats/[thread_id]         YES
/workspace/agents                    YES
/workspace/agents/new                YES
/workspace/agents/[name]/chats/[id]  YES
```

**Sidebar only exists under `/workspace/*` — mounted once in `workspace/layout.tsx` → `WorkspaceContent`.**

---

## 10. Blog/Docs Sidebar (Separate System)

```
Blog sidebar:  blog/layout.tsx → Nextra <Layout sidebar={{ defaultOpen: true }}>
Docs sidebar:  [lang]/docs/layout.tsx → Nextra <Layout> with i18n

These use Nextra's built-in sidebar (pageMap-based, MDX-aware).
Completely independent from workspace sidebar.
Not covered by SidebarProvider.
```

---

## 11. Safety Classification

### SAFE TO MODIFY (UI composition layer)

| File | Risk | Notes |
|------|------|-------|
| `workspace-sidebar.tsx` | **Low** | Pure composition — reorder sections, add/remove menu items |
| `workspace-header.tsx` | **Low** | Logo, "New Chat" button — visual only |
| `workspace-nav-menu.tsx` | **Low** | Settings dropdown menu items — add/remove links |
| `workspace-nav-chat-list.tsx` | **Low** | Two nav links — add new nav items here |
| `recent-chat-list.tsx` | **Medium** | Depends on `useThreads()`, `useDeleteThread()`, `useRenameThread()` — thread CRUD hooks |

### MODERATE RISK (depends on runtime state)

| File | Risk | Notes |
|------|------|-------|
| `workspace-content.tsx` | **Medium** | Mounts SidebarProvider + QueryClientProvider + Toaster. Change provider order breaks runtime |
| `command-palette.tsx` | **Medium** | Uses Cmd+K overlay, sidebar shortcuts display only |

### DO NOT MODIFY (core system)

| File | Risk | Notes |
|------|------|-------|
| `ui/sidebar.tsx` | **DO NOT EDIT** | shadcn/ui generated — ESLint-ignored. State machine, cookie persistence, CSS variables, mobile detection, keyboard shortcuts, Tooltip provider. Any edit risks breaking all sidebar behavior |
| `artifacts/context.tsx` | **HIGH** | Auto-collapse sidebar on artifact select — depends on sidebar state. Part of artifact runtime |

---

## 12. State Ownership Summary

```
┌──────────────────────────────────────────────────────────────────┐
│                    STATE OWNERSHIP                                │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Sidebar Open/Closed State:                                      │
│    OWNER:  SidebarProvider (in workspace-content.tsx)            │
│    SOURCE: cookie "sidebar_state" → parseSidebarOpenCookie()     │
│    PERSIST: document.cookie on every setOpen()                   │
│    SCOPE:   all /workspace/* routes (single mount, no remount)   │
│                                                                  │
│  Thread List (RecentChatList):                                   │
│    OWNER:  useThreads() hook (TanStack Query)                    │
│    SCOPE:  global cache, shared with chat pages                  │
│                                                                  │
│  Active Route Highlighting:                                      │
│    SOURCE: usePathname() from next/navigation                    │
│    SCOPE:  client-side, per-navigation                           │
│                                                                  │
│  Settings Dialog Open/Close:                                     │
│    OWNER:  WorkspaceNavMenu local state                          │
│    SCOPE:  only within WorkspaceNavMenu component                │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## 13. Key Findings

### Current sidebar is "always icon-collapsible"

`<Sidebar collapsible="icon" variant="sidebar">` means:
- Desktop: sidebar shrinks to 3rem icon strip when closed
- Desktop: menu buttons become icon squares, labels hidden via CSS
- Mobile: sidebar becomes a Sheet (slide-over drawer)
- "Rail" (edge handle) always present for toggle

### RecentChatList conditionally rendered

`workspace-sidebar.tsx:29`: `{isSidebarOpen && <RecentChatList />}` means the entire recent threads section is REMOVED from DOM when collapsed, not just hidden. This is intentional — saves fetching thread data when sidebar is closed.

### Artifact auto-collapse side effect

Selecting an artifact in the chat view automatically collapses the sidebar (`artifacts/context.tsx:48`). This is a cross-cutting concern — artifact system directly controls sidebar state.

### No persistent sidebar items across routes

The sidebar is the same for all `/workspace/*` routes. There's no route-specific sidebar content — the same WorkspaceSidebar renders regardless of which workspace child route is active.

### Keyboard shortcuts

- `Ctrl/Cmd + B` — Toggle sidebar (handled by SidebarProvider effect)
- `Ctrl/Cmd + K` — Open command palette (displays shortcut reference)
- `Ctrl/Cmd + Shift + N` — New chat

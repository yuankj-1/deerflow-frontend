# AUTH_FLOW_MAP.md — DeerFlow Frontend (frontend-yuan)

Generated: 2026-05-29

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        AUTH ARCHITECTURE                             │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│   ┌──────────────────────┐                                          │
│   │   Backend Gateway     │  http://127.0.0.1:8001                  │
│   │                       │                                          │
│   │  POST /api/v1/auth/login/local                                   │
│   │  POST /api/v1/auth/register                                      │
│   │  POST /api/v1/auth/logout                                        │
│   │  GET  /api/v1/auth/me                                            │
│   │  GET  /api/v1/auth/setup-status                                  │
│   │  POST /api/v1/auth/initialize                                    │
│   │  POST /api/v1/auth/change-password                               │
│   └──────────┬───────────┘                                          │
│              │                                                       │
│     ┌────────┴────────┐                                             │
│     │  access_token    │  HttpOnly cookie (set by backend)           │
│     │  csrf_token      │  JS-readable cookie (set by backend)       │
│     └────────┴────────┘                                             │
│              │                                                       │
│              ▼                                                       │
│   ┌──────────────────────┐                                          │
│   │   Next.js Frontend   │                                          │
│   │                       │                                          │
│   │  Server Side:         │  Client Side:                            │
│   │  ┌───────────────┐   │  ┌───────────────┐                       │
│   │  │ getServerSide  │   │  │ AuthProvider   │                       │
│   │  │ User()         │   │  │ (Context)      │                       │
│   │  │                │   │  │                │                       │
│   │  │ reads cookie   │   │  │ holds User     │                       │
│   │  │ calls /auth/me │   │  │ logout()       │                       │
│   │  │ returns Auth   │   │  │ refreshUser()  │                       │
│   │  │ Result         │   │  │ useAuth()      │                       │
│   │  └───────────────┘   │  │ useRequireAuth()│                       │
│   │                      │  └───────────────┘                       │
│   │  Layouts:            │  Consumers:                               │
│   │  (auth)/layout.tsx   │  login/page.tsx                           │
│   │  workspace/layout.tsx│  setup/page.tsx                           │
│   │                      │  account-settings-page.tsx                │
│   └──────────────────────┘                                          │
│                                                                     │
│   ★ NO middleware.ts — auth gating is 100% layout-based             │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 2. Core Files

| File | Role | Runtime |
|------|------|---------|
| `src/core/auth/types.ts` | `User` schema, `AuthResult` tagged union, `buildLoginUrl()`, `parseAuthError()` | Both |
| `src/core/auth/server.ts` | `getServerSideUser()` — reads cookie, calls backend `/auth/me` | Server |
| `src/core/auth/AuthProvider.tsx` | `AuthProvider`, `useAuth()`, `useRequireAuth()` — client context | Client |
| `src/core/auth/gateway-config.ts` | Gateway URL config (env-based) | Server |
| `src/core/auth/static-user.ts` | Static demo user for `STATIC_WEBSITE_ONLY` mode | Server |
| `src/core/auth/proxy-policy.ts` | Proxy rules (allowed paths, CSRF cookie name, stripped headers) | Both |
| `src/core/api/fetcher.ts` | Centralized fetch with auto-CSRF and 401→login redirect | Client |
| `src/core/static-mode.ts` | `isStaticWebsiteOnly()` flag check | Both |
| `src/app/(auth)/layout.tsx` | Auth gate for `/login`, `/setup` pages | Server |
| `src/app/workspace/layout.tsx` | Auth gate for `/workspace/*` pages | Server |
| `src/app/(auth)/login/page.tsx` | Login/Register form | Client |
| `src/app/(auth)/setup/page.tsx` | Admin initialization / password change | Client |

---

## 3. AuthResult Tagged Union (Single Source of Truth)

```typescript
// src/core/auth/types.ts

type AuthResult =
  | { tag: "authenticated";          user: User }      // Normal auth
  | { tag: "needs_setup";            user: User }      // Has cookie, needs password change
  | { tag: "system_setup_required"                    } // No users exist yet
  | { tag: "unauthenticated"                           } // No valid cookie
  | { tag: "gateway_unavailable"                       } // Backend down/timeout
  | { tag: "config_error";           message: string  } // Misconfiguration
```

---

## 4. getServerSideUser() — The Server-Side Auth Check

```
src/core/auth/server.ts :: getServerSideUser()

Input:  (none — reads cookies() from next/headers)
Output: AuthResult (tagged union)

Flow:
┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│  1. STATIC_WEBSITE_ONLY? ──yes──► { tag: "authenticated",        │
│                                        user: STATIC_WEBSITE_USER }│
│                                                                  │
│  2. DEER_FLOW_AUTH_DISABLED=1? ──yes──► { tag: "authenticated",  │
│                                          user: e2e-test-user }    │
│                                                                  │
│  3. Read "access_token" cookie from request                       │
│     │                                                            │
│     ├── Cookie EXISTS ──► GET {gateway}/api/v1/auth/me           │
│     │                      │                                     │
│     │                      ├── 200 + needs_setup=true            │
│     │                      │   → { tag: "needs_setup", user }    │
│     │                      ├── 200 + needs_setup=false           │
│     │                      │   → { tag: "authenticated", user }  │
│     │                      ├── 401/403                           │
│     │                      │   → { tag: "unauthenticated" }      │
│     │                      └── error/timeout                     │
│     │                          → { tag: "gateway_unavailable" }  │
│     │                                                            │
│     └── Cookie MISSING ──► GET {gateway}/api/v1/auth/setup-status│
│                            │                                     │
│                            ├── needs_setup=true                  │
│                            │   → { tag: "system_setup_required" }│
│                            ├── needs_setup=false                 │
│                            │   → { tag: "unauthenticated" }      │
│                            └── error/timeout                     │
│                                → { tag: "unauthenticated" }      │
│                                                                  │
│  Timeout: 5 seconds (SSR_AUTH_TIMEOUT_MS)                        │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

**Called from 2 locations:**

| File | Line | Context |
|------|------|---------|
| `src/app/(auth)/layout.tsx` | 16 | Auth gate for login/setup pages |
| `src/app/workspace/layout.tsx` | 15 | Auth gate for all workspace routes |

---

## 5. AuthProvider — Client-Side Context

```
src/core/auth/AuthProvider.tsx :: AuthProvider

Props:
  initialUser: User | null   ← from server-side getServerSideUser()

State:
  user: User | null          ← starts as initialUser (no flicker)
  isLoading: boolean

Provides:
  ┌─────────────────────────────────────────────────────────────────┐
  │  AuthContext                                                    │
  │                                                                 │
  │  user:            User | null    // Current user object         │
  │  isAuthenticated: boolean        // user !== null               │
  │  isLoading:       boolean        // During refreshUser()        │
  │  logout():        Promise<void>  // Clear state + POST /logout  │
  │  refreshUser():   Promise<void>  // GET /auth/me, update state  │
  └─────────────────────────────────────────────────────────────────┘

Mount Points:
  src/app/(auth)/layout.tsx:23    <AuthProvider initialUser={result.user}>  (needs_setup)
  src/app/(auth)/layout.tsx:26    <AuthProvider initialUser={null}>         (unauthenticated)
  src/app/workspace/layout.tsx:20 <AuthProvider initialUser={result.user}>  (authenticated)
```

### 5a. refreshUser() Flow

```
refreshUser()
  │
  ├── static mode? → return (no-op)
  │
  ├── GET /api/v1/auth/me (credentials: "include")
  │   │
  │   ├── 200 ──► setUser(data)           // Session valid
  │   │
  │   └── 401 ──► setUser(null)           // Session expired
  │               if pathname.startsWith("/workspace")
  │                 → router.push(/login?next={pathname})
  │
  └── error ──► setUser(null)
```

Triggered by:
- Tab visibility change (throttled to once per 60s) — only if user was non-null

### 5b. logout() Flow

```
logout()
  │
  ├── setUser(null)                           // Immediate UI update
  │
  ├── static mode? → router.push("/")
  │
  └── POST /api/v1/auth/logout (credentials: "include")
      │
      ├── success → router.push("/")           // Redirect to landing
      └── error   → router.push("/")           // Still redirect
```

**Called from:**
- `src/components/workspace/settings/account-settings-page.tsx:132` — Logout button in account settings

---

## 6. Provider Mount Hierarchy

```
RootLayout (src/app/layout.tsx)
│
├── / (Landing Page)
│   └── No AuthProvider mounted (public page)
│
├── (auth)/layout.tsx  ← getServerSideUser() called here
│   │
│   ├── [needs_setup] → <AuthProvider initialUser={result.user}>
│   │   └── /setup
│   │
│   ├── [system_setup_required] → <AuthProvider initialUser={null}>
│   │   └── /setup
│   │
│   ├── [unauthenticated] → <AuthProvider initialUser={null}>
│   │   └── /login
│   │
│   └── [authenticated] → redirect("/workspace")
│       (AuthProvider NOT mounted — request never reaches login/setup page)
│
├── workspace/layout.tsx  ← getServerSideUser() called here
│   │
│   ├── [authenticated] → <AuthProvider initialUser={result.user}>
│   │   └── WorkspaceContent (shell)
│   │       └── All /workspace/* pages
│   │
│   ├── [needs_setup] → redirect("/setup")
│   ├── [system_setup_required] → redirect("/setup")
│   └── [unauthenticated] → redirect("/login")
│
└── /blog, /[lang]/docs
    └── No AuthProvider mounted (public pages)
```

---

## 7. Login Success Flow — Full Call Chain

```
User enters credentials on /login
│
▼
[1] Client: POST /api/v1/auth/login/local
    credentials: "include"
    Content-Type: application/x-www-form-urlencoded
    Body: username={email}&password={password}
    │
    ├── Backend validates credentials
    ├── Backend sets HttpOnly cookie: access_token={jwt}
    ├── Backend sets cookie: csrf_token={token}
    └── Backend returns 200
    │
▼
[2] Client: router.push(redirectPath)
    redirectPath = validateNextParam(?next) ?? "/workspace"
    │
    │  Why /workspace?
    │  ┌─────────────────────────────────────────────────────────┐
    │  │  1. login/page.tsx:61 — redirectPath defaults to        │
    │  │     "/workspace" when no ?next param                    │
    │  │  2. (auth)/layout.tsx:20 — server-side redirect to      │
    │  │     /workspace when authenticated                       │
    │  │  3. setup/page.tsx:92,137 — both handlers redirect      │
    │  │     to /workspace on completion                         │
    │  └─────────────────────────────────────────────────────────┘
    │
▼
[3] Next.js navigates to /workspace
    │
▼
[4] workspace/layout.tsx renders (server component)
    │
▼
[5] getServerSideUser() executes
    ├── Reads "access_token" cookie (now present)
    ├── GET {gateway}/api/v1/auth/me  → 200 { user }
    └── Returns { tag: "authenticated", user }
    │
▼
[6] WorkspaceLayout renders:
    <AuthProvider initialUser={user}>
      <WorkspaceContent>
        {children}
      </WorkspaceContent>
    </AuthProvider>
    │
▼
[7] workspace/page.tsx renders:
    redirect("/workspace/chats/new")
    │
▼
[8] ChatPage mounts at /workspace/chats/new
    ├── useThreadChat() → isNewThread = true
    ├── isWelcomeMode = true (centered input)
    └── User sees chat input
```

---

## 8. Complete Redirect Map (All Paths)

### 8a. Server-Side Redirects (layout.tsx via Next.js `redirect()`)

```
                     ┌──────────────────────────────────────┐
                     │     getServerSideUser() result        │
                     └──────────────────┬───────────────────┘
                                        │
          ┌─────────────────────────────┼─────────────────────────────┐
          │                             │                             │
          ▼                             ▼                             ▼
  (auth)/layout.tsx              workspace/layout.tsx           (no gate)
  /login, /setup                 /workspace/*                  /, /blog, /docs
          │                             │
   ┌──────┼──────┐              ┌───────┼───────┐
   │      │      │              │       │       │
   ▼      ▼      ▼              ▼       ▼       ▼
auth→  needs  unauth       auth→  needs   unauth→
/workspace  _setup→   render     render  _setup→  /login
         │  render           │  /setup
         │                   │
  system_setup→render  system_setup→
                       /setup

  gateway_unavailable → error UI (both layouts)
  config_error        → throw Error (both layouts)
```

### 8b. Client-Side Redirects (via router.push)

```
/login page:
  ├── isAuthenticated=true  ──► router.push(?next || "/workspace")
  └── needs_setup detected  ──► router.push("/setup")

/setup page:
  ├── system already setup + unauthenticated  ──► router.push("/login")
  ├── authenticated + !needs_setup             ──► router.push("/workspace")
  ├── init_admin success                       ──► router.push("/workspace")
  └── change_password success                  ──► router.push("/workspace")

AuthProvider.refreshUser():
  └── 401 on /workspace/*  ──► router.push(/login?next={pathname})

fetcher.ts (api-client):
  └── 401 on any API call  ──► window.location.href = /login?next={pathname}
                              (hard redirect — bypasses React router)

AuthProvider.logout():
  └── success/error  ──► router.push("/")

/workspace page:
  ├── STATIC mode  ──► redirect(/workspace/chats/{demo_thread_id})
  └── normal mode   ──► redirect(/workspace/chats/new)
```

---

## 9. Redirect Call Chain — Entry Point Index

| # | Source File:Line | From | To | Method | Trigger Condition |
|---|------------------|------|----|--------|-------------------|
| 1 | `(auth)/layout.tsx:20` | `/login`,`/setup` | `/workspace` | `redirect()` | `authenticated` |
| 2 | `workspace/layout.tsx:25` | `/workspace/*` | `/setup` | `redirect()` | `needs_setup` |
| 3 | `workspace/layout.tsx:27` | `/workspace/*` | `/setup` | `redirect()` | `system_setup_required` |
| 4 | `workspace/layout.tsx:29` | `/workspace/*` | `/login` | `redirect()` | `unauthenticated` |
| 5 | `workspace/page.tsx:19` | `/workspace` | `/workspace/chats/new` | `redirect()` | default |
| 6 | `workspace/page.tsx:16` | `/workspace` | `/workspace/chats/{id}` | `redirect()` | `STATIC_WEBSITE_ONLY` |
| 7 | `login/page.tsx:65-67` | `/login` | `?next` or `/workspace` | `router.push()` | `isAuthenticated` (client) |
| 8 | `login/page.tsx:77-78` | `/login` | `/setup` | `router.push()` | `needs_setup` API response |
| 9 | `login/page.tsx:122` | `/login` | `?next` or `/workspace` | `router.push()` | login/register success |
| 10 | `setup/page.tsx:47` | `/setup` | `/login` | `router.push()` | system setup + unauthenticated |
| 11 | `setup/page.tsx:51` | `/setup` | `/login` | `router.push()` | setup-status fetch error |
| 12 | `setup/page.tsx:55` | `/setup` | `/workspace` | `router.push()` | auth + !needs_setup |
| 13 | `setup/page.tsx:92` | `/setup` | `/workspace` | `router.push()` | init admin success |
| 14 | `setup/page.tsx:137` | `/setup` | `/workspace` | `router.push()` | change password success |
| 15 | `AuthProvider.tsx:76` | `/workspace/*` | `/login?next={path}` | `router.push()` | refreshUser gets 401 |
| 16 | `fetcher.ts:84` | any API call | `/login?next={path}` | `window.location.href` | API returns 401 (hard redirect) |
| 17 | `AuthProvider.tsx:96,111` | (any) | `/` | `router.push()` | logout() called |

---

## 10. ?next= Redirect Parameter

```
buildLoginUrl(returnPath) → "/login?next={encodeURIComponent(returnPath)}"
```

**Validated by `validateNextParam()` in `login/page.tsx:19-45`:**

| Input | Result |
|-------|--------|
| `null` | `null` (use default) |
| `"/workspace/chats/123"` | `"/workspace/chats/123"` (valid relative) |
| `"//evil.com"` | `null` (protocol-relative, blocked) |
| `"http://evil.com"` | `null` (absolute URL, blocked) |
| `"https://evil.com"` | `null` (absolute URL, blocked) |
| `"javascript:alert(1)"` | `null` (non-http protocol, blocked) |

**Callers of buildLoginUrl():**
- `AuthProvider.tsx:76` — refreshUser 401 redirect
- `AuthProvider.tsx:174` — useRequireAuth redirect
- `fetcher.ts:84` — API 401 hard redirect

---

## 11. CSRF Protection (Double Submit Cookie)

```
┌──────────────────────────────────────────────────────────────────┐
│                     CSRF TOKEN FLOW                               │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Backend (at login):                                             │
│    Sets two cookies:                                             │
│    ├── access_token  (HttpOnly, not readable by JS)              │
│    └── csrf_token    (JS-readable, for Double Submit)            │
│                                                                  │
│  Frontend (state-changing requests: POST/PUT/DELETE/PATCH):      │
│    1. readCsrfCookie() — parse csrf_token from document.cookie   │
│    2. Attach header: X-CSRF-Token: {csrf_token}                  │
│    3. Backend compares cookie value vs header value              │
│                                                                  │
│  Entry points:                                                   │
│    fetch() in src/core/api/fetcher.ts — auto-injects CSRF        │
│    getCsrfHeaders() — manual header builder for edge cases       │
│                                                                  │
│  Credential: { type: "cookie", name: "access_token" }            │
│  (defined in src/core/auth/proxy-policy.ts)                      │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## 12. Session Lifecycle

```
┌─────────────────────────────────────────────────────────────────────┐
│                      SESSION LIFECYCLE                               │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  [CREATE]                                                           │
│    POST /api/v1/auth/login/local  (login)                           │
│    POST /api/v1/auth/register     (register)                        │
│    POST /api/v1/auth/initialize   (first admin setup)               │
│    → Backend sets access_token cookie                               │
│                                                                     │
│  [VALIDATE]                                                         │
│    Server: getServerSideUser() → GET /api/v1/auth/me                │
│    Client: AuthProvider.refreshUser() → GET /api/v1/auth/me         │
│                                                                     │
│  [REFRESH]                                                          │
│    Tab visibility change (throttled 60s) → refreshUser()            │
│    Not automatic — no JWT refresh rotation on client                │
│                                                                     │
│  [EXPIRE]                                                           │
│    Backend returns 401 → setUser(null) + redirect to /login         │
│    AuthProvider refreshUser 401 → router.push(buildLoginUrl())      │
│    fetcher.ts 401 → window.location.href = buildLoginUrl()          │
│                                                                     │
│  [DESTROY]                                                          │
│    User clicks logout → AuthProvider.logout()                       │
│    POST /api/v1/auth/logout → Backend clears cookie                 │
│    Client: setUser(null) + router.push("/")                         │
│    (Also: <form action="/api/v1/auth/logout"> in gateway_unavailable│
│     error UI at workspace/layout.tsx:46)                            │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 13. Special Modes

### STATIC_WEBSITE_ONLY mode

```
NEXT_PUBLIC_STATIC_WEBSITE_ONLY = "true"

Effects:
  ├── getServerSideUser() → always returns { tag: "authenticated", user: STATIC_WEBSITE_USER }
  ├── AuthProvider.refreshUser() → no-op
  ├── AuthProvider.logout() → router.push("/") only (no backend call)
  ├── useRequireAuth() → no-op (doesn't redirect)
  └── workspace/page.tsx → redirect to first demo thread instead of /chats/new
```

### DEER_FLOW_AUTH_DISABLED mode

```
DEER_FLOW_AUTH_DISABLED = "1"

Effects:
  └── getServerSideUser() → always returns { tag: "authenticated", user: e2e-test-user }
```

---

## 14. Complete Auth File Dependency Graph

```
src/core/auth/types.ts ──────────────────────────────────────┐
    │ (User, AuthResult, buildLoginUrl, parseAuthError)       │
    │                                                         │
    ├──► src/core/auth/server.ts ─────────────────────────────┤
    │       │ (getServerSideUser)                              │
    │       │                                                  │
    │       └──► src/app/(auth)/layout.tsx                     │
    │       └──► src/app/workspace/layout.tsx                  │
    │                                                          │
    ├──► src/core/auth/AuthProvider.tsx ───────────────────────┤
    │       │ (AuthProvider, useAuth, useRequireAuth)          │
    │       │                                                  │
    │       ├──► src/app/(auth)/layout.tsx (mounts AuthProvider)
    │       ├──► src/app/workspace/layout.tsx (mounts AuthProvider)
    │       ├──► src/app/(auth)/login/page.tsx (useAuth)       │
    │       ├──► src/app/(auth)/setup/page.tsx (useAuth)       │
    │       └──► src/components/workspace/settings/            │
    │            account-settings-page.tsx (useAuth.logout)     │
    │                                                          │
    └──► src/core/api/fetcher.ts (buildLoginUrl for 401)       │
            │                                                  │
            └──► src/core/api/api-client.ts (uses fetcher)     │
                  │                                            │
                  └──► All API consumers                       │
                                                                 
src/core/auth/gateway-config.ts                                  
    └──► src/core/auth/server.ts (internalGatewayUrl)            
                                                                 
src/core/auth/static-user.ts                                     
    └──► src/core/auth/server.ts (STATIC_WEBSITE_USER)           
                                                                 
src/core/static-mode.ts                                          
    ├──► src/core/auth/server.ts (isStaticWebsiteOnly)           
    └──► src/core/auth/AuthProvider.tsx (isStaticWebsiteOnly)    
```

---

## 15. Key Findings

### Why login redirects to /workspace

Chain of 4 reasons:

1. **`login/page.tsx:61`** — `redirectPath` variable defaults to `"/workspace"` (hardcoded) when no `?next=` param exists
2. **`login/page.tsx:122`** — After successful POST, `router.push(redirectPath)` navigates to it
3. **`(auth)/layout.tsx:20`** — If user revisits `/login` while authenticated, server-side `redirect("/workspace")` fires before page renders
4. **`workspace/page.tsx:19`** — `/workspace` itself redirects to `/workspace/chats/new`, completing the chain

### Where redirect happens

| Layer | Mechanism | File |
|-------|-----------|------|
| Server (layout) | `redirect()` from `next/navigation` | `(auth)/layout.tsx`, `workspace/layout.tsx`, `workspace/page.tsx` |
| Client (page) | `router.push()` from `next/navigation` | `login/page.tsx`, `setup/page.tsx` |
| Client (provider) | `router.push()` from `AuthProvider` | `AuthProvider.tsx` (logout, refreshUser 401) |
| Client (API) | `window.location.href` (hard) | `fetcher.ts` (API 401) |

### No middleware.ts

All auth is done inside layout.tsx files via server component `getServerSideUser()`. This means:
- Auth check runs on every navigation to protected routes
- No edge runtime involved
- `force-dynamic` export on both auth layouts ensures no static caching
- Route groups `(auth)` control URL structure without adding path segments

# WORKSPACE_MAP.md — DeerFlow Frontend (frontend-yuan)

Generated: 2026-05-29

---

## 1. Workspace Architecture — Layered View

```
┌──────────────────────────────────────────────────────────────────────────┐
│                    WORKSPACE ARCHITECTURE (7 Layers)                      │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  LAYER 1: AUTH GATE (Server Component)                                   │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │  src/app/workspace/layout.tsx                                      │ │
│  │  getServerSideUser() → switch(AuthResult) → redirect or render     │ │
│  │  RISK: HIGH — controls access to entire workspace                  │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│       │                                                                  │
│       ▼                                                                  │
│  LAYER 2: APP SHELL (Server Component)                                   │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │  src/app/workspace/workspace-content.tsx                           │ │
│  │  Reads sidebar_state cookie → SidebarProvider defaultOpen          │ │
│  │  Mounts: QueryClientProvider, SidebarProvider, Sidebar,            │ │
│  │          CommandPalette, Toaster                                    │ │
│  │  RISK: MEDIUM — provider order matters                             │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│       │                                                                  │
│       ▼                                                                  │
│  LAYER 3: SIDEBAR SHELL (Client Components)                              │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │  WorkspaceSidebar → Header + Nav + RecentChats + Footer            │ │
│  │  WorkspaceContainer → BreadcrumbHeader + Body                      │ │
│  │  RISK: LOW — pure UI composition                                   │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│       │                                                                  │
│       ▼                                                                  │
│  LAYER 4: PAGE ROUTING (App Router)                                      │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │  /workspace              → redirect to /chats/new                  │ │
│  │  /workspace/chats        → Thread list with search                 │ │
│  │  /workspace/chats/[id]   → Chat UI (runtime)                       │ │
│  │  /workspace/agents       → Agent gallery                           │ │
│  │  /workspace/agents/new   → Agent creation wizard                   │ │
│  │  /workspace/agents/[name]/chats/[id] → Agent chat                  │ │
│  │  RISK: LOW for page components, but pages call runtime hooks       │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│       │                                                                  │
│       ▼                                                                  │
│  LAYER 5: PROVIDER CONTEXT (Client Components)                           │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │  ThreadContext.Provider     ← thread stream object                 │ │
│  │  ArtifactsProvider          ← artifacts state + selection          │ │
│  │  SubtasksProvider           ← subtask execution state              │ │
│  │  PromptInputProvider        ← prompt input controller              │ │
│  │  RISK: HIGH — runtime state flows through these                    │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│       │                                                                  │
│       ▼                                                                  │
│  LAYER 6: RUNTIME ENGINE (Core Hooks)                                    │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │  useThreadStream()          ← THE runtime engine                   │ │
│  │  useThreadChat()            ← thread ID + new/existing detection   │ │
│  │  useThreads()               ← thread list (TanStack Query)         │ │
│  │  useThreadSettings()        ← per-thread context/mode settings     │ │
│  │  RISK: CRITICAL — do not modify lightly                           │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│       │                                                                  │
│       ▼                                                                  │
│  LAYER 7: RENDER PIPELINE (Client Components)                            │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │  ChatBox (ResizablePanelGroup) ← splits chat / artifacts panel     │ │
│  │  ├── MessageList → MessageListItem → MessageGroup                 │ │
│  │  │   └── MarkdownContent, SubtaskCard, Citations                   │ │
│  │  ├── InputBox (PromptInput + ModelSelector + ModeSelector)         │ │
│  │  ├── Welcome / AgentWelcome                                       │ │
│  │  ├── TodoList                                                     │ │
│  │  ├── TokenUsageIndicator                                          │ │
│  │  └── ArtifactFileDetail / ArtifactFileList                        │ │
│  │  RISK: LOW-MEDIUM — consumes runtime state, render-only            │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Complete Page Dependency Tree

```
src/app/workspace/
│
├── layout.tsx ............................................ [SERVER] Auth Gate
│   │  imports: getServerSideUser, AuthProvider, WorkspaceContent
│   │  renders: AuthProvider → WorkspaceContent → {children}
│   │
│   └── workspace-content.tsx ............................. [SERVER] Shell
│       │  imports: QueryClientProvider, SidebarProvider, WorkspaceSidebar,
│       │           SidebarInset, CommandPalette, Toaster
│       │  reads: cookies("sidebar_state")
│       │
│       ├── page.tsx ...................................... [SERVER] Redirect
│       │     redirect("/workspace/chats/new") or demo thread
│       │
│       ├── chats/
│       │   ├── page.tsx .................................. [CLIENT] Thread List
│       │   │     imports: useThreads, Input, ScrollArea,
│       │   │              WorkspaceContainer/Header/Body
│       │   │
│       │   └── [thread_id]/
│       │       ├── layout.tsx ............................ [SERVER] Provider Wrapper
│       │       │     imports: ChatProviders
│       │       │
│       │       ├── providers.tsx ......................... [CLIENT] ChatProviders
│       │       │     renders: SubtasksProvider → ArtifactsProvider
│       │       │              → PromptInputProvider → {children}
│       │       │
│       │       └── page.tsx .............................. [CLIENT] ★ CHAT PAGE
│       │             imports: useThreadStream, useThreadChat, ChatBox,
│       │                      InputBox, MessageList, Welcome, TodoList,
│       │                      TokenUsageIndicator, ArtifactTrigger,
│       │                      ExportTrigger, ThreadTitle
│       │             renders: ThreadContext.Provider → ChatBox → full chat UI
│       │
│       └── agents/
│           ├── page.tsx .................................. [SERVER] Agent Gallery
│           │     renders: AgentGallery
│           │
│           ├── new/
│           │   └── page.tsx .............................. [CLIENT] ★ AGENT CREATION
│           │         imports: useThreadStream (bootstrap mode),
│           │                  checkAgentName, getAgent
│           │         renders: name step → chat step → agent created
│           │
│           └── [agent_name]/
│               └── chats/
│                   └── [thread_id]/
│                       ├── layout.tsx .................... [CLIENT] Provider Wrapper
│                       │     renders: SubtasksProvider → ArtifactsProvider
│                       │              → PromptInputProvider → {children}
│                       │
│                       └── page.tsx ...................... [CLIENT] ★ AGENT CHAT
│                             imports: useThreadStream, useAgent,
│                                      AgentWelcome, ChatBox, InputBox,
│                                      MessageList, TodoList
│                             renders: ThreadContext.Provider → ChatBox → full UI
```

---

## 3. Provider Hierarchy (Chat Page)

```
CHAT PAGE PROVIDER STACK
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

RootLayout (src/app/layout.tsx)
└── ThemeProvider                     ← next-themes (dark/light)
    └── I18nProvider                  ← src/core/i18n/context

WorkspaceLayout (src/app/workspace/layout.tsx)
└── AuthProvider                      ← src/core/auth/AuthProvider
    └── WorkspaceContent              ← src/app/workspace/workspace-content.tsx
        └── QueryClientProvider       ← @tanstack/react-query
            └── SidebarProvider       ← src/components/ui/sidebar
                ├── WorkspaceSidebar
                └── SidebarInset
                    └── {children} ─► ChatLayout or AgentChatLayout

ChatLayout (src/app/workspace/chats/[thread_id]/layout.tsx)
└── ChatProviders (providers.tsx)
    └── SubtasksProvider              ← src/core/tasks/context
        └── ArtifactsProvider         ← src/components/workspace/artifacts/context
            └── PromptInputProvider   ← src/components/ai-elements/prompt-input
                └── ChatPage          ← page.tsx
                    └── ThreadContext.Provider  ← wraps entire chat UI
                        ├── ChatBox (ResizablePanelGroup)
                        │   ├── [chat panel] MessageList + InputBox + ...
                        │   └── [artifacts panel] ArtifactFileDetail
                        └── (all children access useThread())

TOTAL: 10 nested providers for a chat page
```

---

## 4. Runtime Engine — useThreadStream()

```
src/core/threads/hooks.ts :: useThreadStream()

This is THE runtime engine. Every chat page calls it.

┌──────────────────────────────────────────────────────────────────┐
│  useThreadStream({                                              │
│    threadId,          // undefined = new thread (no history)     │
│    context,           // { mode, model_name, agent_name, ... }   │
│    isMock,            // use mock data?                          │
│    onSend,            // callback: UI animation on send          │
│    onStart,           // callback: thread created on backend     │
│    onFinish,          // callback: stream complete               │
│    onToolEnd,         // callback: tool execution complete       │
│  })                                                              │
│                                                                  │
│  Returns:                                                        │
│    thread             // BaseStream<AgentThreadState> — THE      │
│                       //   reactive state object                 │
│    sendMessage()      // Submit user message + files             │
│    stop()             // Abort active stream                     │
│    isUploading        // Upload in progress?                     │
│    isHistoryLoading   // Loading older messages?                 │
│    hasMoreHistory     // More pages available?                   │
│    loadMoreHistory()  // Paginate older messages                 │
│    pendingUsageMessages // Messages pending token count          │
│                                                                  │
│  Internal flow:                                                  │
│    useStream() from @langchain/langgraph-sdk/react               │
│      → SSE connection to LangGraph backend                       │
│      → stream events → update thread.messages[]                  │
│      → onCustomEvent("task_running") → task state                │
│      → onCustomEvent("artifact") → artifact state                │
│      → onFinish → notification (if tab hidden)                   │
│                                                                  │
│  FILE: src/core/threads/hooks.ts                                 │
│  RISK: ★ CRITICAL — stream lifecycle, optimistic state,         │
│        event routing, upload lifecycle, thread sync              │
└──────────────────────────────────────────────────────────────────┘
```

---

## 5. Chat Page — Full Component Composition

```
ChatPage (src/app/workspace/chats/[thread_id]/page.tsx)
│
├── ThreadContext.Provider value={{ thread, isMock }}
│
├── ChatBox threadId={threadId} ..................... src/components/workspace/chats/chat-box.tsx
│   │  ResizablePanelGroup (horizontal split)
│   │
│   ├── ResizablePanel id="chat" ................... MAIN CHAT AREA
│   │   │
│   │   ├── <header> ............................... Top bar (absolute positioned)
│   │   │   ├── ThreadTitle ........................ src/components/workspace/thread-title.tsx
│   │   │   ├── TokenUsageIndicator ................ src/components/workspace/token-usage-indicator.tsx
│   │   │   ├── ExportTrigger ...................... src/components/workspace/export-trigger.tsx
│   │   │   └── ArtifactTrigger .................... src/components/workspace/artifacts/artifact-trigger.tsx
│   │   │
│   │   ├── <main> ................................. Scrollable message area
│   │   │   └── MessageList ........................ src/components/workspace/messages/message-list.tsx
│   │   │       ├── Virtualized list
│   │   │       ├── Load-more history (pagination)
│   │   │       ├── MessageListItem ................ src/components/workspace/messages/message-list-item.tsx
│   │   │       │   └── MessageGroup ............... src/components/workspace/messages/message-group.tsx
│   │   │       │       ├── AI messages → MarkdownContent
│   │   │       │       ├── Tool calls → SubtaskCard
│   │   │       │       └── Human messages → plain text
│   │   │       └── Streaming indicator
│   │   │
│   │   └── InputBox ............................... src/components/workspace/input-box.tsx
│   │       │  (position: absolute when welcome, relative otherwise)
│   │       │
│   │       ├── [followups bar] .................... AI-generated suggestions
│   │       │
│   │       ├── PromptInput ........................ Vercel AI SDK element
│   │       │   ├── PromptInputAttachments ......... File previews
│   │       │   ├── PromptInputBody
│   │       │   │   └── PromptInputTextarea ........ Main text input
│   │       │   └── PromptInputFooter
│   │       │       ├── PromptInputTools (left)
│   │       │       │   ├── AddAttachmentsButton ... Paperclip
│   │       │       │   ├── ModeSelector ........... flash/thinking/pro/ultra
│   │       │       │   └── ReasoningEffort ........ minimal/low/medium/high
│   │       │       └── PromptInputTools (right)
│   │       │           ├── ModelSelector .......... Model dropdown
│   │       │           └── PromptInputSubmit ...... Send/Stop button
│   │       │
│   │       ├── [welcome mode] Welcome ............. src/components/workspace/welcome.tsx
│   │       │   └── SuggestionList ................. Quick action chips
│   │       │
│   │       └── [welcome mode] TodoList ............ src/components/workspace/todo-list.tsx
│   │
│   ├── ResizableHandle ............................ Drag handle (hidden when artifacts closed)
│   │
│   └── ResizablePanel id="artifacts" .............. ARTIFACTS PANEL
│       ├── ArtifactFileDetail ..................... src/components/workspace/artifacts/artifact-file-detail.tsx
│       └── ArtifactFileList ....................... src/components/workspace/artifacts/artifact-file-list.tsx
```

---

## 6. Two Chat Page Variants

| Aspect | Generic Chat | Agent Chat |
|--------|-------------|------------|
| URL | `/workspace/chats/[thread_id]` | `/workspace/agents/[agent_name]/chats/[thread_id]` |
| Page file | `chats/[thread_id]/page.tsx` | `agents/[agent_name]/chats/[thread_id]/page.tsx` |
| Layout wrapper | `ChatLayout → ChatProviders` | `AgentChatLayout` (own providers) |
| Welcome component | `Welcome` (greeting + suggestions) | `AgentWelcome` (agent name + bot icon) |
| Thread context | `{ mode }` | `{ mode, agent_name }` |
| New chat button | "New Chat" in sidebar | "New Chat" + agent badge in header |
| sendMessage extra | none | `{ agent_name }` |
| history.replaceState | `/workspace/chats/{id}` | `/workspace/agents/{name}/chats/{id}` |
| **Runtime engine** | **SAME: useThreadStream()** | **SAME: useThreadStream()** |
| **Input box** | **SAME: InputBox** | **SAME: InputBox** |
| **Message list** | **SAME: MessageList** | **SAME: MessageList** |
| **ChatBox** | **SAME: ChatBox** | **SAME: ChatBox** |

Both variants share the identical runtime engine, input system, message rendering, and artifact panel. The only differences are URL structure, welcome UI, and the `agent_name` parameter passed to the stream context.

---

## 7. useThreadChat() — Thread ID Resolution

```
src/components/workspace/chats/use-thread-chat.ts

URL: /workspace/chats/[thread_id]  or  /workspace/chats/new

┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│  threadIdFromPath = useParams().thread_id                        │
│                                                                  │
│  thread_id === "new" ?                                           │
│    YES → threadId = uuid()     (generate client-side UUID)       │
│           isNewThread = true   (gates history fetch)             │
│    NO  → threadId = thread_id_from_url                           │
│           isNewThread = false                                    │
│                                                                  │
│  Edge case guard:                                                │
│    If pathname changes but useParams still returns "new"         │
│    (because history.replaceState doesn't trigger router),        │
│    skip setting → prevents 422 from LangGraph Server             │
│                                                                  │
│  isMock: searchParams.get("mock") === "true"                     │
│                                                                  │
│  Returns: { threadId, setThreadId, isNewThread,                  │
│             setIsNewThread, isMock }                             │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## 8. ChatBox — Split Panel Architecture

```
src/components/workspace/chats/chat-box.tsx

ChatBox wraps children in a ResizablePanelGroup with two panels:

┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│  Default layout:  chat=100%  artifacts=0%                        │
│  Open layout:     chat=60%   artifacts=40%                       │
│                                                                  │
│  Artifact panel opens when:                                      │
│    useArtifacts().open === true                                   │
│    (set via ArtifactTrigger button, or auto-open in static mode) │
│                                                                  │
│  Resize handle: hidden when artifacts panel closed               │
│                                                                  │
│  Thread ID change → deselect artifact                           │
│  Artifacts update → sync from thread.values.artifacts            │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## 9. Message Render Pipeline

```
Stream Event (SSE from LangGraph)
    │
    ▼
useStream() @langchain/langgraph-sdk/react
    │
    ▼
useThreadStream() ...................................... src/core/threads/hooks.ts
    │  Normalizes messages, handles optimistic updates
    │  Routes custom events → tasks, artifacts
    │
    ▼
thread.messages[] ....................................... AgentThreadState
    │  Array of Message objects (AI, Human, Tool, System)
    │
    ▼
ThreadContext.Provider value={{ thread }}
    │
    ▼
MessageList ............................................ src/components/workspace/messages/message-list.tsx
    │  Virtualized list (react-virtuoso or similar)
    │  Infinite scroll for history pagination
    │  Auto-scroll to bottom on new messages
    │
    ▼
MessageListItem ........................................ src/components/workspace/messages/message-list-item.tsx
    │  Per-message wrapper: timestamps, copy button, actions
    │
    ▼
MessageGroup ........................................... src/components/workspace/messages/message-group.tsx
    │  Groups tool_call + tool_result pairs
    │  Routes by message type:
    │
    ├── AI message ──► MarkdownContent ................ src/components/workspace/messages/markdown-content.tsx
    │                   (ReactMarkdown + KaTeX + code highlighting)
    │
    ├── Tool call ───► SubtaskCard .................... src/components/workspace/messages/subtask-card.tsx
    │                   (expandable tool execution card)
    │
    ├── Human ───────► plain text display
    │
    └── System ──────► system message display
```

---

## 10. InputBox — Mode & Model System

```
InputBox handles the entire user input experience:

┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│  MODES (4):                                                      │
│    flash     (ZapIcon)      — fast, no reasoning                  │
│    thinking  (LightbulbIcon)— with reasoning (low effort)        │
│    pro       (GraduationCap)— with reasoning (medium effort)     │
│    ultra     (RocketIcon)   — max reasoning (high effort)        │
│                                                                  │
│  REASONING EFFORT (4 levels, only when mode ≠ flash):            │
│    minimal → low → medium → high                                 │
│                                                                  │
│  MODEL SELECTOR:                                                  │
│    Dropdown from useModels() hook                                │
│    Auto-selects first model if none set                          │
│    Shows model display_name + model ID                           │
│                                                                  │
│  FOLLOW-UPS (post-stream):                                       │
│    After AI finishes, fetch /api/threads/{id}/suggestions        │
│    Display up to 5 clickable follow-up questions                 │
│    Click replaces/append to input and submits                    │
│                                                                  │
│  WELCOME SUGGESTIONS (isWelcomeMode):                            │
│    "Surprise Me" (confetti button)                               │
│    Quick prompt chips from i18n                                  │
│    "Create" dropdown with additional prompts                     │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## 11. Workspace Navigation Flow

```
                        ┌─────────────────────┐
                        │     /workspace       │
                        │   (redirect page)    │
                        └──────────┬──────────┘
                                   │
                   ┌───────────────┼───────────────┐
                   │               │               │
                   ▼               ▼               ▼
          /workspace/chats  /workspace/chats/new  /workspace/agents
          (Thread List)     (New Chat)            (Agent Gallery)
                   │               │               │
                   │               │ (submit)      │
                   │               ▼               │
                   │    /workspace/chats/{uuid}    │
                   │    (Chat Page)                │
                   │                               │
                   ├───────────────────────────────┤
                   │  Sidebar thread links         │
                   │  navigate between threads     │
                   └───────────────────────────────┘
                                                   │
                                   ┌───────────────┤
                                   │               │
                                   ▼               ▼
                          /workspace/agents/new    /workspace/agents/{name}/chats/{id}
                          (Create Agent)           (Agent Chat)
                                   │
                                   │ (agent created)
                                   ▼
                          /workspace/agents/{name}/chats/new
```

---

## 12. Page Component Summary

| Page | File | Component Type | Key Imports | Risk |
|------|------|---------------|-------------|------|
| `/workspace` | `workspace/page.tsx` | Server | `redirect`, `env` | Low — just redirects |
| `/workspace/chats` | `chats/page.tsx` | Client | `useThreads`, `WorkspaceContainer` | Low — list UI |
| `/workspace/chats/[id]` | `chats/[thread_id]/page.tsx` | Client | `useThreadStream`, `InputBox`, `MessageList`, `ChatBox` | **CRITICAL** — main runtime page |
| `/workspace/chats/[id]/layout` | `chats/[thread_id]/layout.tsx` | Server | `ChatProviders` | Medium — provider mount |
| `/workspace/chats/[id]/providers` | `chats/[thread_id]/providers.tsx` | Client | `SubtasksProvider`, `ArtifactsProvider`, `PromptInputProvider` | High — runtime providers |
| `/workspace/agents` | `agents/page.tsx` | Server | `AgentGallery` | Low — static gallery |
| `/workspace/agents/new` | `agents/new/page.tsx` | Client | `useThreadStream` (bootstrap), `checkAgentName` | Medium — agent creation |
| `/workspace/agents/[name]/chats/[id]` | `agents/[agent_name]/chats/[thread_id]/page.tsx` | Client | `useThreadStream`, `useAgent`, `InputBox`, `MessageList` | **CRITICAL** — agent runtime page |

---

## 13. Safety Classification

### SAFE TO MODIFY (UI Presentation Layer)

| File/Directory | What it does | Risk |
|----------------|-------------|------|
| `workspace/welcome.tsx` | Welcome greeting text + emoji | Low |
| `workspace/agent-welcome.tsx` | Agent welcome header | Low |
| `workspace/workspace-container.tsx` | Layout shell (header, breadcrumb, body) | Low |
| `workspace/workspace-header.tsx` | Sidebar header (logo, new chat btn) | Low |
| `workspace/workspace-nav-chat-list.tsx` | Two nav links | Low |
| `workspace/workspace-nav-menu.tsx` | Settings dropdown | Low |
| `workspace/agents/agent-card.tsx` | Agent card display | Low |
| `workspace/agents/agent-gallery.tsx` | Agent grid layout | Low |
| `workspace/copy-button.tsx` | Copy-to-clipboard button | Low |
| `workspace/tooltip.tsx` | Tooltip wrapper | Low |
| `workspace/github-icon.tsx` | SVG icon | Low |
| `workspace/flip-display.tsx` | Flip animation | Low |
| `workspace/mode-hover-guide.tsx` | Mode hover tooltip | Low |

### MODERATE RISK (Consumes Runtime State)

| File/Directory | What it does | Risk |
|----------------|-------------|------|
| `workspace/input-box.tsx` | Full input system (mode, model, followups, suggestions) | Medium — consumes thread + models |
| `workspace/messages/message-list.tsx` | Virtualized message list | Medium — consumes thread.messages |
| `workspace/messages/message-list-item.tsx` | Per-message render wrapper | Medium |
| `workspace/messages/message-group.tsx` | Message grouping + routing | Medium |
| `workspace/messages/markdown-content.tsx` | Markdown + KaTeX render | Medium |
| `workspace/todo-list.tsx` | Todo display from thread state | Medium |
| `workspace/token-usage-indicator.tsx` | Token usage from thread | Medium |
| `workspace/thread-title.tsx` | Thread title display | Medium |
| `workspace/export-trigger.tsx` | Export thread data | Medium |
| `workspace/recent-chat-list.tsx` | Recent threads + CRUD | Medium |
| `workspace/streaming-indicator.tsx` | Streaming animation | Medium |

### HIGH RISK (Runtime Core — Do Not Modify Lightly)

| File/Directory | What it does | Risk |
|----------------|-------------|------|
| `workspace/chats/chat-box.tsx` | ResizablePanelGroup + artifact panel sync | High — layout + state |
| `workspace/chats/use-thread-chat.ts` | Thread ID resolution + new/existing detection | High |
| `workspace/chats/use-chat-mode.ts` | URL-based mode detection (skill mode) | High |
| `workspace/artifacts/context.tsx` | Artifact state + sidebar auto-collapse | High |
| `workspace/artifacts/artifact-trigger.tsx` | Artifact panel toggle | High |
| `workspace/artifacts/artifact-file-detail.tsx` | Artifact content render | High |
| `workspace/messages/context.ts` | ThreadContext definition | High |

### CRITICAL (Do Not Modify Without Deep Analysis)

| File | What it does |
|------|-------------|
| `src/core/threads/hooks.ts` (`useThreadStream`) | The runtime engine: SSE streaming, optimistic state, event routing, thread sync, upload lifecycle |
| `src/core/threads/types.ts` | Type definitions for thread state, messages |
| `src/core/api/api-client.ts` | LangGraph SDK client singleton |
| `src/app/workspace/layout.tsx` | Auth gate for entire workspace |
| `src/app/workspace/workspace-content.tsx` | Provider mount order |

---

## 14. Key Findings

### Chat page is the heart of the application

`chats/[thread_id]/page.tsx` orchestrates the full runtime: streaming, messages, artifacts, todos, token usage, exports, and notifications — all from `useThreadStream()`.

### Two chat trees, one engine

Generic chats (`/workspace/chats/[id]`) and agent chats (`/workspace/agents/[name]/chats/[id]`) use identical runtime infrastructure. Only the URL, welcome UI, and `agent_name` parameter differ.

### 10 providers deep

A fully mounted chat page nests 10 providers: ThemeProvider → I18nProvider → AuthProvider → QueryClientProvider → SidebarProvider → SubtasksProvider → ArtifactsProvider → PromptInputProvider → ThreadContext.Provider. Order matters — changing it breaks runtime.

### isNewThread gates history fetch

The `isNewThread` boolean from `useThreadChat()` prevents the LangGraph SDK from eagerly fetching `/history` before the backend creates the thread. This avoids 422 errors.

### history.replaceState not router.push

When a new thread gets its backend ID, the chat page uses `history.replaceState` instead of `router.push` to update the URL without unmounting/remounting the component tree, which would destroy stream state.

### No "research" page exists

There is no dedicated `/workspace/research` route. The term "research" appears only in mode labels and is not a separate page.

### Workspace redirects are server-side

`workspace/page.tsx` uses Next.js `redirect()` (server-side), not client-side navigation, to send `/workspace` to `/workspace/chats/new`.

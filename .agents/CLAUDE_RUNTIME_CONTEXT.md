# DeerFlow Frontend Runtime Context (frontend-yuan)

## Project Positioning

This project is NOT a simple chat UI.

Current goal:

```txt
Agent IDE
Workflow Runtime
Agent Operating System
```

The frontend is evolving from:

```txt
Chat Interface
```

into:

```txt
AI Runtime Client
```

The project is based on Bytedance DeerFlow frontend, duplicated into:

```txt
frontend-yuan
```

This copy runs independently from the original frontend using:

* independent port
* independent `.env.local`
* separate package name

Purpose:

* protect original frontend
* allow deep runtime customization
* safely evolve toward Agent OS architecture

---

# Core Development Principles

## 1. Reuse Existing Code First

Priority:

```txt
Reuse existing frontend-yuan implementation whenever possible.
```

Rules:

* Existing features → DO NOT rewrite unnecessarily
* Missing capability → allowed to add new code
* Avoid large refactors
* Minimize token usage
* Analyze ONLY related files
* Prefer smallest possible diff

---

# Runtime Safety Rules

Before modifying ANY file:

Claude Code MUST determine:

```txt
1. File purpose
2. Dependency relationships
3. Whether file is Runtime Core
4. Whether file is deletable
5. Whether file is safe to refactor
6. Whether file participates in streaming/event flow
```

---

# Critical Runtime Understanding

This frontend is:

```txt
Event-Driven Runtime Architecture
```

NOT:

```txt
Request → Response Chat App
```

The system is built around:

```txt
LangGraph Runtime
Streaming Events
Thread State
Artifacts
Tasks
```

---

# High-Level Runtime Architecture

```txt
LangGraph SDK
    ↓
useStream()
    ↓
useThreadStream()
    ↓
React Query Cache
    ↓
Optimistic Messages
    ↓
Thread State
    ↓
Artifacts / Tasks
    ↓
Workspace UI
```

---

# Core Runtime Directories

## CRITICAL (Do Not Modify Lightly)

```txt
src/core/threads
src/core/tasks
src/core/artifacts
src/core/api
src/core/messages
src/core/uploads
```

These directories control:

* SSE streaming
* LangGraph runtime
* event handling
* thread synchronization
* artifact state
* optimistic updates
* task runtime
* token usage

Breaking these can cause:

* streaming freeze
* duplicate messages
* missing artifacts
* thread desync
* runtime crashes

---

# Most Dangerous Runtime File

## Runtime Core

```txt
src/core/threads/hooks.ts
```

Especially:

```ts
useThreadStream()
```

This is the REAL runtime engine.

It controls:

* stream lifecycle
* optimistic state
* upload lifecycle
* event routing
* task updates
* thread synchronization
* message reconciliation
* token usage

DO NOT casually refactor this file.

---

# Important Runtime Concepts

## 1. Threads

Thread = runtime session

Managed in:

```txt
src/core/threads/*
```

Includes:

* message history
* stream state
* runs
* token usage
* optimistic messages

---

## 2. Tasks

Task system already exists.

Located in:

```txt
src/core/tasks/*
```

Streaming events include:

```txt
task_running
```

This is the future foundation for:

* workflow execution
* DAG runtime
* execution timeline
* debugger
* multi-agent orchestration

---

## 3. Artifacts

Artifacts are extremely important.

Located in:

```txt
src/core/artifacts/*
src/components/workspace/artifacts/*
```

The future architecture should evolve toward:

```txt
Artifact First Architecture
```

NOT:

```txt
Chat First Architecture
```

Artifacts may become:

* code
* files
* graphs
* execution traces
* workflows
* memory snapshots
* runtime states

---

# Runtime Event System

The frontend already uses:

```ts
onLangChainEvent()
onUpdateEvent()
onCustomEvent()
onFinish()
onError()
```

Meaning:

The architecture is already event-driven.

Future workflow runtime should integrate HERE.

---

# Workspace Runtime Structure

## Workspace Root

```txt
src/app/workspace/layout.tsx
src/app/workspace/workspace-content.tsx
```

Responsibilities:

* auth gating
* provider injection
* sidebar shell
* command palette
* global runtime layout

---

# Workspace Container

```txt
src/components/workspace/workspace-container.tsx
```

Mostly UI/layout level.

Safer to customize.

Contains:

* header
* breadcrumb
* body layout

Low runtime risk.

---

# Runtime Render Pipeline

Current rendering flow:

```txt
Stream Event
    ↓
Thread State
    ↓
Message Objects
    ↓
Message Components
    ↓
Artifact Components
    ↓
Workspace Render
```

---

# Message Render System

Located in:

```txt
src/components/workspace/messages/*
```

Important files:

```txt
message-list.tsx
message-list-item.tsx
message-group.tsx
subtask-card.tsx
```

This layer converts:

```txt
Runtime State → Message UI
```

---

# Artifact Render System

Located in:

```txt
src/components/workspace/artifacts/*
```

Important files:

```txt
artifact-trigger.tsx
artifact-file-list.tsx
context.tsx
```

This layer converts:

```txt
Runtime State → Artifact UI
```

Future IDE/workflow panels should extend THIS layer.

---

# Safe vs Dangerous Areas

## Safe Areas (Usually)

```txt
src/components/ui
src/components/landing
src/content
src/blog
```

Mostly presentation layer.

---

## Medium Risk

```txt
src/components/workspace/*
src/components/ai-elements/*
```

These often consume runtime state directly.

Need careful inspection before modifying.

---

## High Risk

```txt
src/core/*
```

Especially:

```txt
threads
tasks
artifacts
api
uploads
```

---

# Future Evolution Path

## Phase 1 (Current)

Understand:

* runtime
* streaming
* threads
* artifacts
* event flow

---

## Phase 2

Separate:

```txt
Message UI
≠
Runtime State
```

---

## Phase 3

Build:

```txt
Artifact First Runtime
```

---

## Phase 4

Build:

```txt
Workflow Runtime
```

Includes:

* DAG execution
* node runtime
* event bus
* tool orchestration

---

## Phase 5

Build:

```txt
Agent Operating System
```

Includes:

* IDE panels
* execution graph
* artifact editors
* trace viewers
* runtime debugger
* agent memory system

---

# Claude Code Modification Rules

Before ANY change:

Claude Code MUST:

```txt
1. Identify runtime impact
2. Identify event dependencies
3. Identify thread dependencies
4. Identify artifact dependencies
5. Determine if streaming is affected
6. Determine if file is runtime-critical
7. Prefer smallest possible modification
```

---

# Important Rule

DO NOT treat this project as:

```txt
Chat UI Refactor
```

Treat it as:

```txt
Runtime System Evolution
```

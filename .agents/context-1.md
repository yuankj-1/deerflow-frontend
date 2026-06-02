# DeerFlow Frontend-Yuan 二次开发架构文档（供 Claude Code 使用）

# 项目目标

当前项目基于 Bytedance 开源项目 DeerFlow 进行二次开发。

开发策略：

```text
官方 frontend           → 保持原版
frontend-yuan          → 独立定制开发版本
```

frontend-yuan 已经：

* 独立复制完成
* 独立端口运行
* 不影响官方 frontend
* 用于长期 Agent IDE 化开发

当前目标：

```text
将 DeerFlow 从默认聊天界面改为定制的界面
```



---

# 当前运行架构

```text
Browser
   ↓
frontend-yuan (Next.js)
   ↓
LangGraph Runtime API
   ↓
Backend Agent Runtime
```

当前：

```text
frontend-yuan
```

运行在：

```text
localhost:3001
```

backend 由 docker-compose 提供。

---

# 技术栈

## Frontend

* Next.js 16
* React 19
* TypeScript
* TailwindCSS
* Radix UI
* App Router

## Runtime

* LangGraph SDK
* SSE Streaming
* Agent Event Runtime

## Backend

* Python
* LangGraph
* FastAPI
* Docker Compose

---

# 当前开发原则

# 第一原则

```text
不要破坏 DeerFlow Runtime Core
```

只扩展 UI 和 Renderer。

---

# 第二原则

```text
不要长期直接修改官方组件
```

新增代码放：

```text
src/yuan
```

---

# 第三原则

```text
最小侵入式开发
```

能新增：
不要覆盖。

能注入：
不要重写。

---

# 当前目录结构分析

# App Router 层

```text
src/app
```

作用：

* Route
* Layout
* Page Shell

重要目录：

```text
src/app/workspace
```

这是 Agent Workspace 页面入口。

核心文件：

```text
src/app/workspace/workspace-content.tsx
```

这是整个 Workspace Runtime UI 容器。

---

# Workspace Renderer 层

```text
src/components/workspace
```

这是 DeerFlow 的：

```text
Agent Runtime Renderer
```

负责：

* Chat UI
* Message Renderer
* Artifact Renderer
* Agent UI
* Sidebar
* Streaming 状态显示

---

# 当前关键模块

## chats/

```text
src/components/workspace/chats
```

作用：

* 消息发送
* thread runtime
* stream lifecycle

关键文件：

```text
use-thread-chat.ts
```

功能：

* thread_id 管理
* new thread 生命周期
* URL 与 thread 同步
* chat session runtime

重要：

不要轻易修改其生命周期逻辑。

---

## messages/

```text
src/components/workspace/messages
```

作用：

消息渲染系统。

包括：

* markdown
* token usage
* subtask
* message group
* stream message
* citation

这是后续 UI 定制核心区域之一。

---

## artifacts/

```text
src/components/workspace/artifacts
```

作用：

Artifact Workspace。

DeerFlow 不是纯 Chat。

而是：

```text
Agent + Workspace + FileSystem
```

artifact 用于：

* markdown
* html
* report
* code
* preview
* generated content

---

## agents/

```text
src/components/workspace/agents
```

作用：

Agent 展示层。

后续将扩展：

* multi-agent
* workflow-agent
* sub-agent
* agent status

---

# Core Runtime 层（最核心）

```text
src/core
```

这是：

```text
DeerFlow Runtime Engine
```

不是 UI。

---

# Core 架构分析

## core/api

```text
src/core/api
```

作用：

网络通信层。

包括：

* fetcher
* api-client
* stream-mode
* SSE streaming

关键文件：

```text
stream-mode.ts
```

当前支持：

```text
messages
updates
events
tasks
checkpoints
debug
custom
```

说明：

DeerFlow 基于 LangGraph Event Stream。

不是普通 chat stream。

---

## core/threads

```text
src/core/threads
```

作用：

Thread Runtime。

包括：

* 会话生命周期
* 历史恢复
* stream merge
* token usage
* thread export

这是 Runtime 核心。

不要轻易修改。

---

## core/tasks

```text
src/core/tasks
```

作用：

Task Runtime。

DeerFlow 本质：

```text
Agent Task System
```

不是普通聊天。

后续将扩展：

* task timeline
* workflow graph
* subtask runtime
* execution visualization

---

## core/artifacts

```text
src/core/artifacts
```

作用：

Artifact Runtime。

包括：

* artifact loader
* artifact preview
* markdown rendering
* html rendering
* code rendering

---

## core/uploads

```text
src/core/uploads
```

作用：

上传系统。

包括：

* drag upload
* prompt file
* attachment runtime

---

# DeerFlow Runtime 真正数据流

```text
用户输入
    ↓
use-thread-chat
    ↓
threads/api
    ↓
LangGraph Backend
    ↓
SSE Event Stream
    ↓
stream parser
    ↓
thread runtime update
    ↓
message renderer
    ↓
workspace UI 更新
```

---

# DeerFlow 真正核心

核心不是：

```text
聊天 UI
```

而是：

```text
Runtime Event Stream
```

UI 只是：

```text
event → renderer
```

---

# 当前高危区域（不要轻易修改）

以下文件属于 Runtime Core：

## 高危文件

```text
src/components/workspace/chats/use-thread-chat.ts
```

```text
src/components/workspace/message-list.tsx
```

```text
src/app/workspace/workspace-content.tsx
```

```text
src/core/api/stream-mode.ts
```

```text
src/core/threads/*
```

```text
src/core/api/fetcher.ts
```

不要直接重构这些文件。

---

# 推荐扩展策略

# 正确方式

新增：

```text
src/yuan
```

结构：

```text
src/yuan
 ├── agents
 ├── components
 ├── panels
 ├── runtime
 ├── tasks
 ├── hooks
 ├── services
 └── stores
```

---

# 推荐第一批开发功能

## 第一优先级（安全）

### workspace-header

文件：

```text
src/components/workspace/workspace-header.tsx
```

适合：

* branding
* logo
* agent status
* runtime status
* workspace switch

---

### workspace-sidebar

文件：

```text
src/components/workspace/workspace-sidebar.tsx
```

适合：

* agent menu
* navigation
* task navigation

---

### welcome 页面

文件：

```text
src/components/workspace/welcome.tsx
```

---

## 第二优先级（Agent IDE）

### Task Panel

未来方向：

```text
Task Timeline
Workflow Graph
Subtask Tree
```

---

### Agent Panel

未来方向：

```text
Multi-Agent Visualization
```

---

### Tool Call Renderer

未来方向：

```text
Browser Tool
Python Tool
Workflow Tool
Research Tool
```

---

# 当前开发策略（Claude Code 必须遵守）

# 必须遵守

## 1

不要重构 Runtime Core。

---

## 2

优先新增组件。

不要覆盖官方组件。

---

## 3

新增代码优先放：

```text
src/yuan
```

---

## 4

不要修改：

```text
thread lifecycle
stream lifecycle
SSE parser
```

---

## 5

当前阶段：

重点是：

```text
Renderer 扩展
```

不是 Runtime 重构。

---

# frontend-yuan 环境说明

当前：

```text
frontend-yuan
```

独立运行。

使用：

```text
.env.local
```

与官方 frontend 环境隔离。

端口：

```text
3001
```

---

# 当前最终目标

frontend-yuan 目标不是：

```text
ChatGPT Clone
```

而是：

```text
Agent Operating System
Agent IDE
Workflow Runtime UI
```

参考方向：

```text
Cursor + OpenHands + LangGraph + Workflow IDE
```

---

# Claude Code 工作模式

Claude Code 必须：

# 每次只修改一个功能区域

不要全局重构。

---

# 推荐开发方式

例如：

```text
目标：
新增 Agent Task Panel

要求：
1. 不修改 Runtime Core
2. 新组件放到 src/yuan
3. 使用 Tailwind + shadcn/ui
4. 保持 streaming 兼容
5. 不影响 thread lifecycle
6. 给出完整 diff
```

---

# 当前阶段建议

优先开发：

1. branding
2. workspace header
3. sidebar
4. task panel
5. tool call visualization
6. agent runtime visualization

暂时不要：

* 重构 streaming
* 重构 thread runtime
* 改写 core/api
* 改写 LangGraph stream lifecycle

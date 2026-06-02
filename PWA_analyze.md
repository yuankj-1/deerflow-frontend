# PWA Mobile Runtime Analysis — DeerFlow Frontend (frontend-yuan)

> 分析日期：2026-06-02
> 分析范围：/home/front-end/yuan-front-end/frontend-yuan
> 目标：将 DeerFlow 改造为 Android PWA 可用的 Mobile-First Runtime UI
> 原则：不修改 backend / runtime / workflow / message system

---

## 1. 当前移动端问题总览

| 类别 | 严重度 | 问题数 | 核心风险 |
|------|--------|--------|----------|
| Viewport | **Critical** | 4 | 无 dvh、无 viewport-fit、h-screen 在移动端失效 |
| Keyboard | **Critical** | 3 | 无 visualViewport API、欢迎模式 absolute 定位冲突 |
| Scroll | **High** | 4 | 多层滚动、body scroll 未锁定、无 momentum |
| Overflow | **High** | 5 | Code block / table / tool call / markdown 横向溢出 |
| Safe-area | **High** | 2 | 仅 brand-footer 有 safe-bottom，input 无 |
| Sidebar | **Medium** | 3 | Sheet 可用但占宽过大、缺失 Android back 拦截 |
| Input | **Medium** | 3 | 发送按钮 touch area 偏小、无键盘避让 |
| PWA Ready | **Critical** | 5 | 无 manifest / SW / theme-color / apple-mobile-web-app |

---

## 2. 当前 Layout 风险分析

### 2.1 Layout 层级

```
<html> (无 viewport-fit, 无 theme-color)
  <body> (无 overflow:hidden)
    <ThemeProvider>
      <AppThemeProvider>
        <I18nProvider>
          <QueryClientProvider>
            <SidebarProvider className="h-screen">   ← 风险点 1
              <WorkspaceSidebar />
              <SidebarInset className="min-w-0">     ← 风险点 2
                {children}
              </SidebarInset>
            </SidebarProvider>
          </QueryClientProvider>
```

### 2.2 风险点详解

#### 风险 1：`h-screen` 在移动端失效

- 文件：[src/app/workspace/workspace-content.tsx:27](src/app/workspace/workspace-content.tsx#L27)
- 问题：`className="h-screen"` 使用 `100vh`，移动浏览器地址栏收缩/展开时 `100vh` 不会自动更新
- 安卓 Chrome 地址栏隐藏/显示导致实际可视高度变化，`100vh` 保持不变 → 底部被截断或留白
- **修复方向**：使用 `h-dvh`（dynamic viewport height）或 `100dvh`

#### 风险 2：`min-w-0` 不足以保证不溢出

- 文件：[src/app/workspace/workspace-content.tsx:29](src/app/workspace/workspace-content.tsx#L29)
- `min-w-0` 仅阻止 flex 子元素扩展，不阻止内部内容溢出
- 需要配合 `overflow-x-hidden` 和内部元素的 `max-w-full`

#### 风险 3：body 无 overflow 控制

- 文件：[src/app/layout.tsx:22](src/app/layout.tsx#L22)
- `<body>` 无任何 overflow 限制
- 移动端 body 可独立滚动 → 双滚动条问题
- 需在 workspace 路由加 `body { overflow: hidden; }` 或使用 `document.body.style.overflow`

#### 风险 4：缺少 viewport meta tag

- 文件：[src/app/layout.tsx](src/app/layout.tsx)
- metadata 仅设置 title/description，无 `viewport` 配置
- Next.js App Router 默认 viewport 不含 `viewport-fit=cover`
- PWA standalone 模式需要 `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=1, user-scalable=no">`

---

## 3. 当前 Workspace 风险分析

### 3.1 Workspace 布局结构（Chat Page）

```
ChatBox (ResizablePanelGroup)          ← 风险点 5
  ResizablePanel id="chat"             ← 主聊天区
    div.relative.flex.size-full
      header (absolute top-0, z-30)   ← 12px 高度
      main.flex.flex-col               ← 主内容区
        MessageList (StickToBottom)    ← 滚动消息
        InputBox (absolute 或 relative) ← 输入区
  ResizableHandle                     ← 拖拽分隔
  ResizablePanel id="artifacts"       ← 右侧 artifacts 面板
```

### 3.2 消息列表宽度

- 文件：[src/components/workspace/messages/message-list.tsx:270](src/components/workspace/messages/message-list.tsx#L270)
- `max-w-(--container-width-md)` = `calc(var(--spacing) * 204)`
- 此宽度在移动端（~375px viewport）仍然适用，但内部 markdown/code block 可能超出

### 3.3 风险点详解

#### 风险 5：ResizablePanelGroup 无移动端处理

- 文件：[src/components/workspace/chats/chat-box.tsx:104-176](src/components/workspace/chats/chat-box.tsx#L104-L176)
- `orientation="horizontal"` 固定水平分割
- Artifact 面板打开时占 40%，在 375px 屏幕上仅剩 225px 给聊天
- **修复方向**：移动端 artifact 改为全屏 overlay 或 bottom sheet

#### 风险 6：Welcome 模式 vertical centering

- 文件：[src/app/workspace/chats/[thread_id]/page.tsx:182](src/app/workspace/chats/[thread_id]/page.tsx#L182)
- `-translate-y-[calc(50vh-96px)]` 使用 `vh` 单位
- 键盘弹出时 viewport 缩小 → 输入框上移过多 → 可能超出可视区域
- **修复方向**：移动端禁用 welcome 垂直居中，始终 bottom-anchored

#### 风险 7：Header 透明/模糊切换

- 文件：[src/app/workspace/chats/[thread_id]/page.tsx:133-139](src/app/workspace/chats/[thread_id]/page.tsx#L133-L139)
- Welcome 模式：`bg-background/0` 全透明
- 非 Welcome 模式：`bg-background/80 backdrop-blur`
- 移动端 backdrop-blur 性能消耗大，低端安卓可能卡顿
- **修复方向**：移动端 header 用纯色背景 `bg-background` 替代 backdrop-blur

---

## 4. 当前 Keyboard 风险分析

### 4.1 键盘行为总览

| 场景 | 当前行为 | 预期行为 | 风险 |
|------|----------|----------|------|
| 安卓键盘弹出 | 无处理 | 输入框固定在键盘上方 | **Critical** |
| iOS 键盘弹出 | 无处理 | 输入框固定在键盘上方 | **Critical** |
| Welcome 模式 + 键盘 | absolute 定位冲突 | 切换为 bottom-anchored | **High** |
| 流式输出 + 键盘 | 可能抖动 | 仅消息区滚动 | **Medium** |
| viewport resize | 无监听 | visualViewport API | **Critical** |

### 4.2 风险点详解

#### 风险 8：完全缺少键盘避让逻辑

- 当前项目零键盘处理代码
- 无 `visualViewport` API 使用
- 无 `window.addEventListener('resize')` 监听 viewport 变化
- 安卓 `window.visualViewport` 可以获取键盘占用的准确高度

```js
// 当前缺失的关键逻辑
visualViewport.addEventListener('resize', () => {
  const keyboardHeight = window.innerHeight - visualViewport.height;
  // 调整 input bottom offset = keyboardHeight
});
```

#### 风险 9：安卓键盘 `adjustResize` vs `adjustPan`

- 安卓默认行为因 WebView 版本而异
- `adjustResize`：缩小 content area → input 自动上移（期望行为）
- `adjustPan`：整体平移页面 → header 被推出屏幕（当前可能遇到）
- Chrome Android 默认是 `adjustResize`，但部分厂商 ROM 不同
- PWA standalone 模式行为可能与浏览器 tab 模式不同

#### 风险 10：Welcome 模式 absolute 定位 + 键盘

- 文件：[src/app/workspace/chats/[thread_id]/page.tsx:175-176](src/app/workspace/chats/[thread_id]/page.tsx#L175-L176)
- `isWelcomeMode ? "absolute" : "relative"`
- absolute + `-translate-y-[calc(50vh-96px)]` → 键盘弹出时 viewport 变化导致重算
- 可能将 input 推到屏幕上方甚至不可见区域
- **修复方向**：移动端永远使用 `relative` 模式，input 固定在消息列表下方

---

## 5. 当前 Scroll 风险分析

### 5.1 Scroll 层级分析

```
层级 1: body (无 overflow 控制)          ← 潜在滚动源
层级 2: Conversation (StickToBottom)    ← 主消息滚动区
  - overflow-y-hidden + 内部 scroll container
层级 3: SidebarContent (overflow-auto)  ← 侧边栏独立滚动
层级 4: CodeBlock (overflow-auto)       ← 代码块独立滚动
```

### 5.2 风险点详解

#### 风险 11：Body scroll 未锁定

- 移动端 body 可独立于消息区滚动
- 下拉刷新（PWA 不应有）可能触发
- 双指缩放可能被触发（无 `user-scalable=no`）
- **修复方向**：workspace 路由设置 `document.body.style.overflow = 'hidden'` + `overscroll-behavior: none`

#### 风险 12：StickToBottom 与移动端 momentum scroll 冲突

- 文件：[src/components/ai-elements/conversation.tsx:12-20](src/components/ai-elements/conversation.tsx#L12-L20)
- `use-stick-to-bottom` 库处理自动滚底
- 移动端 momentum scrolling（惯性滚动）可能触发不合时宜的"滚到底"检测
- 用户手动上滑读历史时，新消息到来会打断阅读

#### 风险 13：多层 overflow-auto

- SidebarContent: `overflow-auto`（[src/components/ui/sidebar.tsx:378](src/components/ui/sidebar.tsx#L378)）
- CodeBlock: `overflow-auto`（[src/components/ai-elements/code-block.tsx:113](src/components/ai-elements/code-block.tsx#L113)）
- Conversation: `overflow-y-hidden` + 内部 scroll
- 移动端触摸滚动嵌套时表现不一致：用户可能卡在 code block 内无法滚动消息

#### 风险 14：overscroll-behavior 缺失

- 无 `overscroll-behavior: none` 或 `overscroll-behavior-y: contain`
- 消息滚动到顶部/底部时会触发 body 滚动或页面弹跳（rubber-banding）
- PWA standalone 模式下 rubber-banding 不应出现

---

## 6. 当前 Overflow 风险分析

### 6.1 横向溢出风险源

| 来源 | 文件 | 风险原因 |
|------|------|----------|
| Code Block | [code-block.tsx](src/components/ai-elements/code-block.tsx) | 长代码行 + `whitespace-pre-wrap` 可换行但长 token 仍溢出 |
| Markdown Table | Streamdown 渲染 | 表格无 `overflow-x-auto` wrapper |
| Tool Call URL | [message-group.tsx](src/components/workspace/messages/message-group.tsx) | URL 长文本不换行 |
| Tool Call JSON | [message-group.tsx](src/components/workspace/messages/message-group.tsx) | 搜索结果 JSON 无截断 |
| Message Content | [message.tsx](src/components/ai-elements/message.tsx) | `max-w-full` 但有 `min-w-0` + flex，内部可能溢出 |

### 6.2 风险点详解

#### 风险 15：Code Block 横向溢出

- 文件：[src/components/ai-elements/code-block.tsx:113](src/components/ai-elements/code-block.tsx#L113)
- 代码块有 `overflow-auto`（正确），但外层 `.group` div 使用 `size-full overflow-hidden`
- 在移动端窄屏（375px），带行号的代码块仍需横向滚动
- Shiki 渲染的 `<pre>` 元素内 `<code>` 使用 `whitespace-pre-wrap`（好的），但行号 `min-w-10` + `mr-4` + 代码内容仍可能溢出

#### 风险 16：Markdown 渲染无 overflow 保护

- Markdown 通过 Streamdown 渲染（文件：[src/components/ai-elements/message.tsx:21](src/components/ai-elements/message.tsx#L21)）
- 无 table wrapper → 表格无 `overflow-x-auto`
- 无 image max-width 限制（全局 CSS 有 `max-w-full`，但不确定 Streamdown 是否应用）

#### 风险 17：Tool Call 结果无截断

- 文件：[src/components/workspace/messages/message-group.tsx:456-467](src/components/workspace/messages/message-group.tsx#L456-L467)
- `web_search` 搜索结果 URL 链接无 `truncate` 或 `break-all`
- `image_search` 图片 grid 无 responsive 处理（`size-24` 固定）

---

## 7. 当前 Safe-Area 风险分析

### 7.1 Safe-area 现状

| 组件 | safe-area 支持 | 文件 |
|------|----------------|------|
| BrandFooter | `safe-bottom` ✓ | [brand-footer.tsx:3](src/components/workspace/brand-footer.tsx#L3) |
| Agent Portal | `safe-bottom` ✓ | [agents/page.tsx:49](src/app/workspace/agents/page.tsx#L49) |
| Chat Input | 无 ✗ | [page.tsx:173-178](src/app/workspace/chats/[thread_id]/page.tsx#L173-L178) |
| Header | 无 `safe-top` ✗ | — |
| Sidebar | 无 ✗ | — |

### 7.2 风险点详解

#### 风险 18：Input 区域无 safe-area-inset-bottom

- 文件：[src/app/workspace/chats/[thread_id]/page.tsx:175](src/app/workspace/chats/[thread_id]/page.tsx#L175)
- `pb-4` 固定 16px padding，不是 `env(safe-area-inset-bottom)`
- iPhone X+ 底部有 34px home indicator 区域 → input 提交按钮被遮挡
- Android gesture navigation 也有类似底部条
- **修复方向**：input container 加 `pb-[env(safe-area-inset-bottom,16px)]`

#### 风险 19：无 safe-area-inset-top

- PWA standalone 模式有状态栏
- 刘海屏 / 挖孔屏顶部需要 padding
- Header 当前无 `pt-[env(safe-area-inset-top)]`
- **修复方向**：workspace header + sidebar header 加 safe-top

#### 风险 20：Safe-area CSS 实现仅限 @supports

- 文件：[src/styles/globals.css:378-382](src/styles/globals.css#L378-L382)
- `.safe-bottom` 在 `@supports (padding-bottom: env(safe-area-inset-bottom))` 内
- 不支持的浏览器静默失败（可接受）
- 但 `safe-bottom` 只用 `padding-bottom`，未设置 `min-height` 或 `box-sizing` 保护

---

## 8. Sidebar Mobile 改造方案

### 8.1 当前状态

- 文件：[src/components/ui/sidebar.tsx:183-205](src/components/ui/sidebar.tsx#L183-L205)
- breakpoint ≤ 767px 时 mobile sidebar 渲染为 Sheet（Radix Dialog 实现）
- Sheet 从左侧滑入，宽度 `SIDEBAR_WIDTH_MOBILE = "18rem"` (288px)
- Sheet 打开时 backdrop 遮盖内容
- 通过 `setOpenMobile` 控制开关

### 8.2 需要改造的点

| 问题 | 当前 | 目标 | 优先级 |
|------|------|------|--------|
| Sheet 宽度 | 288px (18rem) | ~280px 或 85vw | Medium |
| Close on swipe | 无 | 左划关闭 | Medium |
| Android back button | 无拦截 | Sheet open 时 back 关闭 Sheet | High |
| 遮罩层透明度 | Radix 默认 | 增加半透明工业风遮罩 | Low |
| Sheet 内滚动 | overflow-auto | momentum 滚动 | Low |
| z-index | 10 (sidebar container) | 确保高于 header (30) | **High** |

### 8.3 改造方案

```css
/* 目标移动端 sidebar */
.sidebar-sheet {
  width: min(85vw, 300px);
  max-width: 100vw;
  overscroll-behavior-y: contain;
  -webkit-overflow-scrolling: touch;
}
```

**Android back button 拦截**：
- 使用 `history.pushState` + `popstate` 事件
- Sheet 打开时 push 一个空 state
- popstate 触发时关闭 Sheet（不真正返回上一页）

**z-index 调整**：
- 当前 sidebar z-10，header z-30
- Sheet overlay 需要 z-50 以确保覆盖 header

---

## 9. Workspace Mobile 改造方案

### 9.1 消息区宽度

当前：[src/components/workspace/messages/message-list.tsx:270](src/components/workspace/messages/message-list.tsx#L270)

```css
/* 当前 */
max-w-(--container-width-md) /* = calc(var(--spacing) * 204) */

/* 目标 */
max-w-full mx-auto px-4
/* 或手机上 max-w-[100vw] */
```

移动端不需要 container 宽度限制。`px-4` (16px) padding 足够。

### 9.2 ChatBox ResizablePanelGroup

- 文件：[src/components/workspace/chats/chat-box.tsx](src/components/workspace/chats/chat-box.tsx)
- 移动端方案：
  1. 检测 `isMobile` → 隐藏 `ResizableHandle`
  2. Artifact 面板改为全屏 bottom sheet / overlay
  3. 通过按钮触发而非拖拽

### 9.3 MessageList padding 优化

- 当前顶部 `pt-8` (32px)，消息间距 `gap-8` (32px)
- 移动端：顶部 `pt-4`，消息间距 `gap-4`
- 底部 padding：需包含 input 高度 + keyboard 高度

### 9.4 Header 移动端改造

- 高度从 `h-12` (48px) 降到 `h-11` (44px) 移动端
- 欢迎模式 header 背景保持纯色 `bg-background`（去掉 backdrop-blur）
- 1px bottom border 替代 shadow

---

## 10. Input Area Mobile 改造方案

### 10.1 当前问题清单

1. Welcome 模式 absolute 定位 + vh-based translate → 键盘冲突
2. 无 `safe-area-inset-bottom` padding
3. textarea 无 `rows` 限制 → 可能过高
4. 发送按钮 touch area 偏小（`size-7`）
5. 附件按钮在移动端操作不便
6. 无键盘弹起时的 scroll-to-bottom

### 10.2 改造方案

#### 移动端 input container

```css
/* 目标 */
.mobile-input-container {
  position: sticky;         /* 或 fixed */
  bottom: 0;
  left: 0;
  right: 0;
  padding-bottom: max(16px, env(safe-area-inset-bottom));
  padding-left: max(12px, env(safe-area-inset-left));
  padding-right: max(12px, env(safe-area-inset-right));
  background: var(--background);
  z-index: 20;
}
```

#### 键盘避让

```js
// 需添加的 hook：useKeyboardHeight
useEffect(() => {
  const vv = window.visualViewport;
  if (!vv) return;
  
  const handler = () => {
    const keyboardH = window.innerHeight - vv.height;
    // 调整 input container bottom = keyboardH
    // 同时 scrollToBottom 消息列表
  };
  
  vv.addEventListener('resize', handler);
  return () => vv.removeEventListener('resize', handler);
}, []);
```

#### Send button touch area

- 最小 44x44px（iOS HIG）/ 48x48px（Material Design）
- 当前 `size-7` = 28px → 改为最小 `size-11` (44px) 移动端

#### 附件菜单

- 当前：hover 菜单（`PromptInputActionMenu`）
- 移动端：改为长按或独立按钮，底部 sheet 选择"拍照/相册/文件"

#### Mobile 禁用 welcome 垂直居中

```tsx
// page.tsx 改造
const isMobile = useIsMobile();

// 移动端永远 bottom-anchored, 不用 absolute
const inputPosition = isMobile ? "relative" : (isWelcomeMode ? "absolute" : "relative");
```

---

## 11. Tool Call Mobile 改造方案

### 11.1 当前问题

- Tool call 在 `ChainOfThought` 中展开渲染
- 搜索结果、URL、文件路径可横向溢出
- 代码块 (bash) 在窄屏需要横向滚动
- 所有 tool call 默认展开 → 移动端占用大量垂直空间

### 11.2 改造方案

#### 移动端默认折叠

```tsx
// message-group.tsx 改造
const isMobile = useIsMobile();
const [showAbove, setShowAbove] = useState(
  isMobile ? false : env.NEXT_PUBLIC_STATIC_WEBSITE_ONLY === "true"
);
```

移动端所有 historical tool calls（非 streaming 的）默认折叠。

#### 最后一个 streaming tool call 仍默认展开

- `isLast && isLoading` → 保持展开（用户需要看到实时进度）

#### Tool call card 宽度

- 当前 ChainOfThought 有 `rounded-lg border p-0.5`
- 移动端加 `max-w-full overflow-x-hidden`

#### Code block in tool call

- [message-group.tsx:648-653](src/components/workspace/messages/message-group.tsx#L648-L653)
- bash command code block `className="mx-0 cursor-pointer border-none px-0"`
- 移动端加 `max-w-[calc(100vw-80px)]` 防止溢出

#### Search result URL 截断

```css
.mobile-tool-url {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```

---

## 12. Mobile Layout 重构方案

### 12.1 目标布局架构

```
┌─────────────────────────────┐
│  Status Bar (safe-area-top) │ ← PWA standalone
├─────────────────────────────┤
│  Header (44px, z-30)        │ ← 固定顶部
├─────────────────────────────┤
│                             │
│  Message Area               │ ← 唯一滚动区
│  (flex-1, overflow-y-auto)  │    -webkit-overflow-scrolling: touch
│                             │   overscroll-behavior-y: contain
│                             │
├─────────────────────────────┤
│  Input Area                 │ ← 固定底部
│  (sticky/fixed bottom-0)    │   safe-area-inset-bottom
│  z-20                       │   keyboard-aware
└─────────────────────────────┘
│  Navigation Bar (gesture)   │ ← safe-area-inset-bottom
└─────────────────────────────┘
```

### 12.2 CSS Custom Properties 需添加

```css
:root {
  --safe-area-inset-top: env(safe-area-inset-top, 0px);
  --safe-area-inset-bottom: env(safe-area-inset-bottom, 0px);
  --safe-area-inset-left: env(safe-area-inset-left, 0px);
  --safe-area-inset-right: env(safe-area-inset-right, 0px);
  --keyboard-height: 0px;  /* JS 动态更新 */
}
```

### 12.3 Body scroll lock（workspace 路由）

```css
/* 注入到 workspace layout */
body.workspace-route {
  overflow: hidden;
  overscroll-behavior: none;
  -webkit-overflow-scrolling: auto;
  height: 100dvh;
  width: 100vw;
}
```

### 12.4 单一滚动区原则

```css
.messages-scroll-area {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-y: contain;
  /* 隐藏滚动条但保持可滚动 */
  scrollbar-width: none;
}
.messages-scroll-area::-webkit-scrollbar {
  display: none;
}
```

---

## 13. PWA Readiness 分析

### 13.1 当前缺失清单

| 要求 | 状态 | 优先级 |
|------|------|--------|
| `manifest.json` | **不存在** | Critical |
| Service Worker | **不存在** | Critical |
| `<meta viewport-fit=cover>` | **不存在** | Critical |
| `<meta apple-mobile-web-app-capable>` | **不存在** | High |
| `<meta apple-mobile-web-app-status-bar-style>` | **不存在** | High |
| `<meta theme-color>` | **不存在** | High |
| `<link rel="apple-touch-icon">` | **不存在** | High |
| `favicon.ico` | 存在 | OK |
| Install prompt UI | **不存在** | Medium |
| Offline fallback | **不存在** | Medium |
| HTTPS (localhost dev) | OK | OK |

### 13.2 manifest.json 关键字段

```json
{
  "name": "安全生产隐患管理系统",
  "short_name": "安全管家",
  "start_url": "/workspace/agents",
  "display": "standalone",
  "background_color": "#f7f7f5",
  "theme_color": "#1a1a1a",
  "orientation": "portrait-primary",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icons/icon-512-maskable.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

### 13.3 Service Worker 策略

- **第一阶段（当前）**：不实现 SW
- **第二阶段**：基础 SW — 缓存静态资源 (CSS/JS/fonts)
- **第三阶段**：离线 fallback 页面
- **不建议**：缓存 API 响应（runtime/thread 状态不应离线缓存）

---

## 14. Android PWA 风险点

### 14.1 Android 特有风险

| 风险 | 说明 | 缓解 |
|------|------|------|
| **Chrome 版本差异** | Android 5-13 Chrome 行为不一致 | 最低支持 Chrome 90+ |
| **WebView vs Chrome** | TWA 使用 WebView，行为不同 | 优先测试 Chrome PWA |
| **keyboard resize** | 三星/Huawei 厂商 ROM 键盘行为不同 | visualViewport API 兜底 |
| **status bar color** | `theme-color` 在旧版无效 | 同时设置 `<meta name="theme-color">` + manifest `theme_color` |
| **navigation gestures** | Android 10+ 全屏手势与 PWA 冲突 | `display: standalone` 保留系统手势 |
| **back button** | Android back 按钮默认退出 PWA | 拦截 back：sidebar 关闭 / dialog 关闭 / 确认离开 |
| **字体渲染** | 中文字体在不同 ROM 上渲染差异 | `-webkit-font-smoothing: antialiased` |
| **overscroll glow** | Android 原生 overscroll 效果不统一 | `overscroll-behavior: none` |

### 14.2 三星/华为特殊处理

```css
/* 三星 One UI */
@supports (-webkit-overflow-scrolling: touch) {
  .messages-scroll-area {
    -webkit-overflow-scrolling: touch;
  }
}

/* 华为 EMUI 键盘避开 */
/* visualViewport API 覆盖所有场景 */
```

### 14.3 TWA (Trusted Web Activity) 考虑

- 当前不做 TWA
- PWA → TWA 升级路径保留
- `manifest.json` 使用 `display: standalone`（不是 `fullscreen`）

---

## 15. 推荐移动端 UI 架构

### 15.1 组件树移动端适配

```
MobileLayout                             ← 新增
├── MobileSafeTop (pt-safe-top)         ← 新增
├── MobileHeader (44px, z-30)           ← 改造现有 header
├── MobileMain (flex-1, single-scroll)  ← 改造现有 main
│   ├── MessageList (100vw, px-4)       ← 改造
│   └── (no ResizablePanelGroup)        ← 条件隐藏
├── MobileInputBar (sticky bottom-0)    ← 改造现有 InputBox
│   ├── safe-area-inset-bottom
│   └── keyboard-aware offset
└── MobileDrawer (Sheet sidebar)        ← 现有，需微调
```

### 15.2 响应式断点

| 断点 | 宽度 | 目标设备 |
|------|------|----------|
| `mobile` | < 768px | 手机竖屏 |
| `tablet` | 768px - 1024px | 平板竖屏 |
| `desktop` | > 1024px | 桌面/平板横屏 |

### 15.3 移动端专用 Hooks

```typescript
// hooks/use-keyboard-height.ts
function useKeyboardHeight(): number

// hooks/use-safe-area.ts  
function useSafeArea(): { top: number; bottom: number; left: number; right: number }

// hooks/use-mobile-viewport.ts
function useMobileViewport(): { width: number; height: number; isKeyboardOpen: boolean }
```

### 15.4 移动端 CSS 变量

```css
:root {
  --mobile-header-height: 44px;
  --mobile-input-min-height: 52px;
  --mobile-input-max-height: 120px;
  --mobile-touch-target-min: 44px;
  --mobile-message-padding-x: 16px;
  --mobile-message-gap: 16px;
}
```

---

## 16. 推荐 PWA 开发顺序

### Phase 0: Prerequisites（不写代码，仅分析 — 当前阶段）

- [ ] PWA_analyze.md（本文档）
- [ ] 确认所有风险点被团队理解
- [ ] 确定 design token / 断点 / 移动端色彩规范

### Phase 1: Mobile Viewport Foundation（最高优先级）

- [ ] 添加 viewport meta（`viewport-fit=cover`）
- [ ] 添加 `theme-color` meta
- [ ] `h-screen` → `h-dvh` 全局替换
- [ ] Body scroll lock（workspace 路由）
- [ ] Safe-area CSS 全局化
- [ ] `overscroll-behavior: none`

### Phase 2: Input Area Fix

- [ ] 实现 `useKeyboardHeight` hook
- [ ] Input container `safe-area-inset-bottom`
- [ ] 移动端禁用 welcome 垂直居中
- [ ] Send button touch area 扩大到 44px
- [ ] visualViewport resize 监听

### Phase 3: Single Scroll System

- [ ] 消息区为唯一滚动区
- [ ] `-webkit-overflow-scrolling: touch`
- [ ] Nested scroll 修复（code block, sidebar）
- [ ] Scroll-to-bottom 在键盘弹出时保持

### Phase 4: Overflow Protection

- [ ] Code block max-width + horizontal scroll
- [ ] Table overflow-x-auto wrapper
- [ ] Tool call URL truncation
- [ ] Tool call mobile 默认折叠

### Phase 5: Sidebar Mobile Polish

- [ ] Android back button 拦截
- [ ] Swipe to close
- [ ] z-index 修复
- [ ] Sheet 宽度调整

### Phase 6: Workspace Mobile Optimization

- [ ] ResizablePanelGroup 移动端禁用
- [ ] Artifact panel → bottom sheet
- [ ] Header height/mobile styling
- [ ] Message spacing mobile optimization
- [ ] Agent portal grid single column mobile

### Phase 7: PWA Installability

- [ ] `manifest.json`
- [ ] Service Worker（基础缓存）
- [ ] `apple-touch-icon`
- [ ] Splash screen
- [ ] Install prompt UI

### Phase 8: Android PWA Polish

- [ ] WebView 兼容测试
- [ ] 三星/华为 ROM 测试
- [ ] Gesture navigation 兼容
- [ ] Font rendering 优化

---

## 17. 推荐 Mobile-First 重构顺序

### 17.1 不可破坏的约束

```
✗ 不修改 backend / API
✗ 不修改 runtime / LangGraph 客户端
✗ 不修改 thread/chat/session 生命周期  
✗ 不修改 stream 数据结构
✗ 不重构全局状态管理
```

### 17.2 改动优先级矩阵

| 优先级 | 改动类型 | 影响范围 | 风险 |
|--------|----------|----------|------|
| P0 | CSS 全局（viewport/safe-area/scroll） | globals.css, layout.tsx | 低 |
| P0 | Input 键盘避让 | input-box.tsx, chat page.tsx | 中 |
| P1 | 消息区单滚动 | conversation.tsx, message-list.tsx | 中 |
| P1 | Overflow 保护 | code-block.tsx, message-group.tsx | 低 |
| P2 | Sidebar mobile | sidebar.tsx | 低 |
| P2 | Header mobile | chat page.tsx | 低 |
| P2 | 响应式断点 | 多个组件 | 中 |
| P3 | PWA assets | manifest.json, icons | 低 |
| P3 | Service Worker | public/sw.js | 低 |

### 17.3 每个 Phase 的验证方式

- **Phase 1**：Chrome DevTools Device Mode + 真机 Android Chrome 打开
- **Phase 2**：Android 键盘弹出测试 + iOS Safari 测试
- **Phase 3**：消息发送 + 接收流 + 滚动行为
- **Phase 4**：长 code block / table / URL 测试
- **Phase 5**：Sidebar 打开/关闭 + Android back button
- **Phase 6**：全部 workspace 页面在 375px / 414px 宽度
- **Phase 7**：Chrome Lighthouse PWA audit
- **Phase 8**：三星/华为/小米真机测试

---

## 附录 A：关键文件索引

| 文件 | 用途 | 移动端风险 |
|------|------|------------|
| [src/app/layout.tsx](src/app/layout.tsx) | Root layout | 缺 viewport meta |
| [src/app/workspace/workspace-content.tsx](src/app/workspace/workspace-content.tsx) | Workspace wrapper | `h-screen` 不兼容 |
| [src/app/workspace/chats/[thread_id]/page.tsx](src/app/workspace/chats/%5Bthread_id%5D/page.tsx) | Chat page | Welcome absolute 定位 |
| [src/app/workspace/agents/page.tsx](src/app/workspace/agents/page.tsx) | Agent portal | Grid 断点可优化 |
| [src/components/ui/sidebar.tsx](src/components/ui/sidebar.tsx) | Sidebar | z-index + Android back |
| [src/components/ai-elements/conversation.tsx](src/components/ai-elements/conversation.tsx) | 滚动容器 | `overflow-y-hidden` |
| [src/components/ai-elements/code-block.tsx](src/components/ai-elements/code-block.tsx) | 代码块 | 横向溢出 |
| [src/components/workspace/input-box.tsx](src/components/workspace/input-box.tsx) | 输入框 | 无键盘处理 |
| [src/components/workspace/messages/message-group.tsx](src/components/workspace/messages/message-group.tsx) | Tool call | 默认展开、URL 溢出 |
| [src/components/workspace/messages/message-list.tsx](src/components/workspace/messages/message-list.tsx) | 消息列表 | max-width |
| [src/components/workspace/chats/chat-box.tsx](src/components/workspace/chats/chat-box.tsx) | Resizable | 移动端不适用 |
| [src/styles/globals.css](src/styles/globals.css) | 全局样式 | safe-area 不完整 |
| [src/hooks/use-mobile.ts](src/hooks/use-mobile.ts) | 移动端检测 | 768px breakpoint |

## 附录 B：Tailwind v4 移动端相关 class

```css
/* 当前使用 */
h-screen        → 100vh（移动端风险）
min-h-svh       → 100svh（兜底更好，当前 sidebar 使用）
h-dvh           → 100dvh（目标值，动态 viewport）
safe-bottom     → padding-bottom: env(safe-area-inset-bottom)
tap-feedback    → @media (pointer: coarse) active:scale(0.97)

/* 需添加 */
pt-safe         → padding-top: env(safe-area-inset-top)
pb-safe         → padding-bottom: env(safe-area-inset-bottom)
min-h-dvh       → min-height: 100dvh
max-h-dvh       → max-height: 100dvh
```

## 附录 C：DeerFlow 核心不变量（不可破坏）

以下保持原样：
- `useThreadStream` / `useSubmitThread` hook 签名
- `thread.messages` 数据结构
- `thread.isLoading` / `thread.error` 状态
- `LangGraph` 客户端 (`getAPIClient`)
- `MessageGroup` / `MessageList` 数据流
- `InputBox` 的 `onSubmit` / `onStop` 契约
- `PromptInput` 内部状态管理
- TanStack Query 缓存 key
- localStorage settings key 格式
- i18n key namespace

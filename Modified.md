# Modified.md — 工业风 UI 与视觉体系重构分析

> **状态**: 待确认
> **日期**: 2026-06-02
> **类型**: 视觉分析（尚未编码）

---

## 目录

1. [当前 DeerFlow 原生 UI 问题总览](#1-当前-deerflow-原生-ui-问题总览)
2. [Agents 页面问题分析](#2-agents-页面问题分析)
3. [Agent Card 问题分析](#3-agent-card-问题分析)
4. [Color System 问题分析](#4-color-system-问题分析)
5. [Theme System 问题分析](#5-theme-system-问题分析)
6. [Icon System 问题分析](#6-icon-system-问题分析)
7. [Typography 问题分析](#7-typography-问题分析)
8. [Spacing 问题分析](#8-spacing-问题分析)
9. [Layout / Workspace 视觉问题](#9-layout--workspace-视觉问题)
10. [Mobile 视觉问题](#10-mobile-视觉问题)
11. [工业风改造总体方案](#11-工业风改造总体方案)
12. [Design System 方案](#12-design-system-方案)
13. [Theme System 重构方案](#13-theme-system-重构方案)
14. [Agent Portal 重构方案](#14-agent-portal-重构方案)
15. [Agent Card 重构方案](#15-agent-card-重构方案)
16. [Icon System 升级方案](#16-icon-system-升级方案)
17. [Workspace 视觉升级方案](#17-workspace-视觉升级方案)
18. [Mobile UI 升级方案](#18-mobile-ui-升级方案)
19. [Animation 方案](#19-animation-方案)
20. [实施计划与风险](#20-实施计划与风险)

---

## 1. 当前 DeerFlow 原生 UI 问题总览

### 1.1 宏观问题

| 问题 | 严重度 | 说明 |
|------|--------|------|
| Demo/Playground 感强 | **高** | 整体 UI 呈现 AI SDK 示例风格，非企业产品 |
| 品牌感缺失 | **高** | 除标题文字外，无品牌色、无品牌元素 |
| 视觉层级弱 | 中 | 卡片、标题、背景层级拉不开 |
| 工业感缺失 | **高** | 当前为通用 SaaS 风格，非工业 AI 工作台 |
| 色彩单调 | 中 | 纯黑白主色 + 暖灰，无情感温度 |
| AI Workspace 气质缺失 | **高** | 更像后台管理系统，不像 AI Agent 工作台 |

### 1.2 当前技术架构

```
globals.css (OKLCH variables, :root/.dark)
    └── themes.css (3 data-theme variants)
            └── ThemeProvider (next-themes: light/dark class)
                    └── AppThemeProvider (data-theme attribute)
                            └── pages/components
```

- **Color space**: OKLCH（现代化，保持）
- **Base palette**: 暖灰 neutral（苍白，缺品牌感）
- **Primary**: 纯黑/纯白（无色彩倾向）
- **Theme variants**: industrial-dark / tech-blue / industrial-light

### 1.3 当前依赖

| 类别 | 库 | 版本 |
|------|-----|------|
| UI 框架 | shadcn/ui (new-york) | latest |
| 图标 | lucide-react | ^0.562.0 |
| 动画 | motion (Framer Motion v12+) | ^12.26.2 |
| CSS | Tailwind CSS v4 | ^4.0.15 |
| 主题 | next-themes | ^0.4.6 |

---

## 2. Agents 页面问题分析

### 2.1 文件定位

- **主页面**: `src/app/workspace/agents/page.tsx` (133 行) — 内联 Card 渲染
- **数据映射**: `src/core/agents/display.ts` (29 行) — 名称/图标映射
- **未使用组件**: `src/components/workspace/agents/agent-card.tsx` (153 行)
- **未使用 Gallery**: `src/components/workspace/agents/agent-gallery.tsx` (69 行)

### 2.2 页面布局问题

当前布局:
```
┌──────────────────────────────┐
│ Top bar (user + settings)    │ ← 仅右对齐，单薄
├──────────────────────────────┤
│                              │
│     [小 ShieldCheck]         │ ← 10x10 移动端过小
│   页面标题                   │ ← text-lg 无品牌感
│                              │
│  [card] [card]               │ ← gap-2.5 移动端拥挤
│  [card] [card]               │
│  [card]                      │
│                              │
├──────────────────────────────┤
│ 版权信息 (text-[10px])       │ ← 几乎不可见
└──────────────────────────────┘
```

具体问题:
1. **顶部栏单薄**: 仅右对齐用户头像+邮箱+设置，缺少导航上下文
2. **主区域 padding**: 移动端 `px-3 py-4` 过于紧凑
3. **图标容器过小**: 移动端 `h-10 w-10`，视觉重心弱
4. **标题样式单一**: `text-lg sm:text-2xl font-semibold tracking-tight`
5. **标题间距**: `mb-3 sm:mb-8`，3 和 8 差距过大
6. **底部版权过小**: `text-[10px] sm:text-xs`，几乎不可读

### 2.3 Grid 问题

```tsx
<div className="grid w-full max-w-6xl grid-cols-2 gap-2.5 
  sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-4">
```

| 问题 | 说明 |
|------|------|
| `max-w-6xl` (72rem) | 大屏卡片过宽，超出舒适阅读宽度 |
| `gap-2.5` 移动端 | 仅 10px，卡片挤在一起 |
| 固定列数切换 | 无 auto-fit，断点间过渡生硬 |
| 最小宽度 320px | 2 列每列仅 ~145px，卡片极窄 |

---

## 3. Agent Card 问题分析

### 3.1 当前 Card 代码

```tsx
<Card className="group flex flex-col transition-shadow hover:shadow-md">
  <CardHeader className="pb-1.5 sm:pb-3">
    <div className="flex items-center gap-1.5 sm:gap-2">
      <div className="bg-primary/10 text-primary flex h-6 w-6 sm:h-9 sm:w-9 
        shrink-0 items-center justify-center rounded-lg">
        <Icon className="h-3.5 w-3.5 sm:h-5 sm:w-5" />
      </div>
      <CardTitle className="truncate text-xs sm:text-base">
        {displayName}
      </CardTitle>
    </div>
    <CardDescription className="hidden sm:block sm:mt-2 sm:line-clamp-2 sm:text-sm">
      {description}
    </CardDescription>
  </CardHeader>
  <CardContent className="hidden">{/* tool badges */}</CardContent>
  <CardFooter className="mt-auto pt-1.5 sm:pt-3">
    <Button size="sm" className="w-full h-7 sm:h-8">进入</Button>
  </CardFooter>
</Card>
```

### 3.2 问题清单

| 问题 | 严重度 | 说明 |
|------|--------|------|
| 图标容器无色彩区分 | **高** | 所有 agent 共用 `bg-primary/10` |
| 卡片扁平 | **高** | 仅 hover 加 shadow-md |
| 描述移动端隐藏 | **中** | `hidden sm:block` |
| Tool badge 渲染但隐藏 | 低 | `className="hidden"` |
| 按钮同色 | 中 | 所有卡片 default 按钮 |
| 无 agent 专属氛围 | **高** | 5 个 agent 视觉完全一致 |
| 按钮权重弱 | 中 | `size="sm"` 无图标 |

### 3.3 核心缺陷

当前 Agent Card 本质是 **shadcn Card demo**——无定制、无品牌、无差异。5 个 agent 看起来是同一个组件的 5 个实例，而非 5 个不同角色的 AI 助手。

---

## 4. Color System 问题分析

### 4.1 当前色值 (Light Mode)

| Token | 值 | 评价 |
|-------|-----|------|
| `--background` | `oklch(0.9855 0.0098 87.47)` | 暖白，可接受 |
| `--primary` | `oklch(0 0 0)` | **纯黑——无品牌色** |
| `--card` | `oklch(1 0.0098 87.47)` | 与背景区分弱 |
| `--secondary` | `oklch(0.9455 0.0098 87.47)` | 与 accent 不可区分 |
| `--muted` | `oklch(0.97 0.0098 87.47)` | 极浅 |
| `--accent` | `oklch(0.94 0.0098 87.47)` | 与 secondary 视觉相同 |
| `--border` | `oklch(0.922 0.0098 87.47)` | 可见度低 |
| `--muted-foreground` | `oklch(0.556 0 0)` | 对比度勉强 |

### 4.2 核心问题

1. **Primary 无色彩倾向**: 黑/白为主色，缺乏情感与品牌
2. **Card 与 Background 区分度低**: `oklch(1)` vs `oklch(0.9855)` 几乎同色
3. **Accent ≈ Secondary**: 色值几乎相同，视觉上不可区分
4. **无工业特色色**: 暖灰偏向文档/SaaS 风格
5. **无 Agent 色体系**: 所有 agent 无独立色彩

### 4.3 themes.css 当前三主题评价

| 主题 | 问题 |
|------|------|
| `industrial-dark` | 橙色 primary `oklch(0.65 0.18 45)`，**过鲜艳**，偏建筑/能源 |
| `tech-blue` | 蓝色 primary `oklch(0.55 0.15 260)`，**用户明确禁止的科技蓝大屏** |
| `industrial-light` | 棕色 primary `oklch(0.40 0.05 60)`，**最接近目标但色域偏旧** |

---

## 5. Theme System 问题分析

### 5.1 架构问题

```
ThemeProvider (next-themes) → .dark / .light class
    └── AppThemeProvider → data-theme="industrial-dark|tech-blue|industrial-light"
```

两层叠加导致:
1. `data-theme` CSS 变量仅在特定选择器下生效
2. 初始状态 `data-theme` 未设置时回退到 `:root`/`.dark` 默认色
3. 默认色（纯黑/白 primary）在用户选主题前可见——**首屏无品牌感**

### 5.2 方案问题

- `tech-blue` —— **必须移除**（用户明确禁止科技蓝大屏）
- `industrial-dark` —— 需重构为精致工业暗色
- `industrial-light` —— 需重构为现代工业亮色

---

## 6. Icon System 问题分析

### 6.1 当前图标使用

| 位置 | 图标 | 语义评价 |
|------|------|----------|
| 知识助手 | `BookOpen` | 准确 |
| 录入助手 | `FileText` | 偏文档，缺"录入"语义 |
| 整改助手 | `Wrench` | 偏修理工具，缺"检查+修复"语义 |
| 分析专家 | `BarChart3` | 偏图表，缺"趋势预测"语义 |
| 管理员 | `BotIcon` (fallback) | **错误**——应为 Shield/Settings |
| 页面标题 | `ShieldCheck` | 偏安全认证，缺"平台"语义 |

### 6.2 问题汇总

| 问题 | 说明 |
|------|------|
| 语义偏开发工具 | BookOpen/FileText/Wrench/BarChart3 偏开发者视角 |
| 无工业/安全语义 | 安全系统应用 Shield/ScanEye/AlertTriangle/ClipboardCheck |
| ShieldCheck 不适配 | "全生命周期管理平台"需要更通用的平台图标 |
| 管理员 fallback 错误 | 管理员应有独立图标 |
| 图标尺寸不统一 | `h-3.5`/`h-4`/`h-5` 混用 |
| 容器全同色 | 所有图标容器 `bg-primary/10` |

---

## 7. Typography 问题分析

### 7.1 当前状态

```css
--font-sans: ui-sans-serif, system-ui, sans-serif, ...;
```

- 系统默认字体栈，无中文优先考虑
- 标题 `font-semibold` + `tracking-tight`
- 无 typography scale 体系
- 版权 `text-[10px]` 过小

### 7.2 问题

| 问题 | 说明 |
|------|------|
| 无中文优先字体 | PingFang SC/Hiragino Sans GB 应在前 |
| 无 typography scale | 组件内散落 text-sm/base/lg |
| 行高不统一 | 未显式设置 leading |
| 无数字/数据字体 | 统计场景需要 tabular-nums |

---

## 8. Spacing 问题分析

### 8.1 当前使用

| 位置 | 移动端 | 桌面端 | 问题 |
|------|--------|--------|------|
| 主内容 padding | `px-3 py-4` | `sm:px-6 sm:py-8` | 差距大 |
| 卡片 gap | `gap-2.5` | `sm:gap-4` | 移动端太挤 |
| 卡片内 padding | `pb-1.5` | `sm:pb-3` | 微调过多 |
| 标题下间距 | `mb-3` | `sm:mb-8` | 3 vs 8 差距过大 |
| 按钮高度 | `h-7` | `sm:h-8` | 移动端不满足 44px 标准 |

### 8.2 总结

- 无统一 spacing scale
- 移动端偏紧，触控不友好
- sm 断点（640px）作为唯一切换点，400-639px 体验差

---

## 9. Layout / Workspace 视觉问题

### 9.1 对话页面 Header

当前：
- Welcome 模式: `bg-background/0 backdrop-blur-none`
- 聊天模式: `bg-background/80 shadow-xs backdrop-blur`
- Agent badge: `border px-2 py-1` + BotIcon — 太小
- 版权：硬编码在页面底部，与 agents 页面重复

### 9.2 Sidebar

Agents 页面: 空 sidebar（仅 SidebarTrigger），icon 模式占 3rem 宽度。

### 9.3 背景

`bg-background` 纯色，无纹理/层次——缺 AI Workspace 氛围。

---

## 10. Mobile 视觉问题

### 10.1 当前适配

| 策略 | 实现 | 问题 |
|------|------|------|
| Grid | `grid-cols-2` | 320px 下 2 列极窄 |
| 描述 | `hidden sm:block` | 移动端信息不足 |
| 按钮 | `h-7` | < 44px 触控标准 |
| 输入 | 无 safe-area | iOS Safari 底部被遮挡风险 |

### 10.2 缺失

- `safe-area-inset-bottom` 处理
- `touch-action` 优化
- `active` tap feedback
- 横屏优化
- 320-374px 宽度验证

---

## 11. 工业风改造总体方案

### 11.1 设计原则

| 原则 | 说明 |
|------|------|
| **工业精确感** | 色彩低饱和、有重量、不轻浮 |
| **AI 智能感** | 微妙光晕、柔和卡片、充足留白 |
| **企业信任感** | 统一规范、无廉价装饰 |
| **移动端优先** | 触控友好、安全区、自适应 |
| **克制** | 少即是多，一色一义 |

### 11.2 参考映射

| 参考 | 借鉴点 |
|------|--------|
| **Linear** | 暗色 border 处理、卡片层级 |
| **Notion** | 留白、typography scale |
| **Feishu** | 企业级中文 UI、色彩克制 |
| **Claude/ChatGPT Mobile** | 对话界面留白、移动端体验 |

### 11.3 禁止确认

- [x] 科技蓝大屏 → tech-blue 主题直接移除
- [x] HUD 风格
- [x] 赛博朋克/炫彩发光
- [x] 重阴影 (> 0.15 opacity)
- [x] 廉价科技风（渐变按钮、发光边框）
- [x] 传统后台 UI

---

## 12. Design System 方案

### 12.1 新增 CSS Token

在 `globals.css` `:root` / `.dark` 中新增:

```css
:root {
  /* === Industrial Brand Scale === */
  --industrial-50: oklch(0.97 0.01 90);
  --industrial-100: oklch(0.92 0.02 80);
  --industrial-200: oklch(0.85 0.03 70);
  --industrial-300: oklch(0.75 0.05 60);
  --industrial-400: oklch(0.60 0.08 50);
  --industrial-500: oklch(0.45 0.10 45);
  --industrial-600: oklch(0.35 0.08 40);
  --industrial-700: oklch(0.25 0.06 35);
  --industrial-800: oklch(0.18 0.04 30);
  --industrial-900: oklch(0.12 0.02 25);

  /* === Agent Color Tokens === */
  --agent-knowledge: oklch(0.55 0.12 250);
  --agent-knowledge-subtle: oklch(0.94 0.02 250);
  --agent-input: oklch(0.55 0.15 55);
  --agent-input-subtle: oklch(0.94 0.03 55);
  --agent-rectifier: oklch(0.50 0.12 155);
  --agent-rectifier-subtle: oklch(0.94 0.03 155);
  --agent-summary: oklch(0.45 0.14 290);
  --agent-summary-subtle: oklch(0.94 0.03 290);
  --agent-admin: oklch(0.45 0.02 100);
  --agent-admin-subtle: oklch(0.94 0.01 100);

  /* === Surface Hierarchy === */
  --surface-dimmed: oklch(0.96 0.005 90);
  --surface-elevated: oklch(1 0 0);
  --surface-overlay: oklch(0.98 0.005 90);

  /* === Shadow Scale === */
  --shadow-card: 0 1px 3px 0 rgb(0 0 0 / 0.04);
  --shadow-card-hover: 0 4px 12px 0 rgb(0 0 0 / 0.08);
  --shadow-elevated: 0 8px 24px 0 rgb(0 0 0 / 0.10);
}

.dark {
  --agent-knowledge-subtle: oklch(0.25 0.03 250);
  --agent-input-subtle: oklch(0.25 0.03 55);
  --agent-rectifier-subtle: oklch(0.25 0.03 155);
  --agent-summary-subtle: oklch(0.25 0.04 290);
  --agent-admin-subtle: oklch(0.25 0.01 100);

  --surface-dimmed: oklch(0.15 0.003 240);
  --surface-elevated: oklch(0.22 0.005 240);
  --surface-overlay: oklch(0.20 0.003 240);

  --shadow-card: 0 1px 3px 0 rgb(0 0 0 / 0.15);
  --shadow-card-hover: 0 4px 12px 0 rgb(0 0 0 / 0.25);
  --shadow-elevated: 0 8px 24px 0 rgb(0 0 0 / 0.35);
}
```

### 12.2 Tailwind v4 @theme inline 映射

```css
@theme inline {
  /* ... 现有映射保持 ... */

  /* Industrial brand */
  --color-industrial-50: var(--industrial-50);
  --color-industrial-100: var(--industrial-100);
  --color-industrial-400: var(--industrial-400);
  --color-industrial-500: var(--industrial-500);
  --color-industrial-600: var(--industrial-600);
  --color-industrial-900: var(--industrial-900);

  /* Agent colors */
  --color-agent-knowledge: var(--agent-knowledge);
  --color-agent-knowledge-subtle: var(--agent-knowledge-subtle);
  --color-agent-input: var(--agent-input);
  --color-agent-input-subtle: var(--agent-input-subtle);
  --color-agent-rectifier: var(--agent-rectifier);
  --color-agent-rectifier-subtle: var(--agent-rectifier-subtle);
  --color-agent-summary: var(--agent-summary);
  --color-agent-summary-subtle: var(--agent-summary-subtle);
  --color-agent-admin: var(--agent-admin);
  --color-agent-admin-subtle: var(--agent-admin-subtle);

  /* Surface */
  --color-surface-dimmed: var(--surface-dimmed);
  --color-surface-elevated: var(--surface-elevated);
}
```

### 12.3 Typography Scale

```css
--font-sans: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei",
  ui-sans-serif, system-ui, sans-serif;
--font-mono: "SF Mono", "Cascadia Code", "Fira Code", ui-monospace, monospace;
```

### 12.4 Radius & Shadow Scale

```css
:root {
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-2xl: 20px;
}
```

---

## 13. Theme System 重构方案

### 13.1 变更

| 旧 | 新 |
|-----|-----|
| `industrial-dark` | 重构——冷深灰底 + 暖铜主色 + 低饱和 |
| `tech-blue` | **删除** |
| `industrial-light` | 重构——暖石灰底 + 深铁主色 + 高可读性 |

### 13.2 industrial-dark（重构）

```css
[data-theme="industrial-dark"] {
  --primary: oklch(0.55 0.06 65);
  --primary-foreground: oklch(0.985 0 0);
  --background: oklch(0.18 0.005 240);
  --foreground: oklch(0.93 0.005 240);
  --card: oklch(0.22 0.005 240);
  --card-foreground: oklch(0.93 0.005 240);
  --secondary: oklch(0.25 0.005 240);
  --secondary-foreground: oklch(0.93 0.005 240);
  --muted: oklch(0.24 0.003 240);
  --muted-foreground: oklch(0.60 0.005 240);
  --accent: oklch(0.28 0.01 65);
  --accent-foreground: oklch(0.93 0.005 240);
  --border: oklch(0.28 0.005 240);
  --input: oklch(0.28 0.005 240);
  --sidebar: oklch(0.15 0.003 240);
  --sidebar-foreground: oklch(0.93 0.005 240);
  --sidebar-accent: oklch(0.22 0.005 240);
  --sidebar-accent-foreground: oklch(0.93 0.005 240);
  --sidebar-primary: oklch(0.55 0.06 65);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-border: oklch(0.22 0.005 240);
}
```

关键变化:
- background: 暖黑 → **冷深灰** `oklch(0.18 0.005 240)` — 精密工业感
- primary: 鲜艳橙 → **低饱和铜色** `oklch(0.55 0.06 65)` — 高级工业

### 13.3 industrial-light（重构）

```css
[data-theme="industrial-light"] {
  --primary: oklch(0.35 0.03 80);
  --primary-foreground: oklch(0.985 0 0);
  --background: oklch(0.97 0.003 90);
  --foreground: oklch(0.20 0.005 90);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.20 0.005 90);
  --secondary: oklch(0.94 0.003 90);
  --secondary-foreground: oklch(0.20 0.005 90);
  --muted: oklch(0.95 0.002 90);
  --muted-foreground: oklch(0.50 0.005 90);
  --accent: oklch(0.45 0.04 65);
  --accent-foreground: oklch(0.985 0 0);
  --border: oklch(0.88 0.005 90);
  --input: oklch(0.88 0.005 90);
  --sidebar: oklch(0.95 0.002 90);
  --sidebar-foreground: oklch(0.20 0.005 90);
  --sidebar-accent: oklch(0.90 0.003 90);
  --sidebar-accent-foreground: oklch(0.20 0.005 90);
  --sidebar-primary: oklch(0.35 0.03 80);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-border: oklch(0.88 0.005 90);
}
```

### 13.4 默认主题 & Settings Menu

- 默认: `industrial-dark`（保持不变）
- Settings Menu 移除 `tech-blue` 选项
- `ThemeContext.tsx` 类型: `"industrial-dark" | "industrial-light"`

---

## 14. Agent Portal 重构方案

### 14.1 页面结构

```
┌──────────────────────────────────────┐
│ Header (user + settings)             │
├──────────────────────────────────────┤
│                                      │
│        [Industrial Logo/Icon]        │  ← 64-80px, brand color bg
│   工厂安全隐患全生命周期管理平台       │  ← 品牌 typography
│                                      │
│  ┌──────────┐ ┌──────────┐          │
│  │ 🔵 知识  │ │ 🟠 录入  │          │  ← per-agent 色条
│  │   助手   │ │   助手   │          │
│  └──────────┘ └──────────┘          │
│  ┌──────────┐ ┌──────────┐          │
│  │ 🟣 分析  │ │ 🟢 整改  │          │
│  │   专家   │ │   助手   │          │
│  └──────────┘ └──────────┘          │
│  ┌──────────┐                        │
│  │ ⚫ 管理  │                        │  ← 灰色，弱化权重
│  │   员     │                        │
│  └──────────┘                        │
│                                      │
│  安全生产隐患管理系统 v1.0            │
│  @成都思博智云科技有限公司            │
└──────────────────────────────────────┘
```

### 14.2 布局代码结构

```tsx
<div className="flex size-full flex-col bg-surface-dimmed">
  {/* Header */}
  <header className="flex items-center justify-end border-b border-border/40 
    px-4 py-2.5 sm:px-6 sm:py-3">
    {user && <UserBadge />}
    <SettingsMenu />
  </header>

  {/* Portal Content */}
  <main className="flex flex-1 flex-col items-center justify-center 
    px-4 py-8 sm:px-8 sm:py-12 safe-bottom">
    
    {/* Brand Area */}
    <div className="mb-8 sm:mb-10 flex flex-col items-center">
      <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center 
        rounded-2xl bg-industrial-100 dark:bg-industrial-900/30">
        <Factory className="text-industrial-600 dark:text-industrial-400 
          h-8 w-8 sm:h-10 sm:w-10" />
      </div>
      <h1 className="mt-5 sm:mt-6 text-xl sm:text-3xl font-semibold 
        tracking-tight text-foreground text-center px-4">
        工厂安全隐患全生命周期管理平台
      </h1>
    </div>

    {/* Agent Cards Grid */}
    <div className="grid w-full max-w-5xl gap-3 sm:gap-4
      grid-cols-1
      [@media(min-width:400px)]:grid-cols-2
      lg:grid-cols-3
      xl:grid-cols-4">
      {agents.map((agent) => <AgentCard key={agent.name} agent={agent} />)}
    </div>
  </main>

  {/* Footer */}
  <BrandFooter />
</div>
```

### 14.3 背景氛围

```css
/* Light mode: 顶部暖色微光 */
.agent-portal-bg {
  background-image:
    radial-gradient(ellipse at 50% 0%, oklch(0.55 0.06 65 / 4%), transparent 60%);
}

/* Dark mode: 顶部微冷光 */
.dark .agent-portal-bg {
  background-image:
    radial-gradient(ellipse at 50% 0%, oklch(0.55 0.06 65 / 6%), transparent 60%);
}
```

---

## 15. Agent Card 重构方案

### 15.1 Per-Agent Color Map

```ts
const AGENT_COLORS: Record<string, { color: string; subtle: string }> = {
  "hazard-agent-v1": {
    color: "agent-knowledge",
    subtle: "agent-knowledge-subtle",
  },
  "hazard-input-agent-v1": {
    color: "agent-input",
    subtle: "agent-input-subtle",
  },
  "hazard-rectifier-agent-v1": {
    color: "agent-rectifier",
    subtle: "agent-rectifier-subtle",
  },
  "hazard-summary-agent-v1": {
    color: "agent-summary",
    subtle: "agent-summary-subtle",
  },
  "hazard-admin": {
    color: "agent-admin",
    subtle: "agent-admin-subtle",
  },
};
```

### 15.2 新 Card 设计

```tsx
function AgentCard({ agent, color, subtle }: AgentCardProps) {
  const Icon = getAgentIcon(agent.name);
  const displayName = getAgentDisplayName(agent.name);

  return (
    <Card className={cn(
      "group relative flex flex-col overflow-hidden",
      "border-border/50",
      "transition-all duration-200",
      "hover:shadow-card-hover hover:-translate-y-0.5",
      "active:scale-[0.98]"
    )}>
      {/* Top color bar */}
      <div className={cn(
        "absolute top-0 left-0 right-0 h-1",
        `bg-${color}`
      )} />

      <CardHeader className="pb-3 pt-5">
        <div className="flex items-start gap-3">
          {/* Icon container — per-agent color */}
          <div className={cn(
            "flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center",
            "rounded-xl",
            `bg-${subtle}`
          )}>
            <Icon className={cn(
              "h-5 w-5 sm:h-6 sm:w-6",
              `text-${color}`
            )} />
          </div>

          <div className="min-w-0 pt-0.5">
            <CardTitle className="text-sm sm:text-base font-semibold leading-tight">
              {displayName}
            </CardTitle>
            {agent.description && (
              <CardDescription className="mt-1 line-clamp-2 text-xs sm:text-sm 
                leading-relaxed">
                {agent.description}
              </CardDescription>
            )}
          </div>
        </div>
      </CardHeader>

      <CardFooter className="mt-auto pt-0 pb-4">
        <Button
          size="sm"
          className={cn(
            "w-full h-9 rounded-lg font-medium",
            `bg-${subtle} text-${color}`,
            `hover:bg-${color}/15`,
            "transition-colors duration-200"
          )}
          onClick={() => router.push(`/workspace/agents/${agent.name}/chats/new`)}
        >
          进入
          <ArrowRight className="ml-1.5 h-3.5 w-3.5 
            transition-transform duration-200 
            group-hover:translate-x-0.5" />
        </Button>
      </CardFooter>
    </Card>
  );
}
```

### 15.3 关键改进清单

| # | 改进 | 细节 |
|---|------|------|
| 1 | 顶部色条 | 2-4px，即时色彩区分 |
| 2 | Icon 容器扩大 | 10x10 → 12x12 (桌面) |
| 3 | Icon 容器 per-agent 色 | 蓝/橙/绿/紫/灰 subtle 背景 |
| 4 | 圆角增大 | rounded-lg(8px) → rounded-xl(12px) |
| 5 | 描述始终可见 | 移除 `hidden sm:block` |
| 6 | 按钮 per-agent 色 | subtle 背景 + 主色文字 |
| 7 | 按钮加箭头 | ArrowRight + hover 微动 |
| 8 | 阴影分层 | 默认极浅 → hover card-hover |
| 9 | hover 微升 | `-translate-y-0.5` |
| 10 | tap feedback | `active:scale-[0.98]` |
| 11 | border 减半 | `border-border/50` |

### 15.4 移动端 Card 调整

```tsx
// Icon 容器: h-9 w-9 (移动) vs sm:h-12 sm:w-12 (桌面)
// Icon: h-4.5 w-4.5 (移动) vs sm:h-6 sm:w-6 (桌面)
// 容器圆角: rounded-lg (移动) vs sm:rounded-xl (桌面)
// 标题: text-xs (移动) vs sm:text-sm (桌面)
// 描述: text-xs + line-clamp-2
```

---

## 16. Icon System 升级方案

### 16.1 新图标映射

```ts
import {
  BookOpen,        // 隐患知识助手
  ClipboardEdit,  // 隐患上报录入助手 (替换 FileText)
  ClipboardCheck, // 隐患整改录入助手 (替换 Wrench)
  TrendingUp,     // 隐患统计分析专家 (替换 BarChart3)
  Shield,         // 后台管理员 (替换 BotIcon fallback)
  Factory,        // 页面标题图标 (替换 ShieldCheck)
} from "lucide-react";

export const AGENT_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  "hazard-agent-v1": BookOpen,
  "hazard-input-agent-v1": ClipboardEdit,
  "hazard-rectifier-agent-v1": ClipboardCheck,
  "hazard-summary-agent-v1": TrendingUp,
  "hazard-admin": Shield,
};
```

**语义对照**:

| Agent | 旧图标 | 新图标 | 理由 |
|-------|--------|--------|------|
| 知识助手 | BookOpen | BookOpen | 保持，知识库语义准确 |
| 录入助手 | FileText | **ClipboardEdit** | 录入=编辑剪贴板，动作更明确 |
| 整改助手 | Wrench | **ClipboardCheck** | 整改=检查+确认 |
| 分析专家 | BarChart3 | **TrendingUp** | 趋势预测=上升趋势 |
| 管理员 | BotIcon | **Shield** | 管理=安全+权限 |
| 页面标题 | ShieldCheck | **Factory** | 工业平台=工厂 |

### 16.2 图标尺寸标准

| 场景 | 移动端 | 桌面端 |
|------|--------|--------|
| 页面标题图标 | 32px (h-8 w-8) | 40px (h-10 w-10) |
| 卡片图标 | 18px | 24px (h-6 w-6) |
| 操作图标 | 14px (h-3.5 w-3.5) | 16px (h-4 w-4) |
| 导航图标 | 16px | 16px (h-4 w-4) |

### 16.3 图标容器标准

| 场景 | 移动端 | 桌面端 |
|------|--------|--------|
| 页面标题 | 64x64px (h-16 w-16) | 80x80px (h-20 w-20) |
| 卡片 | 36x36px (h-9 w-9) | 48x48px (h-12 w-12) |

---

## 17. Workspace 视觉升级方案

### 17.1 对话 Header

```tsx
<header className={cn(
  "absolute top-0 right-0 left-0 z-30 flex h-12 shrink-0 items-center gap-2 px-4",
  isWelcomeMode
    ? "border-transparent bg-transparent"
    : "border-b border-border/40 bg-background/95 backdrop-blur-sm"
)}>
  {/* Back button */}
  <button
    onClick={() => router.push("/workspace/agents")}
    className="flex shrink-0 items-center justify-center h-9 w-9 
      rounded-lg hover:bg-accent transition-colors"
  >
    <ArrowLeft className="text-muted-foreground h-4 w-4" />
  </button>

  {/* Agent badge — per-agent colored */}
  <div className="flex shrink-0 items-center gap-2 rounded-lg 
    bg-agent-knowledge-subtle px-3 py-1.5">
    <Icon className="text-agent-knowledge h-4 w-4" />
    <span className="text-sm font-medium text-agent-knowledge">
      {displayName}
    </span>
  </div>

  <div className="flex-1" />

  {/* User + Settings */}
  <UserBadge />
  <SettingsMenu />
</header>
```

### 17.2 背景微调

```css
/* 对话页面微妙层次 */
.chat-bg {
  background:
    radial-gradient(ellipse at 50% 30%, oklch(0.55 0.06 65 / 3%), transparent 70%),
    var(--background);
}
```

### 17.3 Input Area

```tsx
<InputBox
  className={cn(
    "w-full bg-surface-elevated",
    "border border-border/30",
    "rounded-2xl shadow-sm",
    isWelcomeMode && "-translate-y-4",
  )}
/>
```

### 17.4 BrandFooter 组件

提取为共享组件 `src/components/workspace/brand-footer.tsx`:

```tsx
export function BrandFooter() {
  return (
    <footer className="border-t border-border/30 py-3 text-center shrink-0 safe-bottom">
      <p className="text-muted-foreground text-xs">
        安全生产隐患管理系统 v1.0 @成都思博智云科技有限公司
      </p>
    </footer>
  );
}
```

在 agents 页面和 chat 页面替换硬编码。

---

## 18. Mobile UI 升级方案

### 18.1 Grid 细粒度断点

```css
/* 当前: grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 */
/* 改为: */
grid-cols-1                          /* < 400px: 1 列 */
[@media(min-width:400px)]:grid-cols-2 /* 400-1023px: 2 列 */
lg:grid-cols-3                       /* 1024-1279px: 3 列 */
xl:grid-cols-4                       /* > 1280px: 4 列 */
```

### 18.2 触控优化

| 元素 | 最小尺寸 | Tailwind |
|------|---------|----------|
| 卡片操作区 | 44px 高 | 内容 padding 保证 |
| 按钮 | 44px | `h-11` |
| 返回按钮 | 44x44 | `h-11 w-11` |
| 设置按钮 | 44x44 | `h-11 w-11` |

### 18.3 Safe Area

```css
/* globals.css 追加 */
@supports (padding-bottom: env(safe-area-inset-bottom)) {
  .safe-bottom {
    padding-bottom: env(safe-area-inset-bottom);
  }
}
```

应用到:
- `BrandFooter`
- Input 区域底部

### 18.4 Tap Feedback

```css
/* 全局交互元素 tap 反馈 */
@media (pointer: coarse) {
  .tap-feedback {
    @apply transition-transform duration-150;
    @apply active:scale-[0.97];
  }
}
```

---

## 19. Animation 方案

### 19.1 允许

| 动画 | 实现 | 用途 |
|------|------|------|
| Hover lift | `hover:-translate-y-0.5 transition-transform duration-200` | 卡片 |
| Tap feedback | `active:scale-[0.98] duration-150` | 卡片/按钮 |
| Soft transition | `transition-all duration-200` | 颜色/阴影 |
| Fade in | `animate-fade-in` (已有) | 页面加载 |
| Stagger entrance | `motion` staggerChildren | Agent 卡片入场 |
| Arrow nudge | `group-hover:translate-x-0.5 duration-200` | 按钮箭头 |

### 19.2 禁止

- 大型动效 (> 200ms)
- 连续循环（loading 除外）
- 滚动触发
- 视差
- 粒子
- 发光脉冲

### 19.3 卡片入场

```tsx
import { motion } from "motion/react";

{agents.map((agent, index) => (
  <motion.div
    key={agent.name}
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.05, duration: 0.25, ease: "easeOut" }}
  >
    <AgentCard agent={agent} ... />
  </motion.div>
))}
```

---

## 20. 实施计划与风险

### 20.1 实施顺序

| 步骤 | 内容 | 文件 | 风险 |
|------|------|------|------|
| 1 | Design tokens: 新增 CSS variables + Tailwind 映射 | `globals.css` | 低 |
| 2 | Theme 重构: 移除 tech-blue, 重写 industrial-dark/light | `themes.css` | 低 |
| 3 | ThemeContext 更新: 移除 tech-blue 类型 | `ThemeContext.tsx` | 低 |
| 4 | SettingsMenu 更新: 移除 tech-blue 选项 | `settings-menu.tsx` | 低 |
| 5 | Icon 映射更新: display.ts | `display.ts` | 低 |
| 6 | Agent Card 重构: page.tsx 内联 Card 重写 | `agents/page.tsx` | **中** |
| 7 | Portal 布局: 页面整体布局优化 | `agents/page.tsx` | **中** |
| 8 | Workspace Header 微调 | `chats/.../page.tsx` | 低 |
| 9 | BrandFooter 提取 + 替换 | 3 文件 | 低 |
| 10 | Mobile: grid/touch/safe-area CSS | `globals.css` + 页面 | 低 |
| 11 | Animation: stagger entrance | `agents/page.tsx` | 低 |
| 12 | 验证: `pnpm typecheck && pnpm build` | - | - |

### 20.2 不改动的文件

- `src/core/agents/api.ts` — API 层
- `src/core/agents/hooks.ts` — 数据层
- `src/core/agents/types.ts` — 类型定义
- `src/core/threads/**` — thread/stream
- `src/core/messages/**` — message 系统
- `src/components/ui/**` — shadcn 基础组件
- `src/components/ai-elements/**` — AI SDK 组件
- `next.config.js` — 构建配置
- `src/app/workspace/layout.tsx` — 路由布局
- `src/app/workspace/workspace-content.tsx` — workspace shell
- `src/components/workspace/workspace-sidebar.tsx` — sidebar 逻辑
- `src/core/theme/ThemeContext.tsx` — 除类型名外不重构

### 20.3 风险矩阵

| 风险 | 等级 | 缓解 |
|------|------|------|
| CSS token 影响现有组件 | 低 | 新增 token，不改现有 token 名 |
| Card 重构破坏导航 | 低 | 保持 onClick 逻辑不变 |
| 动态 class 未被 Tailwind 生成 | 中 | @source inline 追加 agent 色 class |
| 移动端 1 列布局 | 中 | 需在 320px 宽度验证 |
| Agent badge per-color 动态色 | **中** | CSS variable 方案备选（若 dynamic class 生成有问题） |
| `pnpm build` 失败 | 低 | @source inline 覆盖所有新增动态 class |

### 20.4 验证清单

- [ ] `pnpm typecheck` 通过
- [ ] `pnpm build` 通过
- [ ] `pnpm dev` 可启动并访问 `/workspace/agents`
- [ ] 5 个 agent 卡片各有独立配色（色条 + icon 容器 + 按钮）
- [ ] 主题切换 (industrial-dark ↔ industrial-light) 正常
- [ ] tech-blue 选项已从 Settings Menu 移除
- [ ] 移动端 < 400px: 1 列卡片
- [ ] 移动端 400-1023px: 2 列卡片
- [ ] 桌面端 ≥ 1280px: 4 列卡片
- [ ] 对话页 header 返回按钮 + agent badge
- [ ] 对话页 BrandFooter 显示正常
- [ ] Stream/thread/message 不中断
- [ ] 卡片 hover lift + arrow nudge
- [ ] 卡片 tap feedback

---

## 附录 A: 文件修改清单

| 文件 | 操作 | 行数变化 |
|------|------|----------|
| `src/styles/globals.css` | 修改 | +80 ~ +100 |
| `src/styles/themes.css` | 重写 | 74 → ~90 |
| `src/core/theme/ThemeContext.tsx` | 修改 | 类型 3→2 |
| `src/core/agents/display.ts` | 修改 | 图标映射 |
| `src/app/workspace/agents/page.tsx` | 重写 | ~130 → ~250 |
| `src/components/workspace/settings-menu.tsx` | 修改 | 移除 1 项 |
| `src/components/workspace/brand-footer.tsx` | **新建** | ~15 |
| `src/app/workspace/agents/[agent_name]/chats/[thread_id]/page.tsx` | 修改 | header/badge/footer |

---

> **请确认以上分析。确认后开始编码。**
> **编码完成后将生成 FINAL_MODIFICATION_REPORT.md。**

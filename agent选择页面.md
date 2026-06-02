请基于以下项目上下文，对 frontend-yuan 的 /agents 智能体选择页面进行“仅分析，不编码”的结构分析，并生成 Modified.md。

【项目上下文】
项目目录：
/home/front-end/yuan-front-end/frontend-yuan

项目基础：
- 基于 Bytedance DeerFlow 前端深度定制
- 独立 frontend-yuan
- 独立端口 .env.local 运行

已存在分析文档：
- .agent/CLAUDE_RUNTIME_CONTEXT.md
- .agent/FRONTEND_RULES.md
- .agent/CLAUDE_FRONTEND_TASKS.md
- .agent/CLAUDE_EXECUTION_RULES.md
- ROUTE_MAP.md
- AUTH_FLOW_MAP.md
- SIDEBAR_MAP.md
- WORKSPACE_MAP.md
- LAYOUT_TREE.md

已存在流程文件：
- Modified.md（待修改记录）
- FINAL_MODIFICATION_REPORT.md（编码完成后生成）

【严格开发规则】
禁止：
- 修改 backend
- 修改数据库
- 修改 workflow
- 修改 runtime
- 修改消息系统
- 修改流式输出
- 修改全局状态管理
- 重构系统
- 创建平行系统

必须：
- 最小化改动
- 优先复用现有 route、layout、sidebar、workspace、UI 组件
- 保持 DeerFlow 原有运行逻辑
- 所有修改必须先写入 Modified.md
- 用户确认 Modified.md 后才能编码
- 修改完成后必须验证前端正常运行

【本次页面改造目标】
修改 /agents 智能体选择页面。

页面需求：

1. 左侧 Sidebar：
- 保留现有 sidebar 结构
- 保留折叠/展开能力
- 暂时不显示任何菜单、图标、文字内容
- 不允许删除 sidebar provider 或 layout 依赖

2. 右侧主区域：
顶部：
- 右上角显示当前登录用户信息

中间：
- 显示一个“安全生产隐患管理”风格图标
- 显示标题：
  “工厂安全隐患全生命周期管理平台”

下方：
- 显示智能体选择区域
- 可使用 mock 数据
- 不需要真实智能体逻辑
- 不显示实际聊天内容

底部：
- 显示：
  “安全生产隐患管理系统 v1.0 @成都思博智云科技有限公司”

3. UI要求：
- 页面保持美观
- 保持现有 DeerFlow UI 风格
- 尽量复用已有组件
- 不新增复杂状态
- 不影响 workspace/thread/runtime

【本次任务要求】
现在禁止直接编码。

先完成：
1. 分析 /agents route
2. 分析相关 layout
3. 分析 sidebar 依赖
4. 分析 auth/login 用户信息来源
5. 分析 workspace/page 复用可能
6. 找出欢迎页或默认页面来源
7. 找出最小化修改方案

然后：
生成 Modified.md。

Modified.md 必须包含：
- 待修改文件
- 每个文件修改目的
- 修改原因
- 风险
- 影响范围
- 是否影响 runtime
- 是否影响 stream
- 是否影响 message system
- 是否可回滚

禁止开始编码。
等待用户确认 Modified.md 后再继续。
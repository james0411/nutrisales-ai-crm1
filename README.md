### NutriSales AI CRM（食品添加剂外贸 CRM）

**面向对象**：10 人左右食品添加剂外贸团队（销售 + 采购 + 管理层）  
**核心目标**：在 AI（Google Gemini）介入下，提升开发客户、写邮件、管理机会与知识库的效率，并在云端安全地集中存储数据，可从 PC 和移动端访问。

---

### 一、项目概览

- **前端框架**：React 18 + TypeScript + Tailwind CSS  
- **图表与 UI**：Recharts + Lucide React  
- **AI 能力**：Google Gemini API（通过 `@google/genai`）  
- **当前存储（旧版）**：浏览器 `localStorage`（单机）  
- **目标存储（新版）**：Supabase（PostgreSQL + Auth + JS SDK）作为 BaaS 轻后端  

本仓库初始状态为**纯前端、无后端**版本，所有 CRM 数据保存在浏览器本地。我们将逐步迁移到 **“前端 + Supabase 云数据库”** 的架构，使多个销售/采购可以共享同一套安全可备份的数据。

---

### 二、核心功能模块（保持 + 优化）

- **仪表盘（Dashboard）**
  - 展示客户总数、线索数、待跟进数、本月互动次数
  - 显示按客户状态的漏斗图和分布饼图

- **线索发现（Lead Discovery）**
  - 输入产品 + 地区，调用 Gemini + Google Search 搜索 20 个潜在 B2B 客户
  - 提取公司、网站、邮箱、电话、LinkedIn 等字段
  - 去重检查 → 一键导入 CRM，并指定负责人

- **客户管理（CRM）**
  - 客户列表：搜索、按状态筛选、按逾期筛选
  - 客户详情：基本资料、产品/应用、等级、跟进周期、历史互动记录
  - 操作：新增/编辑/软删除客户、记录互动、标记停止跟进
  - AI 邮件：基于客户信息 + 历史记录 + 知识库生成开发/跟进邮件

- **AI 顾问（James Wang）**
  - 具备丰富行业人设的数码分身，支持英文/中文
  - 用于市场/技术咨询、展会策略、邮件润色等
  - 会读取知识库与历史对话提升回答质量

- **知识库（Knowledge Base）**
  - 存储产品资料、市场情报、销售话术、重要对话
  - 被 AI 在分析和邮件生成时引用

- **数据与设置（Data & Settings）**
  - 导出 JSON（系统备份）与 CSV（客户清单给 Excel）
  - 导入 JSON（覆盖恢复）
  - 管理 Gemini API Key（旧版存浏览器，后续迁移到服务端/安全配置）

---

### 三、目标架构（BaaS 轻后端）

**最终形态（本阶段的目标）**：

- 前端仍由 React 应用负责所有 UI 交互与业务流程展示。  
- 数据层由 Supabase 提供：
  - **认证**：邮箱 + 密码登录，区分角色（admin/sales/purchasing）
  - **数据库**：PostgreSQL 存储用户、客户、线索、互动记录、知识库、对话等
  - **安全**：行级安全（RLS）+ 自动备份
- AI 调用：
  - 第一阶段：前端直接用 `@google/genai` 调用（测试环境）
  - 后续阶段：通过 Supabase Edge Function / 轻量 Node 服务代理，隐藏 API Key

> 约束条件：
> - 当前维护者是编程新手  
> - 目标在 3–4 周内完成一个可用版本（供团队小范围试用）  
> - 后期需要兼容移动端浏览器访问  
> - 数据必须集中存储并可备份恢复，避免丢失

---

### 四、数据模型（概念级）

仅列核心表，具体字段和约束由后续迁移时细化。

- `users`
  - 用户登录账号与角色（admin/sales/purchasing）

- `customers`
  - 客户基本资料（公司、联系人、联系方式、国家、网站等）
  - 业务字段（状态、优先级、产品、应用、等级、跟进周期、下一次跟进日期等）
  - 关联字段：`owner_id`（负责人）、`created_at`/`updated_at`

- `interactions`
  - 每一次邮件/电话/会议/LinkedIn 记录
  - 包含日期、类型、方向（inbound/outbound）、摘要与 `customer_id`

- `leads`
  - 由 AI 搜索得到的潜在线索，尚未完全转成客户

- `knowledge_items`
  - 知识库条目：标题、内容、分类（Product/Market/SalesWait/Conversation）、标签

- `chat_messages`（可选）
  - AI 顾问对话记录（按用户维度分组）

---

### 五、开发阶段（高层路线）

> 详细时间表和任务拆分见 `plan.md`。

1. **第 1 阶段：熟悉与部署现有前端**
   - 在本地跑通当前 React + localStorage 版本
   - 部署到 Vercel / Netlify 做“个人版”在线预览（方便随时测试）

2. **第 2 阶段：接入 Supabase（账号 + 基础客户表）**
   - 注册 Supabase 项目，创建 `users` 与 `customers`
   - 在前端增加登录/注册页面
   - 让客户列表从 Supabase 读取数据（保留 localStorage 作为对照与备份）

3. **第 3 阶段：迁移主要业务数据**
   - 迁移：线索（`leads`）、互动记录（`interactions`）、知识库（`knowledge_items`）
   - 将现有 `storageService` 中对 localStorage 的读写改为 Supabase SDK 调用
   - 保持 AI 功能逻辑不变（仍在前端使用 Gemini）

4. **第 4 阶段：权限、安全与体验打磨**
   - 按角色限制数据访问（至少在前端按 `owner_id` 过滤）
   - 启用 Supabase 自动备份，检查 HTTPS、密钥配置
   - 初步调整 UI 以适配移动端浏览器（单列布局、按钮尺寸等）

---

### 六、面向未来开发者 / AI 的说明

- 若你需要理解旧逻辑，请从 `Project bible-给AI看   251211 Version.md` 开始阅读，它包含了最原始的前端-only 代码与说明。  
- 新版本所有“访问数据”的逻辑，优先通过统一的数据访问层（Supabase 封装）来实现，避免在组件里直接操作 `localStorage`。  
- 在改动 AI Prompt 或数据结构前，请优先更新文档（本 `README` 与 `plan.md`），以便下一个维护者（人或 AI）快速接手。



### NutriSales AI CRM 开发路线图（BaaS 轻后端版）

> 维护者：编程新手  
> 目标：3–4 周内完成一个**可用于小团队内测**的云端版本，后期可扩展到移动端，数据安全可备份。

---

### 总体思路

- 不一次性大改，而是**渐进式重构**：  
  1. 先跑顺现有前端（localStorage 版）并部署在线；  
  2. 再引入 Supabase 作为云端数据层；  
  3. 逐步迁移客户、线索、知识库等数据；  
  4. 最后补齐权限、安全和体验细节。

每个阶段结束时，都要保证项目**可以正常跑起来**，方便你边学边用。

---

### 第 1 阶段（约 3–5 天）：熟悉现有项目 & 部署“个人在线版”

**目标**：  
- 你自己完全看得懂、点得动当前系统的主要功能。  
- 有一个部署在 Vercel/Netlify 的在线版本（仍然是 localStorage 单机数据），方便随时测试。

**具体任务**：
- **环境准备**
  - 在本地安装 Node.js（如未安装）。  
  - 本地运行项目（例如 `npm install` / `npm run dev` 或对应命令）。
- **功能熟悉**
  - 依次体验以下模块：Dashboard、Lead Discovery、CRM、Knowledge Base、AI Consultant、Settings。  
  - 在脑中建立“日常怎么用这套工具”的场景，例如：
    - 开发新客户 → 导入 CRM → 记录跟进 → 让 AI 写邮件。
- **部署在线预览**
  - 创建 Git 仓库（如还没有）。  
  - 在 Vercel 或 Netlify 上创建项目，连接该仓库，一键部署。  
  - 记录下部署 URL，后续同事也可以访问并体验（数据仍是各自浏览器本地）。

> 阶段验收：  
> - 你可以把部署链接发给别人，对方在浏览器里看到的界面和你本地一致，并且各自的数据互不影响。

---

### 第 2 阶段（约 1 周）：接入 Supabase（账号 + 客户表）

**目标**：  
- 项目支持**登录/注册**，并能从 Supabase 读取和写入客户数据。  
- 仍保留 localStorage 逻辑，方便对比和紧急回退。

**具体任务（建议顺序）**：

- **2.1 注册并创建 Supabase 项目**
  - 在 Supabase 官方网站注册账号。  
  - 新建一个 Project，选择离你较近的区域。  
  - 记录下：
    - `Project URL`  
    - `anon public key`（前端用）  

- **2.2 创建基础数据表**
  - 在 Supabase 控制台中创建：
    - `users`（可以先用 Supabase Auth 自带用户表，扩展 role 字段）  
    - `customers`（可先实现最小字段：id, company_name, country, email, status, owner_id 等）  
  - 不必一次性建全所有字段，先保证能增删改查。

- **2.3 前端接入 Supabase SDK**
  - 新增一个类似 `supabaseClient.ts` 的文件，初始化 Supabase 客户端。  
  - 写一个简单的测试函数，在浏览器控制台里调用 Supabase，确认能 `select/insert`。

- **2.4 增加登录/注册界面**
  - 新建一个简单的 `Login` 组件：  
    - 邮箱 + 密码注册  
    - 邮箱 + 密码登录  
  - 登录成功后，把 Supabase 返回的用户信息保存到 React 状态中（例如 `currentUser`）。
  - 未登录时，不允许进入主应用页面。

- **2.5 客户列表改用 Supabase 数据**
  - 新建一层封装（例如 `services/customerApi.ts`）：  
    - `listCustomers()`, `createOrUpdateCustomer()`, `deleteCustomer()` 等  
  - 在 `CRM` 组件中，逐步把 `getCustomers/saveCustomer/deleteCustomer` 替换为调用 Supabase 的封装函数。  
  - 先支持最核心的：展示列表 + 新增/编辑 + 删除。

> 阶段验收：  
> - 你可以注册两个账号 A/B：  
>   - A 登录后新增一个客户，在 Supabase 控制台可以看到这条数据。  
>   - B 登录后，如果你暂时没做权限隔离，默认也能看到该客户（后续在阶段 4 再细化权限）。

---

### 第 3 阶段（约 1 周）：迁移线索、互动、知识库 & 保持 AI 功能

**目标**：  
- 线索、互动记录、知识库全部改为存 Supabase。  
- 线索发现、AI 分析、AI 邮件、AI 顾问等功能在新数据层下仍能正常工作。  
- 有基础的数据备份方案（Supabase 自动备份 + 前端导出 JSON/CSV）。

**具体任务**：

- **3.1 扩展 Supabase 表结构**
  - 新建：
    - `leads`  
    - `interactions`  
    - `knowledge_items`  
  - 给这些表添加必要外键：如 `interactions.customer_id` → `customers.id`。

- **3.2 迁移存储逻辑**
  - 以模块为单位迁移 `storageService` 中的函数：
    - 线索相关：`getLeads/saveLead/deleteLead` → Supabase  
    - 知识库相关：`getKnowledgeBase/saveKnowledgeItem/deleteKnowledgeItem` → Supabase  
    - 互动记录，可以直接通过单独的表 `interactions` 管理  
  - 每迁移一块，就立刻在界面上测试这一块功能。

- **3.3 保持 AI 功能可用**
  - 继续使用现有 `geminiService` 调用 Gemini（前端直连）。  
  - 只要 `getKnowledgeBase` / 客户数据已经从 Supabase 取到，AI 逻辑基本无需修改。  
  - 优先保证以下流程跑通：
    - 从 Supabase 读出客户和知识库 → 生成邮件  
    - 用 Supabase 读出的线索数据 → 调用 AI 做 lead 分析。

- **3.4 数据备份**
  - 确认 Supabase 项目已开启自动备份。  
  - 保留 Settings 页面中的：
    - 导出 JSON（但内容从 Supabase 读取，而不是 localStorage）  
    - 导出 CSV（客户数据从 Supabase 获取）  

> 阶段验收：  
> - 你可以在一台电脑注册账号并录入客户/线索/知识库；  
> - 换一台电脑、用同账号登录后，看到同样的数据；  
> - 调用线索搜索、AI 分析、AI 邮件、AI 顾问时，能正常使用并引用 Supabase 数据。

---

### 第 4 阶段（约 1 周）：权限、安全与移动端体验

**目标**：  
- 增加基础角色与权限控制（至少在前端做过滤）。  
- 检查并强化数据安全：HTTPS、密钥、备份。  
- 调整部分布局，保证移动端浏览器上也能较好使用主要功能。

**具体任务**：

- **4.1 角色与权限（轻量实现）**
  - 在 `users` 表中添加 `role` 字段（如 admin/sales/purchasing）。  
  - 在 `customers` / `leads` 中增加 `owner_id` 字段。  
  - 在前端：
    - 默认列表只显示当前用户负责的客户（`owner_id === currentUser.id`）  
    - 管理员可以切换查看“全部客户”视图。
  - 如时间精力允许，再研究 Supabase RLS（行级安全），限制非管理员不能读取他人数据。

- **4.2 安全检查**
  - 确认前端访问地址为 HTTPS（通过 Vercel/Netlify 自动证书）。  
  - 确认前端只使用 Supabase 的 `anon` 公钥，不泄露 service key。  
  - 暂时可接受前端保存 Gemini API Key，用于测试团队内使用；  
    - 但建议为后续留接口：未来可把 API Key 挪到后端或 Edge Function 中。

- **4.3 移动端体验**
  - 使用手机浏览器打开你的部署地址，逐个页面检查：
    - 侧边栏、表格、弹窗是否可用  
    - 文字是否过小、按钮是否难点击  
  - 视情况调整部分布局：
    - 大屏多列 → 小屏单列  
    - 重要按钮（新增客户、生成邮件）放在更醒目的位置。

- **4.4 小范围团队试用**
  - 选 1~2 位信任的销售/采购同事加入试用：  
    - 给他们创建账号，让他们用真实数据试一小段时间（例如 1 周）。  
  - 收集反馈：
    - 哪些流程最常用？  
    - 哪些地方最卡或最难用？  
    - AI 输出是否符合实际业务语气？

> 阶段验收：  
> - 核心功能在 PC + 手机浏览器都可用；  
> - 你能清楚地说出：数据存在哪、如何备份、如何恢复；  
> - 至少有 1~2 个真实业务用户可以独立使用该系统完成一整套“开发 → 跟进 → 记录 → 导出”的流程。

---

### 后续可选路线（超出 4 周之后）

- 把 Gemini API Key 完全迁移到服务端（如 Supabase Edge Functions / 独立 Node 服务）。  
- 扩展“商机/项目”子模块，做更完整的销售管道管理。  
- 对接企业邮箱/ERP 等外部系统。  
- 根据团队反馈，进一步打磨 AI Prompt，让 James Wang 更贴近你公司的真实风格。



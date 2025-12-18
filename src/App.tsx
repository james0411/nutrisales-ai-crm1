// App.tsx 是整个应用的“主界面组件”
// 以后我们会在这里接入 Sidebar、Dashboard、LeadGenerator、CRM 等模块。
// 现在先做一个非常简化的版本，只展示基础布局，帮助你理解结构。

import React from 'react';

export const App: React.FC = () => {
  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        backgroundColor: '#f8fafc'
      }}
    >
      {/* 左侧：简单版侧边栏，将来会替换为真正的 Sidebar 组件 */}
      <aside
        style={{
          width: 240,
          backgroundColor: '#020617',
          color: 'white',
          padding: '24px 16px',
          boxSizing: 'border-box'
        }}
      >
        <h1
          style={{
            fontSize: 22,
            fontWeight: 700,
            marginBottom: 8,
            backgroundImage: 'linear-gradient(to right, #38bdf8, #14b8a6)',
            WebkitBackgroundClip: 'text',
            color: 'transparent'
          }}
        >
          NutriSales AI
        </h1>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 24 }}>Food Additive CRM</p>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* 这里只是静态文本，后续会接入真正的路由/视图切换 */}
          <button style={menuButtonStyle}>Dashboard 仪表盘</button>
          <button style={menuButtonStyle}>Lead Discovery 线索发现</button>
          <button style={menuButtonStyle}>CRM 客户管理</button>
          <button style={menuButtonStyle}>AI Consultant 顾问</button>
          <button style={menuButtonStyle}>Knowledge Base 知识库</button>
          <button style={menuButtonStyle}>Data & Settings 数据与设置</button>
        </nav>

        <div
          style={{
            marginTop: 'auto',
            fontSize: 10,
            color: '#4b5563',
            position: 'absolute',
            bottom: 16
          }}
        >
          v0.1.0 Vite Dev
        </div>
      </aside>

      {/* 右侧：主内容区域，现在只是一个欢迎页，将来会根据菜单切换不同模块 */}
      <main
        style={{
          flex: 1,
          padding: 24,
          boxSizing: 'border-box'
        }}
      >
        <section
          style={{
            maxWidth: 960,
            margin: '0 auto'
          }}
        >
          <h2
            style={{
              fontSize: 28,
              fontWeight: 700,
              color: '#0f172a',
              marginBottom: 8
            }}
          >
            欢迎来到 NutriSales AI CRM
          </h2>
          <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 24 }}>
            这是一个专为食品添加剂外贸团队设计的 AI 驱动 CRM 系统。
            <br />
            当前是「第 1 阶段」的最小可运行版本，用于本地调试和后续接入 Supabase。
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 16
            }}
          >
            <InfoCard
              title="Step 1 - 本地运行"
              items={[
                '在项目根目录执行：npm install',
                '然后执行：npm run dev',
                '浏览器访问终端里提示的网址（通常是 http://localhost:5173）'
              ]}
            />
            <InfoCard
              title="Step 2 - 熟悉模块"
              items={[
                '左侧菜单对应：仪表盘、线索发现、CRM、AI 顾问、知识库、数据设置',
                '后续会把白皮书中的组件代码（Dashboard/LeadGenerator/CRM 等）一点点接入到这里'
              ]}
            />
            <InfoCard
              title="Step 3 - 迁移到云端"
              items={[
                '下一阶段会接入 Supabase（账号 + 数据库）',
                '把目前 localStorage 的数据持久化到云端，支持多人共享与备份'
              ]}
            />
          </div>
        </section>
      </main>
    </div>
  );
};

// 左侧菜单按钮的公共样式（提取出来复用，避免重复写）
const menuButtonStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  borderRadius: 8,
  border: 'none',
  textAlign: 'left',
  backgroundColor: 'transparent',
  color: '#cbd5f5',
  fontSize: 13,
  cursor: 'pointer'
};

interface InfoCardProps {
  title: string;
  items: string[];
}

// 右侧欢迎页的小卡片组件：只是为了让界面更直观一点
const InfoCard: React.FC<InfoCardProps> = ({ title, items }) => {
  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: 12,
        padding: 16,
        boxShadow: '0 1px 3px rgba(15,23,42,0.06)',
        border: '1px solid #e5e7eb'
      }}
    >
      <h3
        style={{
          fontSize: 16,
          fontWeight: 600,
          marginBottom: 8,
          color: '#111827'
        }}
      >
        {title}
      </h3>
      <ul
        style={{
          paddingLeft: 18,
          margin: 0,
          fontSize: 13,
          color: '#4b5563'
        }}
      >
        {items.map((item, index) => (
          <li key={index} style={{ marginBottom: 4 }}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
};



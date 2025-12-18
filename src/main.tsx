// main.tsx 是整个 React 应用的“入口文件”
// 可以理解为：把 App 这个“大组件”挂载到 index.html 里的 <div id="root"> 上

import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';

// 找到 index.html 里 id 为 root 的DOM节点
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('根节点 #root 未找到，请检查 index.html');
}

// 创建 React 根节点
const root = ReactDOM.createRoot(rootElement);

// 渲染整个应用（目前只有一个简单的布局）
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);



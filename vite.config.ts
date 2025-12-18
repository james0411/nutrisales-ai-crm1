import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

// Vite 配置文件
// 可以简单理解为：告诉开发服务器如何启动 React 项目
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173 // 本地开发端口，启动后浏览器访问 http://localhost:5173
  }
});



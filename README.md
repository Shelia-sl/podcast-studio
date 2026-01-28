# Podcast Studio - AI 播客协作制作平台

一个支持多人协作的播客制作平台，集成 Kimi AI 助手，帮助创作者高效完成选题、讨论、框架制定、素材收集和文字稿撰写。

## ✨ 功能特性

- 🤖 **AI 选题池** - 基于 Kimi AI 生成最新 AI 行业动态选题
- 💬 **多人讨论区** - 实时协作讨论，支持 @提及
- 📝 **播客框架编辑器** - 可视化时间轴规划，拖拽排序
- 📎 **素材库** - 分类收集参考资料
- 📄 **文字稿编辑器** - 双主持人对话格式，支持导出
- 🧠 **AI 助手面板** - 常驻侧边栏，提供智能建议

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone <your-repo-url>
cd podcast-studio
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，添加你的 Kimi API Key
```

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173

## 📦 部署到 Vercel

### 方式一：一键部署

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

### 方式二：命令行部署

1. **安装 Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **登录 Vercel**
   ```bash
   vercel login
   ```

3. **部署**
   ```bash
   vercel
   ```

4. **设置环境变量**
   ```bash
   vercel env add KIMI_API_KEY
   ```

## 🔑 获取 Kimi API Key

1. 访问 [platform.moonshot.cn](https://platform.moonshot.cn)
2. 注册/登录账号
3. 进入 "API Key 管理"
4. 创建新的 API Key
5. 复制并保存（只显示一次）

## 🏗️ 项目结构

```
podcast-studio/
├── api/                    # Vercel Serverless Functions
│   ├── chat.ts            # AI 对话 API
│   └── generate-topics.ts # 生成选题 API
├── src/
│   ├── components/        # React 组件
│   │   ├── ai-assistant/  # AI 助手面板
│   │   ├── discussions/   # 讨论区
│   │   ├── framework/     # 框架编辑器
│   │   ├── layout/        # 布局组件
│   │   ├── materials/     # 素材库
│   │   ├── script/        # 文字稿编辑器
│   │   └── topics/        # 选题池
│   ├── services/          # API 服务
│   │   └── kimiApi.ts     # Kimi API 封装
│   ├── data/              # 模拟数据
│   ├── types/             # TypeScript 类型
│   └── App.tsx            # 主应用
├── public/                # 静态资源
├── vercel.json            # Vercel 配置
└── package.json
```

## 🔧 技术栈

- **前端**: React + TypeScript + Vite
- **样式**: Tailwind CSS + shadcn/ui
- **AI**: Kimi API (Moonshot)
- **部署**: Vercel

## 📝 API 端点

### POST /api/chat
与 Kimi AI 对话

**请求体:**
```json
{
  "messages": [
    { "role": "user", "content": "你好" }
  ],
  "model": "moonshot-v1-8k"
}
```

### POST /api/generate-topics
生成播客选题

**响应:**
```json
{
  "topics": [
    {
      "id": "1",
      "title": "选题标题",
      "summary": "摘要",
      "source": "来源",
      "angles": ["角度1", "角度2"],
      "tags": ["标签1"]
    }
  ]
}
```

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

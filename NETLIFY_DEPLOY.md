# Netlify 部署指南

## 📋 目录

1. [部署步骤](#部署步骤)
2. [设置环境变量](#设置环境变量)
3. [配置 Kimi API](#配置-kimi-api)
4. [验证部署](#验证部署)
5. [常见问题](#常见问题)

---

## 部署步骤

### 方式一：通过 Git 部署（推荐）

#### 1. 推送代码到 GitHub

```bash
cd /mnt/okcomputer/output/app

# 初始化 Git（如果还没做）
git init
git add .
git commit -m "Ready for Netlify deployment"

# 推送到 GitHub
git remote add origin https://github.com/YOUR_USERNAME/podcast-studio.git
git push -u origin main
```

#### 2. 在 Netlify 创建站点

1. 访问 [netlify.com](https://netlify.com) 并登录
2. 点击 **"Add new site"** → **"Import an existing project"**
3. 选择 **GitHub** 并授权
4. 选择你的仓库
5. 构建设置：
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
6. 点击 **"Deploy site"**

#### 3. 设置环境变量

部署完成后：

1. 进入站点 → **"Site configuration"**
2. 左侧菜单 → **"Environment variables"**
3. 点击 **"Add a variable"**
   - **Key**: `KIMI_API_KEY`
   - **Value**: 你的 Kimi API Key
4. 点击 **"Save"**
5. 重新部署：**"Deploys"** → 最新部署 → **"Retry deploy"**

---

## 设置环境变量（详细步骤）

### 在 Netlify 控制台设置

```
1. 登录 netlify.com
2. 选择你的站点
3. 点击 "Site configuration"
4. 左侧点击 "Environment variables"
5. 点击 "Add a variable" 按钮
6. 填写：
   - Key: KIMI_API_KEY
   - Value: sk-xxxxxxxxxxxxx (你的 API Key)
7. 点击 "Save"
8. 去 "Deploys" 页面
9. 点击最新的部署
10. 点击 "Retry deploy" 或 "Trigger deploy"
```

### 截图指引

```
┌─────────────────────────────────────────┐
│  Site configuration                     │
├─────────────────────────────────────────┤
│  General    │  Build & deploy          │
│  ───────────┼──────────────────────────│
│  Domain     │  Environment variables ◄─┼── 点击这里
│  ...        │  ...                     │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  Environment variables                  │
├─────────────────────────────────────────┤
│                                         │
│  [ + Add a variable ]                   │
│                                         │
│  ┌─────────────────────────────────┐    │
│  │  KIMI_API_KEY                   │    │
│  │  sk-xxxxx...                    │    │
│  │  [Edit] [Delete]                │    │
│  └─────────────────────────────────┘    │
│                                         │
└─────────────────────────────────────────┘
```

---

## 配置 Kimi API

### 获取 API Key

1. 访问 [platform.moonshot.cn](https://platform.moonshot.cn)
2. 注册/登录账号
3. 点击左侧 **"API Key 管理"**
4. 点击 **"创建 API Key"**
5. **立即复制保存**（只显示一次！）

### 测试 API

部署完成后，可以测试 API 是否工作：

```bash
# 替换为你的 Netlify 域名
curl -X POST https://your-site.netlify.app/api/generate-topics \
  -H "Content-Type: application/json"
```

---

## 验证部署

### 检查列表

- [ ] 网站可以正常访问
- [ ] 点击"刷新选题"按钮，显示"AI 生成中"
- [ ] AI 助手面板发送消息，能收到回复
- [ ] 如果没有配置 API Key，会显示"演示模式"

### 查看函数日志

如果 API 不工作，查看日志：

```
1. 登录 Netlify
2. 进入你的站点
3. 点击 "Functions"
4. 选择 "chat" 或 "generate-topics"
5. 查看 "Function logs"
```

---

## 常见问题

### Q1: 找不到 Environment variables 选项？

**解答**：
- 确保你在站点页面，不是团队设置
- 路径：`Site → Site configuration → Environment variables`
- 新版 Netlify 界面可能在左侧菜单

### Q2: 设置了环境变量但 API 还是返回错误？

**检查清单**：
1. [ ] 环境变量名称正确：`KIMI_API_KEY`
2. [ ] API Key 没有过期
3. [ ] 重新部署了网站
4. [ ] 查看 Functions 日志找错误

**强制重新部署**：
```
Deploys → Trigger deploy → Clear cache and deploy site
```

### Q3: Functions 不工作？

**检查**：
1. `netlify.toml` 文件存在
2. `netlify/functions/` 目录存在
3. 函数文件名正确：`chat.js`, `generate-topics.js`

### Q4: 如何查看 API 调用日志？

```
Netlify 控制台 → Functions → 选择函数 → Function logs
```

### Q5: 本地开发时如何测试 Functions？

```bash
# 安装 Netlify CLI
npm install -g netlify-cli

# 登录
netlify login

# 链接到你的站点
netlify link

# 启动本地开发服务器（包含 Functions）
netlify dev
```

访问 http://localhost:8888

---

## 项目文件说明

| 文件/目录 | 说明 |
|-----------|------|
| `netlify.toml` | Netlify 配置文件 |
| `netlify/functions/` | Serverless Functions |
| `netlify/functions/chat.js` | AI 对话 API |
| `netlify/functions/generate-topics.js` | 生成选题 API |
| `dist/` | 构建输出目录 |

---

## 有用的链接

- **Netlify 文档**: https://docs.netlify.com
- **Netlify Functions**: https://docs.netlify.com/functions/overview/
- **Kimi 开放平台**: https://platform.moonshot.cn
- **环境变量设置**: https://docs.netlify.com/environment-variables/overview/

---

## 需要帮助？

如果还有问题，告诉我：
1. 你的 Netlify 站点 URL
2. 具体的错误信息
3. Functions 日志内容

我会帮你排查！🚀

# 拾梦笺 · 梦境记录与创作

一款基于 Vue 3 + Vite 的AI梦境生成应用，让每一个梦境都能被珍藏、被分享、被传承。

## ✨ 功能特性

- 🌙 **梦境捕捉** - 用文字记录脑海中的画面，AI帮你抓住那些转瞬即逝的梦
- 🎨 **AI 织梦** - 文字→画作的魔法转换，16+艺术风格，智能氛围匹配
- 🖼️ **梦境画廊** - 专属的梦境收藏空间，支持公开/私密模式
- 🔄 **风格切换** - 同一梦境，多种诠释，实时重绘
- 🎬 **视频生成** - 支持Agnes AI视频生成，电影级运镜效果

## 🛠️ 技术栈

- **框架**: Vue 3 + Vite 6
- **UI**: Naive UI
- **状态管理**: Pinia
- **路由**: Vue Router
- **样式**: CSS3 + CSS Variables

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 配置API密钥

在 `src/utils/api.js` 中配置你的 Agnes AI API 密钥：

```javascript
const AGNES_API_KEY = 'YOUR_API_KEY'
```

### 开发模式

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 📁 项目结构

```
src/
├── components/          # 公共组件
│   ├── FireflyParticles.vue   # 萤火虫粒子效果
│   └── ShootingStars.vue      # 流星背景效果
├── router/              # 路由配置
│   └── index.js
├── store/               # 状态管理
│   └── dreamStore.js
├── utils/               # 工具函数
│   ├── api.js           # API调用
│   ├── constants.js     # 常量定义
│   └── galleryData.js   # 画廊数据
├── views/               # 页面视图
│   ├── WelcomePage.vue  # 首页
│   ├── HomePage.vue     # 创建页面
│   ├── ResultPage.vue   # 结果页面
│   ├── GalleryPage.vue  # 画廊页面
│   └── ProfilePage.vue  # 个人中心
├── App.vue              # 根组件
├── main.js              # 入口文件
├── style.css            # 全局样式
└── theme.js             # 主题配置
```

## 🎨 艺术风格

支持16+种艺术风格：
- 写实风格 / 超现实主义 / 赛博朋克
- 水彩画 / 油画 / 素描
- 日式动漫 / 中国风 / 像素艺术
- 等等...

## 🌍 部署

### Vercel

```bash
# 安装 Vercel CLI
npm install -g vercel

# 部署
vercel
```

### Netlify

直接连接 GitHub 仓库，Netlify 会自动构建部署。

## 📄 许可证

MIT License

## 💡 提示

- 梦境描述越详细，生成效果越精彩
- 可添加氛围标签来定义梦境的情感基调
- 视频生成可能需要较长时间，请耐心等待

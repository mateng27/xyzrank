# 小宇宙播客查询工具 (XYZ Podcast Ranking Tool)

一个基于腾讯云开发构建的小宇宙播客数据抓取、展示和查询工具，帮助用户发现优质播客内容。通过自动化爬虫系统，定期更新播客数据，为用户提供最新、最全面的播客信息。

## ✨ 项目特色

### 🎯 核心功能
- **🔍 智能搜索**: 支持播客名称、作者、描述的全文搜索
- **📊 排行榜展示**: 按订阅数、节目数等多维度排序
- **🎲 随机推荐**: 随机推荐播客节目和单期内容
- **📈 排名查询**: 输入小宇宙链接查看播客排名
- **📝 用户提交**: 支持用户提交新播客收录
- **🏷️ 分类筛选**: 按播客分类进行精准筛选

### 🎨 用户体验
- **📱 响应式设计**: 完美适配桌面端和移动端
- **⚡ 快速加载**: 优化的数据加载和分页机制
- **🎨 现代UI**: 基于Tailwind CSS和DaisyUI的美观界面
- **🔄 实时更新**: 自动化数据更新机制

## 🏗️ 技术架构

### 前端技术栈
```
Vue 3 + Vite          # 现代化前端框架
Tailwind CSS          # 原子化CSS框架
DaisyUI              # UI组件库
Vue Router           # 路由管理
Axios                # HTTP请求
PapaParse            # CSV数据解析
```

### 后端架构
```
腾讯云开发 (CloudBase)  # 云原生后端服务
  ├── 云函数          # 无服务器计算资源
  ├── 云数据库        # 文档型数据库
  ├── 静态网站托管     # 前端部署平台
  └── 定时触发器      # 自动化任务调度
Python 3.9           # 爬虫脚本语言
Node.js              # 云函数运行时
CSV/JSON             # 数据存储格式
```

## 🚀 快速开始

### 环境要求
- Node.js 16+
- Python 3.9+
- npm 或 yarn
- 腾讯云开发账号

### 本地开发
```bash
# 克隆项目
git clone https://github.com/yourusername/xyzrank.git
cd xyzrank

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

### 配置云开发环境
1. 在[腾讯云开发控制台](https://console.cloud.tencent.com/tcb)创建一个新的环境
2. 记录下环境ID
3. 修改`src/utils/cloudbase.js`中的`ENV_ID`为你的环境ID
4. 创建必要的数据库集合：`podcast_data`、`podcast_urls`、`audio_data`

### 部署到腾讯云开发
```bash
# 安装CloudBase CLI
npm install -g @cloudbase/cli

# 登录腾讯云账号
tcb login

# 构建项目
npm run build

# 部署到静态网站托管
tcb hosting:deploy ./dist -e your-env-id
```

## 📊 项目结构

```
xyzrank/
├── src/
│   ├── components/          # Vue组件
│   │   ├── Footer.vue      # 页脚组件
│   │   ├── DataSourceIndicator.vue
│   │   └── PodcastAdmin.vue # 管理面板组件
│   ├── pages/              # 页面组件
│   │   ├── HomePage.vue    # 主页
│   │   ├── PodcastDetail.vue # 播客详情
│   │   └── MBTIRecommendation.vue # MBTI推荐页面
│   ├── utils/              # 工具函数
│   │   ├── api-manager.js  # API管理
│   │   ├── api-direct.js   # 直接API调用
│   │   └── cloudbase.js    # 云开发配置
│   ├── config/             # 配置文件
│   └── main.js            # 应用入口
├── public/                 # 静态资源
├── cloudfunctions/         # 云函数代码
└── package.json           # 项目配置
```

## 🔄 数据更新机制

### 自动化流程
1. **用户提交** → 链接存储到数据库 (recordPodcastLink云函数)
2. **定时触发** → 云函数按计划执行 (dailyUserSubmit/weeklyUpdate/monthlyUpdate)
3. **数据抓取** → Node.js/Python爬虫获取最新信息
4. **数据处理** → 解析播客信息并更新数据库
5. **统计更新** → 更新播客统计信息和查询计数
6. **前端展示** → 实时从数据库获取最新数据

## 🧠 MBTI个性化推荐

本项目特别提供了基于MBTI人格类型的播客推荐功能，帮助用户根据自己的性格特点发现更适合自己的播客内容。

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

### 开发流程
1. Fork项目
2. 创建功能分支
3. 提交代码
4. 创建Pull Request

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🙏 致谢

- [小宇宙](https://www.xiaoyuzhoufm.com/) - 数据来源与播客平台
- [腾讯云开发](https://cloud.tencent.com/product/tcb) - 云服务支持
- [Vue.js](https://vuejs.org/) - 前端框架
- [Tailwind CSS](https://tailwindcss.com/) - CSS框架
- [DaisyUI](https://daisyui.com/) - UI组件库

---

**作者**: [马腾](https://tengblog.com) | **博客**: [发现你喜欢的播客节目](https://tengblog.com/posts/xyzrank)
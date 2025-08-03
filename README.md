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
Pinia                # 状态管理
```

### 后端架构
```
腾讯云开发 (CloudBase)  # 云原生后端服务
  ├── 云函数          # 无服务器计算资源
  ├── 云数据库        # 文档型数据库
  ├── 静态网站托管     # 前端部署平台
  └── 定时触发器      # 自动化任务调度
Python 3.9           # 爬虫脚本语言
Node.js 18           # 云函数运行时
CSV/JSON             # 数据存储格式
```

### 云开发资源
```
数据库集合:
- podcast_data: 存储播客基本信息
- podcast_urls: 存储待抓取的播客URL
- audio_data: 存储单期节目信息

云函数:
- crawler: 数据抓取函数
- scheduler: 定时任务触发器
- api: 提供RESTful API接口
```

## 🚀 快速开始

### 环境要求
- Node.js 18+
- Python 3.9+
- npm 或 yarn
- 腾讯云开发账号

### 本地开发
```bash
# 克隆项目
git clone https://github.com/mateng27/xyzrank.git
cd xyzrank

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 本地预览构建版本
cd dist
npx live-server
```

### 调试云函数
1. 安装 CloudBase CLI:
```bash
npm install -g @cloudbase/cli
```
2. 登录腾讯云账号:
```bash
tcb login
```
3. 本地调用云函数:
```bash
tcb functions:invoke functionName --env=your-env-id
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

### 三级调度系统
系统采用三级调度策略，确保数据的全面性和及时性：

1. **每日用户提交** (凌晨1点)
   - 处理用户新提交的播客链接
   - 优先级：高
   - 数量：约20个URL
   - 来源：用户提交的播客链接

2. **每周热门更新** (周一凌晨2点)
   - 更新TOP100热门播客
   - 优先级：高
   - 数量：100个热门播客
   - 来源：按订阅数排序的TOP100播客

3. **每月全量更新** (1号凌晨3点)
   - 更新前1000个最久未更新的播客
   - 优先级：中
   - 数量：1000个播客
   - 来源：按最后更新时间排序的播客

### 爬虫工作流程
1. **URL选择** → 根据调度策略选择待爬取的URL
2. **数据抓取** → Node.js爬虫获取最新播客信息
3. **分类继承** → 保留原有分类信息，确保数据一致性
4. **数据更新** → 更新播客基本信息和订阅数据
5. **统计记录** → 更新播客统计信息和查询计数
6. **状态反馈** → 记录爬取结果和错误信息

### 管理面板功能
管理面板提供了爬虫系统的手动控制功能：

- **手动触发爬虫** - 立即执行常规爬虫任务
- **每日用户提交** - 手动执行用户提交处理
- **每周热门播客** - 手动更新TOP100热门播客
- **每月全量更新** - 手动更新前1000个最久未更新的播客
- **初始化统计表** - 创建或重置播客统计数据
- **URL管理** - 添加、查看和重试采集URL

所有操作都有权限控制，确保只有管理员可以执行敏感操作。

## 🧠 MBTI个性化推荐

本项目特别提供了基于MBTI人格类型的播客推荐功能，帮助用户根据自己的性格特点发现更适合自己的播客内容。

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

### 开发流程
1. Fork项目
2. 创建功能分支
3. 提交代码
4. 创建Pull Request

## 🖼️ 项目截图

![首页](https://example.com/screenshot-home.png)
![搜索页](https://example.com/screenshot-search.png)
![详情页](https://example.com/screenshot-detail.png)

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🙏 致谢

- [小宇宙](https://www.xiaoyuzhoufm.com/) - 数据来源与播客平台
- [腾讯云开发](https://cloud.tencent.com/product/tcb) - 云服务支持
- [Vue.js](https://vuejs.org/) - 前端框架
- [Tailwind CSS](https://tailwindcss.com/) - CSS框架
- [DaisyUI](https://daisyui.com/) - UI组件库
- [Pinia](https://pinia.vuejs.org/) - 状态管理库

## 📞 联系方式

如有任何问题，请联系:
- 邮箱: contact@example.com
- GitHub: [@mateng27](https://github.com/mateng27)

---

**作者**: [马腾](https://tengblog.com) | **博客**: [发现你喜欢的播客节目](https://tengblog.com/posts/xyzrank)
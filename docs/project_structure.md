# 项目结构说明

本文档描述了小宇宙播客查询工具的项目结构和文件组织方式。

## 目录结构

```
xyzrank/
├── src/                      # 源代码目录
│   ├── components/           # Vue组件
│   │   ├── Footer.vue        # 页脚组件
│   │   ├── DataSourceIndicator.vue  # 数据源指示器
│   │   └── PodcastAdmin.vue  # 管理面板组件
│   ├── pages/                # 页面组件
│   │   ├── HomePage.vue      # 主页
│   │   ├── PodcastDetail.vue # 播客详情页
│   │   └── MBTIRecommendation.vue  # MBTI推荐页面
│   ├── utils/                # 工具函数
│   │   ├── api-manager.js    # API管理器
│   │   ├── api-direct.js     # 直接API调用
│   │   ├── api.js            # 静态API实现
│   │   └── cloudbase.js      # 云开发配置
│   ├── config/               # 配置文件
│   │   └── api-config.js     # API配置
│   ├── router/               # 路由配置
│   │   └── index.js          # 路由定义
│   ├── plugins/              # Vue插件
│   │   └── analytics.js      # 分析插件
│   ├── main.js               # 应用入口
│   └── style.css             # 全局样式
├── public/                   # 静态资源
│   ├── favicon.ico           # 网站图标
│   └── index.html            # HTML模板
├── crawler/                  # 爬虫脚本
│   ├── podcast_scraper_example.py  # Python爬虫示例
│   └── utils/                # 爬虫工具函数
├── cloudfunctions/           # 云函数
│   ├── crawler_node_example/ # 爬虫云函数示例
│   │   ├── index.js          # 入口文件
│   │   └── package.json      # 依赖配置
│   └── recordPodcastLink/    # 记录链接云函数
│       ├── index.js          # 入口文件
│       └── package.json      # 依赖配置
├── docs/                     # 文档
│   ├── database_schema.md    # 数据库结构
│   └── project_structure.md  # 项目结构
├── scripts/                  # 脚本工具
│   └── deploy.sh             # 部署脚本
├── .gitignore                # Git忽略配置
├── .eslintrc.js              # ESLint配置
├── package.json              # 项目配置
├── vite.config.js            # Vite配置
├── tailwind.config.js        # Tailwind配置
├── postcss.config.js         # PostCSS配置
├── cloudbaserc.json.example  # 云开发配置示例
├── README.md                 # 项目说明
├── CONTRIBUTING.md           # 贡献指南
├── LICENSE                   # 许可证
└── DEPLOY.md                 # 部署指南
```

## 核心模块说明

### 前端模块

#### 组件 (src/components/)

- **Footer.vue**: 页脚组件，包含版权信息和管理入口
- **DataSourceIndicator.vue**: 数据源指示器，显示当前数据来源
- **PodcastAdmin.vue**: 管理面板组件，提供爬虫控制和数据管理功能

#### 页面 (src/pages/)

- **HomePage.vue**: 主页，包含搜索、筛选、播客列表展示等功能
- **PodcastDetail.vue**: 播客详情页，展示播客详细信息和节目列表
- **MBTIRecommendation.vue**: MBTI个性化推荐页面

#### 工具函数 (src/utils/)

- **api-manager.js**: API管理器，根据配置选择不同的数据获取方式
- **api-direct.js**: 直接从数据库获取数据的API实现
- **api.js**: 从静态文件获取数据的API实现
- **cloudbase.js**: 云开发初始化和工具函数

#### 配置 (src/config/)

- **api-config.js**: API配置，控制数据获取方式和缓存策略

### 后端模块

#### 云函数 (cloudfunctions/)

- **crawler_node_example/**: 爬虫云函数示例，负责爬取播客数据
- **recordPodcastLink/**: 记录用户提交的播客链接

#### 爬虫 (crawler/)

- **podcast_scraper_example.py**: Python爬虫示例，使用Selenium爬取播客数据

### 文档 (docs/)

- **database_schema.md**: 数据库结构设计文档
- **project_structure.md**: 项目结构说明文档

## 数据流向

1. **用户提交链接** → recordPodcastLink云函数 → podcast_urls集合
2. **定时触发** → crawler_node_example云函数 → 爬取数据 → podcast_data集合
3. **用户查询** → api-manager.js → api-direct.js → 数据库 → 前端展示

## 开发流程

1. **本地开发**:
   - 修改前端代码 (src/)
   - 使用 `npm run dev` 启动开发服务器
   - 测试功能

2. **云函数开发**:
   - 修改云函数代码 (cloudfunctions/)
   - 使用 `tcb functions:deploy` 部署云函数
   - 测试云函数功能

3. **爬虫开发**:
   - 修改爬虫代码 (crawler/)
   - 本地测试爬虫功能
   - 将爬虫逻辑集成到云函数中

4. **部署**:
   - 构建前端: `npm run build`
   - 部署前端: `tcb hosting:deploy ./dist`
   - 部署云函数: `tcb functions:deploy`

## 扩展指南

### 添加新页面

1. 在 `src/pages/` 创建新的Vue组件
2. 在 `src/router/index.js` 添加路由配置
3. 更新导航组件以包含新页面链接

### 添加新API

1. 在 `src/utils/api-direct.js` 和 `src/utils/api.js` 添加新的API函数
2. 在 `src/utils/api-manager.js` 导出新函数
3. 在需要的组件中导入并使用新API

### 添加新云函数

1. 在 `cloudfunctions/` 创建新的云函数目录
2. 实现云函数逻辑
3. 使用 `tcb functions:deploy` 部署云函数
4. 在前端通过 `app.callFunction()` 调用云函数

## 最佳实践

1. **组件化**: 将UI拆分为可复用的组件
2. **状态管理**: 对于复杂状态，考虑使用Vuex或Pinia
3. **错误处理**: 在API调用中添加适当的错误处理
4. **性能优化**: 使用懒加载、分页和缓存策略
5. **代码注释**: 为复杂逻辑添加清晰的注释
6. **版本控制**: 遵循语义化版本规范

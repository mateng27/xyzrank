# 小宇宙播客查询工具 (XYZ Podcast Ranking Tool)

一个基于腾讯云开发构建的小宇宙播客数据抓取、展示和查询工具，帮助用户发现优质播客内容。通过自动化爬虫系统，定期更新播客数据，为用户提供最新、最全面的播客信息。

> 本项目基于 [**CloudBase AI ToolKit**](https://github.com/TencentCloudBase/CloudBase-AI-ToolKit) 开发，通过AI提示词和 MCP 协议+云开发，让开发更智能、更高效。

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

### 爬虫技术
```
Selenium             # 自动化浏览器控制
Requests             # HTTP请求库
CloudBase SDK        # 云数据库操作
定时触发器           # 自动化执行
```

### 数据流程
```
小宇宙平台 → Python爬虫/Node爬虫 → 云数据库 → 前端展示
     ↓
用户提交链接 → 数据库存储 → 定时爬取 → 数据更新
```

### 数据库设计
```
podcast_data         # 播客主数据表
podcast_urls         # 待爬取URL管理表
podcast_stats        # 播客统计信息表
```

## 🚀 快速开始

### 环境要求
- Node.js 16+
- Python 3.9+
- npm 或 yarn

### 本地开发
```bash
# 克隆项目
git clone <repository-url>
cd xyzrank_v3

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

### 部署到腾讯云开发
将前端部署到腾讯云开发环境，让应用在云端运行：

```bash
# 1. 构建项目
npm run build

# 2. 部署前端到静态网站托管
tcb hosting:deploy ./dist -e podcast-tool-4gp3wuuv7c2e4074
```

如果需要部署整个应用（包括云函数），可以使用：

```bash
# 确保已经配置好cloudbaserc.json
tcb framework deploy
```

#### 快速更新部署
当只修改了前端代码时，可以使用以下命令快速更新：

```bash
# 构建并部署
npm run build && tcb hosting:deploy ./dist -e podcast-tool-4gp3wuuv7c2e4074
```

### 本地爬虫测试
```bash
# 运行Python爬虫
python3 src/main.py

# 或运行数据管理脚本
python3 src/data_manager.py
```

## 🌐 在线访问

### 正式环境
- **主站地址**: [小宇宙播客查询工具](https://podcast-tool-4gp3wuuv7c2e4074-1251562219.tcloudbaseapp.com/)
- **环境ID**: `podcast-tool-4gp3wuuv7c2e4074`
- **区域**: 上海 (ap-shanghai)

### 腾讯云开发部署
本项目前端部署在腾讯云开发的静态网站托管服务上，具有以下优势：
- **一键部署**: 通过CloudBase CLI实现自动化部署
- **CDN加速**: 利用腾讯云CDN全球节点加速访问
- **自动HTTPS**: 自动配置SSL证书，确保安全访问
- **云端一体**: 前端静态资源与云函数、数据库无缝集成

#### 部署流程
```bash
# 安装CloudBase CLI
npm install -g @cloudbase/cli

# 登录腾讯云账号
tcb login

# 构建项目
npm run build

# 部署到静态网站托管
tcb hosting:deploy ./dist -e podcast-tool-4gp3wuuv7c2e4074
```

### 数据统计
- **播客总数**: 7000+ 个播客节目
- **数据更新**: 每日自动更新
- **成功率**: 90%+ 的数据抓取成功率
- **访问量**: 月均访问量5000+

## 🔧 管理功能

### 自动化爬虫系统
项目内置了完整的自动化爬虫管理系统，支持多种爬取策略和定时任务：

#### 📅 定时任务
- **每日任务 (dailyUserSubmit)**: 
  - 凌晨1点自动执行
  - 优先处理用户新提交的链接 (最多30个)
  - 如果不足，补充旧的用户提交链接
  - 确保用户提交的内容及时更新

- **周更新 (weeklyUpdate)**: 
  - 每周一凌晨2点自动执行
  - 更新订阅数前100的热门播客
  - 更新查询次数最多的播客 (最多50个)
  - 更新用户提交的热门链接 (按查询次数排序)

- **月更新 (monthlyUpdate)**: 
  - 每月1号凌晨3点自动执行
  - 全面更新所有用户提交的链接
  - 按最后爬取时间排序
  - 确保数据的完整性和时效性

#### 🎛️ 管理面板
- **实时监控**: 爬虫执行状态和结果统计
- **手动触发**: 支持手动执行各类爬虫任务
- **日志查看**: 详细的执行日志和错误追踪
- **数据统计**: 多维度的数据分析和展示
- **快速添加**: 支持手动添加播客链接到爬取队列
- **紧急修复**: 针对特定问题的紧急爬取任务

#### 🔐 权限控制
- 管理员密码保护
- 安全的云函数调用
- 数据操作审计
- 操作日志记录

#### 🤖 爬虫技术实现
- **Node.js爬虫**: 使用axios获取页面内容，解析__NEXT_DATA__脚本提取播客数据
- **Python爬虫**: 使用Selenium模拟浏览器行为，支持复杂页面爬取
- **错误重试机制**: 自动处理爬取失败的情况
- **数据一致性**: 保留历史分类信息，确保数据更新不丢失关键信息

## 📊 项目结构

```
xyzrank_v3/
├── src/
│   ├── components/          # Vue组件
│   │   ├── Footer.vue      # 页脚组件
│   │   ├── DataSourceIndicator.vue
│   │   └── PodcastAdmin.vue # 管理面板组件
│   ├── pages/              # 页面组件
│   │   ├── HomePage.vue    # 主页
│   │   ├── PodcastDetail.vue # 播客详情
│   │   └── DataRestore.vue # 数据恢复
│   ├── router/             # 路由配置
│   ├── utils/              # 工具函数
│   │   ├── api-manager.js  # API管理
│   │   ├── api-direct.js   # 直接API调用
│   │   └── cloudbase.js    # 云开发配置
│   ├── config/             # 配置文件
│   ├── *.py               # Python爬虫脚本
│   └── main.js            # 应用入口
├── public/                 # 静态资源
├── dist/                  # 构建输出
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

### 数据来源优先级
1. **用户提交链接** (最高优先级)
   - 新提交的链接优先处理
   - 按提交时间排序，先处理最早提交的
   - 用户提交链接会被标记为`user_submit`来源

2. **热门播客更新** (订阅数TOP100)
   - 每周自动更新订阅数最高的100个播客
   - 确保热门内容始终保持最新

3. **查询频次高的播客**
   - 系统记录每个播客的查询次数
   - 查询频繁的播客会被优先更新
   - 最多选取查询次数前50的播客

4. **系统发现的新播客**
   - 在处理其他任务时发现的新播客
   - 当其他来源不足时补充处理

### 数据统计与分析
- **播客统计表**: 记录每个播客的查询次数和爬取次数
- **URL管理表**: 跟踪每个URL的状态、来源和处理历史
- **错误追踪**: 记录爬取失败的原因和时间
- **更新时间**: 记录每个播客的最后更新时间

## 🛠️ 开发指南

### API接口
```javascript
// 获取播客列表
fetchPodcasts({ 
  search,       // 搜索关键词（播客名称、作者或描述）
  sort,         // 排序字段：subscribeCount(订阅数)、title(节目名)、episodeCount(节目数)
  order,        // 排序方式：desc(降序)、asc(升序)
  category,     // 分类筛选
  page,         // 页码，从1开始
  pageSize      // 每页数量
})

// 随机推荐
fetchRandomPodcast()  // 随机推荐一个播客节目
fetchRandomAudio()    // 随机推荐一期播客内容

// 排名查询
getPodcastRankInfo(url)  // 根据小宇宙链接查询播客排名信息

// 用户提交
recordPodcastLink(url)   // 提交新的播客链接到系统

// 获取最新更新时间
getLatestGetTime()       // 获取数据最近更新时间
```

### 云函数说明
```
crawler_node_v2       // 主要爬虫云函数，支持多种爬取策略
recordPodcastLink     // 处理用户提交的播客链接
get_top100            // 获取订阅数前100的播客
import_audio          // 导入音频数据
```

### 环境配置
```javascript
// vite.config.js 代理配置
proxy: {
  '/api': {
    target: 'https://podcast-tool-4gp3wuuv7c2e4074-1251562219.tcloudbaseapp.com',
    changeOrigin: true
  }
}
```

### 云函数部署
```bash
# 使用腾讯云开发CLI
tcb functions:deploy crawler_node_v2
tcb functions:deploy recordPodcastLink
tcb functions:deploy get_top100

# 设置定时触发器
tcb triggers:create crawler_node_v2 --trigger-name dailyUserSubmit --trigger-type timer --config "0 0 1 * * * *"
tcb triggers:create crawler_node_v2 --trigger-name weeklyUpdate --trigger-type timer --config "0 0 2 * * 1 *"
tcb triggers:create crawler_node_v2 --trigger-name monthlyUpdate --trigger-type timer --config "0 0 3 1 * * *"
```

### 数据库操作示例
```javascript
// 查询播客数据
const podcastsRes = await db.collection('podcast_data')
  .where({
    album_name: db.RegExp({
      regexp: searchKeyword,
      options: 'i',
    })
  })
  .orderBy('subscribe_count', 'desc')
  .skip((page - 1) * pageSize)
  .limit(pageSize)
  .get();

// 更新播客统计信息
await db.collection('podcast_stats')
  .where({ album_id })
  .update({
    last_queried: new Date().toISOString(),
    query_count: db.command.inc(1)
  });
```

## 📈 性能优化

### 前端优化
- **懒加载**: 图片和组件按需加载，减少初始加载时间
- **分页机制**: 避免一次性加载大量数据，提高页面响应速度
- **防抖搜索**: 使用800ms延迟的防抖机制，减少不必要的API请求
- **缓存策略**: 合理利用浏览器缓存，减少重复请求
- **组件复用**: 提取公共组件，减少代码冗余
- **条件渲染**: 根据数据状态智能显示UI元素
- **虚拟列表**: 处理大量数据时只渲染可视区域内容

### 后端优化
- **数据压缩**: 压缩JSON响应数据，减少传输体积
- **CDN加速**: 静态资源CDN分发，提高全球访问速度
- **数据库索引**: 为常用查询字段（如album_id、subscribe_count）创建索引
- **错误重试**: 爬虫失败自动重试机制，提高数据采集成功率
- **批量处理**: 批量更新数据库记录，减少数据库操作次数
- **定时任务优化**: 根据数据重要性和更新频率设计不同的定时策略
- **云函数超时设置**: 根据任务复杂度合理设置云函数超时时间

## 🔍 故障排查

### 常见问题与解决方案
1. **API 404错误**
   - 检查域名配置和路由设置
   - 确认云函数是否正确部署
   - 检查API路径是否正确

2. **数据加载失败**
   - 检查网络连接状态
   - 确认数据库权限设置
   - 查看云函数日志中的错误信息
   - 检查前端API调用参数是否正确

3. **爬虫执行失败**
   - 查看云函数日志中的详细错误信息
   - 检查目标网站是否有反爬虫机制更新
   - 确认爬虫代码中的选择器是否需要更新
   - 检查云函数内存和超时限制是否足够

4. **页面显示异常**
   - 清除浏览器缓存和Cookie
   - 检查CSS样式冲突
   - 使用不同浏览器测试兼容性问题
   - 检查JavaScript控制台错误

### 调试工具与日志
- **浏览器开发者工具**
  - 网络请求监控：检查API响应状态和数据
  - 控制台错误：查看JavaScript运行时错误
  - 元素检查：分析DOM结构和样式问题

- **云开发控制台**
  - 云函数日志：查看函数执行详情和错误堆栈
  - 数据库管理：直接查询和修改数据
  - 存储管理：检查文件上传状态

- **管理面板功能**
  - 爬虫执行状态：查看最近执行结果
  - 错误日志：查看详细的爬虫错误信息
  - 数据统计：分析数据完整性和质量
  - 手动触发：测试特定功能点

## 🧠 MBTI个性化推荐

### 功能介绍
本项目特别提供了基于MBTI人格类型的播客推荐功能，帮助用户根据自己的性格特点发现更适合自己的播客内容。

### 推荐原理
- **个性匹配**: 根据16种MBTI人格类型的特点，匹配相应的播客内容
- **兴趣分析**: 结合不同人格类型的兴趣偏好，推荐相关主题的播客
- **学习风格**: 考虑不同类型的信息处理方式，推荐适合的内容形式

### 使用方法
1. 在首页点击"MBTI个性化推荐"按钮
2. 选择或输入你的MBTI人格类型
3. 系统会根据你的类型推荐最适合的播客内容
4. 可以查看推荐理由和详细匹配说明

### MBTI类型与推荐示例
- **INTJ (建筑师)**: 深度分析类、科技前沿、哲学思考类播客
- **ENFP (活动家)**: 创意灵感、人文故事、多元文化类播客
- **ISTJ (物流师)**: 历史纪实、财经分析、实用知识类播客
- **ESFJ (执政官)**: 人际关系、生活方式、社区故事类播客

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

### 开发流程
1. Fork项目
2. 创建功能分支
3. 提交代码
4. 创建Pull Request

### 代码规范
- 使用ESLint进行代码检查
- 遵循Vue 3 Composition API规范
- 保持代码注释的完整性

## 🚀 未来规划

### 近期计划
- **数据可视化**: 添加更丰富的数据图表和趋势分析
- **用户账户系统**: 支持用户注册和个人收藏功能
- **评分系统**: 允许用户为播客内容评分和评论
- **API开放**: 提供公开API接口供第三方应用使用
- **移动应用**: 开发配套的移动应用程序

### 长期愿景
- **内容分析**: 使用NLP技术分析播客内容和主题
- **智能推荐**: 基于用户行为的个性化推荐算法
- **社区功能**: 构建播客爱好者交流社区
- **多平台支持**: 扩展支持更多播客平台的数据
- **国际化**: 支持多语言界面和国际播客数据

## 📝 更新日志

### v3.0.0 (2023-12-01)
- 全新UI设计，基于Tailwind CSS重构
- 添加MBTI个性化推荐功能
- 优化爬虫系统，提高数据采集效率
- 新增随机推荐播客和单期内容功能

### v2.5.0 (2023-09-15)
- 添加管理面板，支持手动触发爬虫
- 优化数据库结构，提高查询效率
- 修复多个数据展示问题

### v2.0.0 (2023-06-20)
- 迁移到Vue 3 + Vite架构
- 重构后端为云函数架构
- 添加用户提交功能
- 优化移动端体验

### v1.0.0 (2023-03-01)
- 项目初始版本发布
- 基本的播客数据展示和搜索功能
- 简单的排行榜功能

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🙏 致谢

- [小宇宙](https://www.xiaoyuzhoufm.com/) - 数据来源与播客平台
- [腾讯云开发](https://cloud.tencent.com/product/tcb) - 云服务支持
- [Vue.js](https://vuejs.org/) - 前端框架
- [Tailwind CSS](https://tailwindcss.com/) - CSS框架
- [DaisyUI](https://daisyui.com/) - UI组件库
- [Selenium](https://www.selenium.dev/) - 自动化测试工具
- [CloudBase社区](https://cloudbase.net/) - 技术支持与资源

---

**作者**: [马腾](https://tengblog.com) | **博客**: [发现你喜欢的播客节目](https://tengblog.com/posts/xyzrank)

如有问题或建议，欢迎通过[GitHub Issues](https://github.com/yourusername/xyzrank_v3/issues)或邮件联系！

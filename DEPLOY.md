# 部署指南

本文档提供了将小宇宙播客查询工具部署到腾讯云开发的详细步骤。

## 前提条件

1. 拥有腾讯云账号
2. 已开通腾讯云开发服务
3. 安装了Node.js (v16+)和npm
4. 安装了Python 3.9+（如果需要使用Python爬虫）

## 步骤1: 创建云开发环境

1. 登录[腾讯云开发控制台](https://console.cloud.tencent.com/tcb)
2. 点击"新建环境"
3. 填写环境名称（如"podcast-tool"）
4. 选择计费模式（可以选择按量计费开始）
5. 选择地域（建议选择离您最近的地域）
6. 点击"立即创建"

创建完成后，记录下环境ID，它看起来类似于：`podcast-tool-xxxx`

## 步骤2: 配置项目

1. 克隆项目到本地：
   ```bash
   git clone https://github.com/mateng27/xyzrank.git
   cd xyzrank
   ```

2. 安装依赖：
   ```bash
   npm install
   ```

3. 修改云开发配置：
   - 复制示例配置文件：`cp cloudbaserc.json.example cloudbaserc.json`
   - 编辑`cloudbaserc.json`，将`envId`替换为您的环境ID

4. 修改云开发环境ID：
   - 编辑`src/utils/cloudbase.js`
   - 将`ENV_ID`变量的值替换为您的环境ID

## 步骤3: 部署云函数

1. 安装CloudBase CLI：
   ```bash
   npm install -g @cloudbase/cli
   ```

2. 登录腾讯云：
   ```bash
   tcb login
   ```

3. 部署云函数：
   ```bash
   tcb functions:deploy crawler_node_v2
   tcb functions:deploy recordPodcastLink
   ```

4. 设置定时触发器（可选）：
   ```bash
   # 每日任务 - 每天凌晨1点执行
   tcb triggers:create crawler_node_v2 --trigger-name dailyUserSubmit --trigger-type timer --config "0 0 1 * * * *"
   
   # 周更新 - 每周一凌晨2点执行
   tcb triggers:create crawler_node_v2 --trigger-name weeklyUpdate --trigger-type timer --config "0 0 2 * * 1 *"
   
   # 月更新 - 每月1号凌晨3点执行
   tcb triggers:create crawler_node_v2 --trigger-name monthlyUpdate --trigger-type timer --config "0 0 3 1 * * *"
   ```

## 步骤4: 创建数据库集合

1. 在云开发控制台中，进入"数据库"页面
2. 创建以下集合：
   - `podcast_data`：存储播客数据
   - `podcast_urls`：存储待爬取的URL
   - `audio_data`：存储音频数据
3. 设置集合的权限为"所有用户可读，仅创建者可写"

## 步骤5: 部署前端应用

1. 构建前端应用：
   ```bash
   npm run build
   ```

2. 部署到静态网站托管：
   ```bash
   tcb hosting:deploy ./dist -e your-env-id
   ```

3. 在云开发控制台中，进入"静态网站托管"页面，获取访问链接

## 步骤6: 初始化数据（可选）

如果您想预先填充一些播客数据，可以使用提供的Python爬虫脚本：

1. 安装Python依赖：
   ```bash
   pip install selenium requests
   ```

2. 下载并配置ChromeDriver（如果使用Selenium）

3. 运行爬虫脚本：
   ```bash
   python crawler/podcast_scraper_example.py
   ```

## 故障排查

### 常见问题

1. **云函数部署失败**
   - 检查函数代码是否有语法错误
   - 确认您有足够的权限部署云函数
   - 查看云开发控制台中的错误日志

2. **前端无法连接到云函数**
   - 确认环境ID配置正确
   - 检查云函数是否已成功部署
   - 确认云函数的访问路径配置正确

3. **爬虫执行失败**
   - 检查目标网站是否有反爬虫机制
   - 确认Selenium和ChromeDriver版本匹配
   - 增加等待时间和重试次数

### 获取帮助

如果您遇到任何问题，可以通过以下方式获取帮助：

1. 提交GitHub Issue
2. 查阅[腾讯云开发文档](https://docs.cloudbase.net/)
3. 参考[项目Wiki](https://github.com/mateng27/xyzrank/wiki)

## 安全注意事项

1. 不要将环境ID和密钥直接硬编码在前端代码中
2. 设置适当的数据库访问权限
3. 定期更新依赖包以修复安全漏洞
4. 遵守目标网站的robots.txt规则和使用条款
# 将项目开源到GitHub指南

本文档提供了将小宇宙播客查询工具开源到GitHub的步骤和注意事项。

## 准备工作

1. 创建GitHub账号（如果还没有）
2. 安装Git
3. 配置Git用户信息
   ```bash
   git config --global user.name "你的名字"
   git config --global user.email "你的邮箱"
   ```

## 创建GitHub仓库

1. 登录GitHub
2. 点击右上角"+"图标，选择"New repository"
3. 填写仓库名称，如"xyzrank"
4. 添加项目描述："小宇宙播客查询工具 - 发现你喜欢的播客节目"
5. 选择"Public"（公开）
6. 不要勾选"Initialize this repository with a README"
7. 点击"Create repository"

## 准备项目文件

已经为你准备了以下文件，这些是开源项目所需的核心文件：

1. **README.md** - 项目说明文档
2. **LICENSE** - MIT许可证
3. **.gitignore** - Git忽略配置
4. **CONTRIBUTING.md** - 贡献指南
5. **DEPLOY.md** - 部署指南
6. **docs/** - 项目文档
   - database_schema.md - 数据库结构
   - project_structure.md - 项目结构
7. **cloudfunctions/** - 云函数示例
   - crawler_node_example/ - 爬虫云函数示例
   - recordPodcastLink/ - 记录链接云函数
8. **crawler/** - 爬虫脚本示例
   - podcast_scraper_example.py - Python爬虫示例
9. **scripts/** - 部署脚本
   - deploy.sh - 部署脚本

## 敏感信息处理

在开源前，请确保移除以下敏感信息：

1. 环境ID - 替换为示例值（如"your-env-id"）
2. API密钥和密码
3. 个人账号信息
4. 内部服务器地址
5. 数据库连接字符串

## 上传项目到GitHub

1. 初始化Git仓库
   ```bash
   git init
   ```

2. 添加远程仓库
   ```bash
   git remote add origin https://github.com/mateng27/xyzrank.git
   ```

3. 添加所有文件
   ```bash
   git add .
   ```

4. 提交更改
   ```bash
   git commit -m "初始提交：小宇宙播客查询工具开源版本"
   ```

5. 推送到GitHub
   ```bash
   git push -u origin main
   ```

## 开源后的维护

1. **处理Issue**：及时回应用户提出的问题和建议
2. **审核PR**：审核并合并有价值的贡献
3. **更新文档**：保持文档的更新和准确性
4. **版本发布**：定期发布新版本，并更新CHANGELOG

## 推广项目

1. 在相关社区分享项目（如V2EX、掘金、知乎等）
2. 添加项目到awesome-lists
3. 撰写博客文章介绍项目
4. 在社交媒体上分享

## 注意事项

1. **代码质量**：确保开源的代码质量良好，有适当的注释
2. **文档完整**：提供完整的文档，帮助用户理解和使用项目
3. **许可证选择**：确认MIT许可证适合你的项目
4. **数据安全**：确保没有敏感数据被开源
5. **爬虫合规**：确保爬虫代码遵守目标网站的使用条款和robots.txt规则

## 开源项目结构检查清单

- [x] 有清晰的README
- [x] 包含许可证文件
- [x] 提供贡献指南
- [x] 包含.gitignore
- [x] 提供示例代码
- [x] 包含部署文档
- [x] 数据库结构文档
- [x] 项目结构说明
- [x] 移除敏感信息
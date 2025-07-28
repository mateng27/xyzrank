# 贡献指南

感谢您对小宇宙播客查询工具的关注！我们欢迎各种形式的贡献，包括但不限于功能请求、bug报告、代码贡献、文档改进等。

## 如何贡献

### 报告Bug

1. 确保该Bug尚未在[GitHub Issues](https://github.com/mateng27/xyzrank/issues)中被报告
2. 使用Bug报告模板创建一个新的Issue
3. 尽可能详细地描述问题，包括：
   - 问题的具体表现
   - 复现步骤
   - 预期行为
   - 截图（如适用）
   - 运行环境（浏览器、操作系统等）

### 提出新功能

1. 在GitHub Issues中创建一个新的功能请求
2. 描述该功能的目的和预期行为
3. 如果可能，提供一些实现思路或设计方案

### 提交代码

1. Fork本仓库
2. 创建您的特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交您的更改 (`git commit -m '添加了一些很棒的功能'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建一个Pull Request

### 代码风格

- 前端代码遵循Vue 3风格指南
- 使用ESLint进行代码检查
- 保持代码简洁、可读
- 添加必要的注释，特别是对于复杂的逻辑

## 开发设置

### 前端开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 代码检查
npm run lint
```

### 云函数开发

```bash
# 本地调试云函数
tcb functions:invoke crawler_node_v2 -d '{"TriggerName": "manual"}'

# 部署云函数
tcb functions:deploy crawler_node_v2
```

## 项目结构

请参考README.md中的项目结构部分，了解代码组织方式。

## 注意事项

### 爬虫开发

- 请遵守目标网站的robots.txt规则
- 添加适当的延迟，避免频繁请求
- 处理异常情况，确保爬虫稳定运行
- 考虑数据更新的增量方式，避免全量更新

### 前端开发

- 保持响应式设计，确保在不同设备上的良好体验
- 优化性能，特别是数据加载和渲染
- 考虑用户体验，提供友好的交互和反馈

## 发布流程

1. 版本号遵循[语义化版本](https://semver.org/)规范
2. 更新CHANGELOG.md记录变更
3. 创建新的Release标签

## 行为准则

请参与者遵守以下准则：

- 使用包容性语言
- 尊重不同的观点和经验
- 友善地接受建设性批评
- 关注社区最大利益
- 对其他社区成员表示同理心

## 许可证

通过贡献您的代码，您同意您的贡献将在MIT许可证下发布。
#!/bin/bash
# 部署脚本 - 用于构建和部署项目到腾讯云开发

# 环境ID - 请替换为你的环境ID
ENV_ID="your-env-id"

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 显示帮助信息
show_help() {
  echo -e "${YELLOW}小宇宙播客查询工具部署脚本${NC}"
  echo ""
  echo "用法: $0 [选项]"
  echo ""
  echo "选项:"
  echo "  -e, --env ENV_ID    指定云开发环境ID"
  echo "  -f, --frontend      仅部署前端"
  echo "  -c, --functions     仅部署云函数"
  echo "  -a, --all           部署前端和云函数 (默认)"
  echo "  -h, --help          显示帮助信息"
  echo ""
  echo "示例:"
  echo "  $0 -e podcast-tool-xxxx -a    # 部署所有内容到指定环境"
  echo "  $0 -f                         # 仅部署前端"
}

# 检查命令是否存在
check_command() {
  if ! command -v $1 &> /dev/null; then
    echo -e "${RED}错误: $1 命令未找到${NC}"
    echo "请先安装 $1"
    exit 1
  fi
}

# 部署前端
deploy_frontend() {
  echo -e "${YELLOW}开始构建前端...${NC}"
  npm run build
  
  if [ $? -ne 0 ]; then
    echo -e "${RED}构建失败!${NC}"
    exit 1
  fi
  
  echo -e "${YELLOW}开始部署前端到云开发静态网站托管...${NC}"
  tcb hosting:deploy ./dist -e $ENV_ID
  
  if [ $? -ne 0 ]; then
    echo -e "${RED}部署失败!${NC}"
    exit 1
  fi
  
  echo -e "${GREEN}前端部署成功!${NC}"
}

# 部署云函数
deploy_functions() {
  echo -e "${YELLOW}开始部署云函数...${NC}"
  
  # 获取云函数目录列表
  FUNCTIONS=$(ls -d cloudfunctions/*/)
  
  for FUNC in $FUNCTIONS; do
    FUNC_NAME=$(basename $FUNC)
    echo -e "${YELLOW}部署云函数: $FUNC_NAME${NC}"
    tcb functions:deploy $FUNC_NAME -e $ENV_ID
    
    if [ $? -ne 0 ]; then
      echo -e "${RED}云函数 $FUNC_NAME 部署失败!${NC}"
    else
      echo -e "${GREEN}云函数 $FUNC_NAME 部署成功!${NC}"
    fi
  done
}

# 解析命令行参数
DEPLOY_FRONTEND=false
DEPLOY_FUNCTIONS=false

# 如果没有参数，显示帮助
if [ $# -eq 0 ]; then
  DEPLOY_FRONTEND=true
  DEPLOY_FUNCTIONS=true
fi

# 解析参数
while [[ $# -gt 0 ]]; do
  key="$1"
  case $key in
    -e|--env)
      ENV_ID="$2"
      shift
      shift
      ;;
    -f|--frontend)
      DEPLOY_FRONTEND=true
      shift
      ;;
    -c|--functions)
      DEPLOY_FUNCTIONS=true
      shift
      ;;
    -a|--all)
      DEPLOY_FRONTEND=true
      DEPLOY_FUNCTIONS=true
      shift
      ;;
    -h|--help)
      show_help
      exit 0
      ;;
    *)
      echo -e "${RED}未知选项: $key${NC}"
      show_help
      exit 1
      ;;
  esac
done

# 检查环境ID
if [ "$ENV_ID" == "your-env-id" ]; then
  echo -e "${RED}错误: 请指定有效的环境ID${NC}"
  echo "使用 -e 选项指定环境ID，例如: $0 -e podcast-tool-xxxx"
  exit 1
fi

# 检查必要的命令
check_command npm
check_command tcb

# 执行部署
echo -e "${YELLOW}开始部署到环境: $ENV_ID${NC}"

if [ "$DEPLOY_FRONTEND" = true ]; then
  deploy_frontend
fi

if [ "$DEPLOY_FUNCTIONS" = true ]; then
  deploy_functions
fi

echo -e "${GREEN}部署完成!${NC}"
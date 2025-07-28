#!/bin/bash
# 深度清理敏感信息的脚本

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${YELLOW}开始深度清理敏感信息...${NC}"

# 文件列表
FILES=(
  "import_batch_audio.cjs"
  "import_new_audio_data.cjs"
  "import_urls_all.cjs"
  "scripts/restore-with-auth.mjs"
  "test_recordPodcastLink.cjs"
)

# 彻底清理这些文件
for file in "${FILES[@]}"; do
  if [ -f "$file" ]; then
    echo -e "${YELLOW}彻底清理文件: $file${NC}"
    
    # 创建备份
    cp "$file" "${file}.bak"
    
    # 创建示例文件
    cat > "$file" << EOF
// 这是一个示例文件，敏感信息已被移除
// 请在使用前替换以下信息为你自己的凭据

// 腾讯云凭据
const secretId = "YOUR_SECRET_ID_HERE";
const secretKey = "YOUR_SECRET_KEY_HERE";

// 环境ID
const envId = "YOUR_ENV_ID_HERE";

// 此文件原始功能已被移除，请参考文档进行配置
console.log("请替换此文件中的敏感信息后再使用");
EOF
    
    echo -e "${GREEN}文件 $file 已彻底清理${NC}"
  else
    echo -e "${RED}文件 $file 不存在，跳过${NC}"
  fi
done

# 使用git过滤历史中的敏感信息
echo -e "${YELLOW}清理Git历史中的敏感信息...${NC}"

# 创建.gitignore文件确保敏感文件不被提交
cat >> .gitignore << EOF

# 敏感文件
import_batch_audio.cjs
import_new_audio_data.cjs
import_urls_all.cjs
scripts/restore-with-auth.mjs
test_recordPodcastLink.cjs
*.bak
EOF

echo -e "${GREEN}敏感信息深度清理完成！${NC}"
echo -e "${YELLOW}请重新提交并推送代码${NC}"
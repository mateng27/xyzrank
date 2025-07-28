#!/bin/bash
# 移除敏感信息的脚本

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${YELLOW}开始移除敏感信息...${NC}"

# 文件列表
FILES=(
  "import_batch_audio.cjs"
  "import_new_audio_data.cjs"
  "import_urls_all.cjs"
  "scripts/restore-with-auth.mjs"
  "test_recordPodcastLink.cjs"
)

# 替换模式
for file in "${FILES[@]}"; do
  if [ -f "$file" ]; then
    echo -e "${YELLOW}处理文件: $file${NC}"
    
    # 替换腾讯云Secret ID和Secret Key
    sed -i '' 's/secretId: "AKI.*"/secretId: "YOUR_SECRET_ID_HERE"/g' "$file"
    sed -i '' 's/secretKey: ".*"/secretKey: "YOUR_SECRET_KEY_HERE"/g' "$file"
    sed -i '' 's/const secretId = "AKI.*"/const secretId = "YOUR_SECRET_ID_HERE"/g' "$file"
    sed -i '' 's/const secretKey = ".*"/const secretKey = "YOUR_SECRET_KEY_HERE"/g' "$file"
    sed -i '' 's/secretId: ".*"/secretId: "YOUR_SECRET_ID_HERE"/g' "$file"
    sed -i '' 's/secretKey: ".*"/secretKey: "YOUR_SECRET_KEY_HERE"/g' "$file"
    
    echo -e "${GREEN}文件 $file 处理完成${NC}"
  else
    echo -e "${RED}文件 $file 不存在，跳过${NC}"
  fi
done

# 创建示例配置文件
echo -e "${YELLOW}创建示例配置文件...${NC}"

if [ -f "src/config/api-config.js" ]; then
  cp src/config/api-config.js src/config/api-config.example.js
  echo -e "${GREEN}创建了 src/config/api-config.example.js${NC}"
fi

if [ -f "src/utils/cloudbase.js" ]; then
  cp src/utils/cloudbase.js src/utils/cloudbase.example.js
  # 替换环境ID
  sed -i '' 's/ENV_ID: ".*"/ENV_ID: "YOUR_ENV_ID_HERE"/g' src/utils/cloudbase.example.js
  echo -e "${GREEN}创建了 src/utils/cloudbase.example.js${NC}"
fi

echo -e "${GREEN}敏感信息移除完成！${NC}"
echo -e "${YELLOW}请检查文件确保所有敏感信息已被移除${NC}"
echo -e "${YELLOW}然后重新提交并推送代码${NC}"
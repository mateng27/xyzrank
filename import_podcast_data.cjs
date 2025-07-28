const cloudbase = require('@cloudbase/node-sdk');
const fs = require('fs');
const path = require('path');
const Papa = require('papaparse');

// 配置你的环境ID
const ENV_ID = 'podcast-tool-4gp3wuuv7c2e4074';

// 1. 读取 CSV 文件
const csvPath = path.join(__dirname, 'public', 'podcast_data.csv');
const csvContent = fs.readFileSync(csvPath, 'utf-8');

// 2. 解析为对象数组
const parsed = Papa.parse(csvContent, { header: true, skipEmptyLines: true });
const dataArr = parsed.data;

// 3. 初始化 cloudbase
const app = cloudbase.init({ env: ENV_ID, secretId: 'AKIDiJhsqeFdrsgR0LTO9k8JH5g5HI6h6HG1', secretKey: 'bzCD0bz96qMirmU0LTPBk6HG2au1yhT7' });
const db = app.database();

async function batchImport() {
  let success = 0, fail = 0;
  for (const item of dataArr) {
    // 以 album_id 作为唯一键，存在则更新，不存在则插入
    try {
      const exist = await db.collection('podcast_data').where({ album_id: item.album_id }).get();
      if (exist.data && exist.data.length > 0) {
        await db.collection('podcast_data').where({ album_id: item.album_id }).update(item);
      } else {
        await db.collection('podcast_data').add(item);
      }
      success++;
    } catch (e) {
      console.error('导入失败:', item.album_id, e.message);
      fail++;
    }
  }
  console.log(`导入完成，成功: ${success}，失败: ${fail}`);
}

batchImport(); 
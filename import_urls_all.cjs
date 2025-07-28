const cloudbase = require('@cloudbase/node-sdk');
const fs = require('fs');
const path = require('path');

const ENV_ID = 'cloud1-3gornfylb461f68d';
const SECRET_ID = 'AKIDiJhsqeFdrsgR0LTO9k8JH5g5HI6h6HG1';
const SECRET_KEY = 'bzCD0bz96qMirmU0LTPBk6HG2au1yhT7';

const urlsPath = path.join(__dirname, 'urls_all.txt');
const lines = fs.readFileSync(urlsPath, 'utf-8').split('\n').map(l => l.trim()).filter(l => l);
// 保留原始顺序和行号
const urlLineMap = [];
lines.forEach((url, idx) => {
  if (url) urlLineMap.push({ url, line: idx + 1 });
});
// 去重，保留首次出现的行号
const seen = new Set();
const urlWithLine = urlLineMap.filter(item => {
  if (seen.has(item.url)) return false;
  seen.add(item.url);
  return true;
});

const app = cloudbase.init({ env: ENV_ID, secretId: SECRET_ID, secretKey: SECRET_KEY });
const db = app.database();

async function batchImport() {
  let success = 0, fail = 0, update = 0;
  for (const { url, line } of urlWithLine) {
    try {
      const exist = await db.collection('podcast_urls').where({ url }).get();
      if (exist.data && exist.data.length > 0) {
        // 已存在则更新 desc
        await db.collection('podcast_urls').where({ url }).update({ desc: String(line) });
        update++;
        continue;
      }
      await db.collection('podcast_urls').add({
        url,
        desc: String(line),
        created_at: new Date(),
        status: 'new'
      });
      success++;
    } catch (e) {
      console.error('导入/更新失败:', url, e.message);
      fail++;
    }
  }
  console.log(`导入完成，新增: ${success}，更新desc: ${update}，失败: ${fail}`);
}

batchImport(); 
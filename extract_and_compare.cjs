const fs = require('fs')
const path = require('path')

// 读取本地文件并提取URL
function extractUrls() {
  const filePath = '/Users/mateng/xyzrank_v5/all_xiaoyuzhou_links.txt'
  const content = fs.readFileSync(filePath, 'utf8')
  
  // 使用正则表达式提取所有小宇宙播客URL
  const urlRegex = /https:\/\/www\.xiaoyuzhoufm\.com\/podcast\/[a-f0-9]+/g
  const urls = content.match(urlRegex) || []
  
  console.log(`从文件中提取到 ${urls.length} 个URL`)
  return urls
}

// 将URL列表保存到文件，方便后续使用
function saveUrlsToFile(urls) {
  const outputPath = '/Users/mateng/xyzrank_v5/extracted_urls.json'
  fs.writeFileSync(outputPath, JSON.stringify(urls, null, 2))
  console.log(`URL列表已保存到: ${outputPath}`)
}

// 主函数
function main() {
  console.log('开始提取URL...')
  const urls = extractUrls()
  
  if (urls.length > 0) {
    saveUrlsToFile(urls)
    console.log('URL提取完成！')
    console.log('现在可以调用云函数 compare_urls 来进行对比')
    console.log('云函数调用参数示例:')
    console.log('{')
    console.log('  "localUrls": [URL数组]')
    console.log('}')
  } else {
    console.log('没有找到有效的URL')
  }
}

main() 
const fs = require('fs')

// 读取提取的URL文件
function loadUrls() {
  const filePath = '/Users/mateng/xyzrank_v5/extracted_urls.json'
  const content = fs.readFileSync(filePath, 'utf8')
  return JSON.parse(content)
}

// 将数组分批
function chunkArray(array, chunkSize) {
  const chunks = []
  for (let i = 0; i < array.length; i += chunkSize) {
    chunks.push(array.slice(i, i + chunkSize))
  }
  return chunks
}

// 模拟云函数调用（这里只是打印信息，实际需要调用真实的云函数）
function simulateCloudFunctionCall(urls, batchIndex) {
  console.log(`批次 ${batchIndex + 1}: 处理 ${urls.length} 个URL`)
  console.log(`第一个URL: ${urls[0]}`)
  console.log(`最后一个URL: ${urls[urls.length - 1]}`)
  console.log('---')
  
  // 这里应该调用真实的云函数
  // 由于参数限制，建议每批最多50个URL
  return {
    batchIndex: batchIndex + 1,
    urlCount: urls.length,
    firstUrl: urls[0],
    lastUrl: urls[urls.length - 1]
  }
}

// 主函数
function main() {
  console.log('开始分批处理URL...')
  
  const allUrls = loadUrls()
  console.log(`总共 ${allUrls.length} 个URL`)
  
  // 每批处理50个URL
  const batchSize = 50
  const batches = chunkArray(allUrls, batchSize)
  
  console.log(`分为 ${batches.length} 个批次处理`)
  console.log('')
  
  const results = []
  
  for (let i = 0; i < batches.length; i++) {
    const result = simulateCloudFunctionCall(batches[i], i)
    results.push(result)
  }
  
  console.log('')
  console.log('处理完成！')
  console.log(`总共处理了 ${results.length} 个批次`)
  
  // 保存批次信息到文件
  const batchInfo = {
    totalUrls: allUrls.length,
    batchSize: batchSize,
    totalBatches: batches.length,
    batches: batches.map((batch, index) => ({
      batchIndex: index + 1,
      urlCount: batch.length,
      firstUrl: batch[0],
      lastUrl: batch[batch.length - 1]
    }))
  }
  
  fs.writeFileSync('/Users/mateng/xyzrank_v5/batch_info.json', JSON.stringify(batchInfo, null, 2))
  console.log('批次信息已保存到: /Users/mateng/xyzrank_v5/batch_info.json')
  
  console.log('')
  console.log('现在可以手动调用云函数 compare_urls，参数示例:')
  console.log('{')
  console.log('  "localUrls": [前50个URL]')
  console.log('}')
}

main() 
const cloudbase = require('@cloudbase/node-sdk')

const app = cloudbase.init({
  env: 'podcast-tool-4gp3wuuv7c2e4074'
})

const db = app.database()

exports.main = async (event, context) => {
  try {
    console.log('开始对比URL...')
    
    // 从本地文件读取的URL列表（这里需要从event传入）
    const localUrls = event.localUrls || []
    
    if (!localUrls || localUrls.length === 0) {
      return {
        success: false,
        message: '没有提供本地URL列表'
      }
    }
    
    console.log(`本地文件包含 ${localUrls.length} 个URL`)
    
    // 从URL中提取album_id
    const localAlbumIds = localUrls.map(url => {
      const match = url.match(/\/podcast\/([a-f0-9]+)/)
      return match ? match[1] : null
    }).filter(id => id)
    
    console.log(`提取到 ${localAlbumIds.length} 个有效的album_id`)
    
    // 查询云端数据库中已存在的album_id
    const existingRecords = await db.collection('podcast_urls')
      .where({
        album_id: db.command.in(localAlbumIds)
      })
      .get()
    
    const existingAlbumIds = existingRecords.data.map(record => record.album_id)
    console.log(`云端数据库中找到 ${existingAlbumIds.length} 个已存在的album_id`)
    
    // 找出不存在的album_id
    const missingAlbumIds = localAlbumIds.filter(id => !existingAlbumIds.includes(id))
    
    console.log(`找到 ${missingAlbumIds.length} 个不存在的album_id`)
    
    // 生成对应的URL列表
    const missingUrls = missingAlbumIds.map(id => `https://www.xiaoyuzhoufm.com/podcast/${id}`)
    
    return {
      success: true,
      data: {
        totalLocalUrls: localUrls.length,
        validLocalAlbumIds: localAlbumIds.length,
        existingInCloud: existingAlbumIds.length,
        missingCount: missingAlbumIds.length,
        missingAlbumIds: missingAlbumIds,
        missingUrls: missingUrls
      }
    }
    
  } catch (error) {
    console.error('对比URL时出错:', error)
    return {
      success: false,
      message: error.message
    }
  }
} 
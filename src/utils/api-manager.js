/**
 * API管理器 - 根据配置选择不同的数据获取方式
 */

import { CURRENT_DATA_SOURCE, DATA_SOURCE } from '../config/api-config.js';
import * as StaticApi from './api.js';
import * as DirectApi from './api-direct.js';

/**
 * 获取当前使用的API实现
 * @returns {Object} API实现对象
 */
function getApiImplementation() {
  switch (CURRENT_DATA_SOURCE) {
    case DATA_SOURCE.DATABASE:
      console.log('使用数据库直连模式获取数据');
      return DirectApi;
    
    case DATA_SOURCE.STATIC:
      console.log('使用静态文件模式获取数据');
      return StaticApi;
    
    case DATA_SOURCE.HYBRID:
      console.log('使用混合模式获取数据（优先数据库，失败时降级到静态文件）');
      return DirectApi;
    
    default:
      console.warn('未知的数据源类型，使用静态文件模式');
      return StaticApi;
  }
}

// 导出当前使用的API实现
const api = getApiImplementation();

// 导出所有API方法
export const {
  fetchPodcasts,
  fetchRandomPodcast,
  fetchRandomAudio,
  getLatestGetTime,
  getPodcastRankInfo,
  recordPodcastLink,
  getPodcastsData,
  getAudiosData
} = api;

// 导出数据源信息
export const dataSourceInfo = {
  type: CURRENT_DATA_SOURCE,
  isStatic: CURRENT_DATA_SOURCE === DATA_SOURCE.STATIC,
  isDatabase: CURRENT_DATA_SOURCE === DATA_SOURCE.DATABASE,
  isHybrid: CURRENT_DATA_SOURCE === DATA_SOURCE.HYBRID
};
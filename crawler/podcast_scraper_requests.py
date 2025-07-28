#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
基于requests的播客爬虫模块
避免Chrome驱动问题的替代方案
"""

import json
import time
import logging
import requests
import re
from datetime import datetime
from urllib.parse import urljoin
import os
import sys


class PodcastScraperRequests:
    """基于requests的播客信息爬虫类"""
    
    def __init__(self, timeout=30):
        """
        初始化爬虫
        
        Args:
            timeout (int): 请求超时时间
        """
        self.timeout = timeout
        self.session = requests.Session()
        self.setup_logging()
        self.setup_session()
        
    def setup_logging(self):
        """设置日志"""
        log_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'logs')
        os.makedirs(log_dir, exist_ok=True)
        
        log_file = os.path.join(log_dir, f'scraper_requests_{datetime.now().strftime("%Y%m%d")}.log')
        
        logging.basicConfig(
            level=logging.INFO,
            format='%(asctime)s - %(levelname)s - %(message)s',
            handlers=[
                logging.FileHandler(log_file, encoding='utf-8'),
                logging.StreamHandler(sys.stdout)
            ]
        )
        self.logger = logging.getLogger(__name__)
        
    def setup_session(self):
        """设置请求会话"""
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
            'Accept-Encoding': 'gzip, deflate, br',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
        }
        self.session.headers.update(headers)
        
    def extract_album_id(self, url):
        """从URL中提取album_id"""
        match = re.search(r'/podcast/([a-f0-9]+)', url)
        return match.group(1) if match else None
        
    def scrape_podcast_info(self, url):
        """
        抓取单个播客的信息
        
        Args:
            url (str): 播客URL
            
        Returns:
            dict: 播客信息字典
        """
        album_id = self.extract_album_id(url)
        if not album_id:
            self.logger.error(f"无法从URL提取album_id: {url}")
            return None
            
        try:
            self.logger.info(f"开始抓取播客: {url}")
            
            # 发送请求获取页面内容
            response = self.session.get(url, timeout=self.timeout)
            response.raise_for_status()
            
            # 从HTML中提取__NEXT_DATA__
            html_content = response.text
            next_data = self.extract_next_data(html_content)
            
            if not next_data:
                self.logger.warning(f"无法获取播客数据: {url}")
                return self._create_empty_record(album_id, url)
                
            # 解析播客信息
            podcast_data = next_data.get('props', {}).get('pageProps', {}).get('podcast')
            if not podcast_data:
                # 尝试从其他可能的路径获取数据
                podcast_data = next_data.get('props', {}).get('pageProps', {}).get('data', {}).get('podcast')
                
            # 处理podcast_data可能是字符串的情况
            if isinstance(podcast_data, str):
                try:
                    podcast_data = json.loads(podcast_data)
                    self.logger.debug(f"成功解析字符串格式的播客数据: {url}")
                except json.JSONDecodeError as e:
                    self.logger.error(f"解析播客数据字符串失败: {url}, {e}")
                    return self._create_empty_record(album_id, url)
                    
            if not podcast_data or not isinstance(podcast_data, dict):
                self.logger.warning(f"播客数据结构异常: {url}, 数据类型: {type(podcast_data)}")
                return self._create_empty_record(album_id, url)
                
            info = self._parse_podcast_data(podcast_data, album_id, url)
            self.logger.info(f"成功抓取播客: {info['album_name']}")
            return info
            
        except requests.exceptions.RequestException as e:
            self.logger.error(f"请求错误: {url}, {e}")
            return self._create_empty_record(album_id, url)
        except Exception as e:
            self.logger.error(f"抓取播客信息时发生错误: {url}, {e}")
            return self._create_empty_record(album_id, url)
            
    def extract_next_data(self, html_content):
        """从HTML中提取__NEXT_DATA__"""
        try:
            # 查找__NEXT_DATA__脚本标签
            pattern = r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>'
            match = re.search(pattern, html_content, re.DOTALL)
            
            if match:
                json_str = match.group(1)
                return json.loads(json_str)
            else:
                self.logger.warning("未找到__NEXT_DATA__")
                return None
                
        except json.JSONDecodeError as e:
            self.logger.error(f"解析JSON数据失败: {e}")
            return None
        except Exception as e:
            self.logger.error(f"提取__NEXT_DATA__失败: {e}")
            return None
            
    def _parse_podcast_data(self, data, album_id, url):
        """解析播客数据"""
        try:
            get_time = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            
            # 确保data是字典类型
            if not isinstance(data, dict):
                self.logger.error(f"播客数据不是字典类型: {type(data)}, URL: {url}")
                return self._create_empty_record(album_id, url)
            
            # 解析更新时间
            update_time = ''
            latest_pub_date = data.get('latestEpisodePubDate')
            if latest_pub_date:
                try:
                    if isinstance(latest_pub_date, str):
                        update_time = datetime.fromisoformat(latest_pub_date.replace('Z', '+00:00')).strftime('%Y-%m-%d %H:%M:%S')
                    else:
                        update_time = str(latest_pub_date)
                except Exception as e:
                    self.logger.warning(f"解析更新时间失败: {e}, 原始值: {latest_pub_date}")
                    update_time = str(latest_pub_date) if latest_pub_date else ''
                    
            # 解析作者信息
            author_name = ''
            podcasters = data.get('podcasters')
            if podcasters and isinstance(podcasters, list):
                try:
                    authors = []
                    for p in podcasters:
                        if isinstance(p, dict) and p.get('nickname'):
                            authors.append(str(p.get('nickname', '')))
                    author_name = ', '.join(authors)
                except Exception as e:
                    self.logger.warning(f"解析作者信息失败: {e}")
                    author_name = ''
            
            # 解析分类信息
            category = '播客'  # 默认分类
            topic_labels = data.get('topicLabels')
            if topic_labels and isinstance(topic_labels, list):
                try:
                    labels = []
                    for label in topic_labels:
                        if isinstance(label, dict) and label.get('name'):
                            labels.append(str(label.get('name', '')))
                        elif isinstance(label, str):
                            labels.append(label)
                    if labels:
                        category = ', '.join(labels)
                except Exception as e:
                    self.logger.warning(f"解析分类信息失败: {e}")
                    category = '播客'
                    
            # 安全获取各个字段
            album_name = str(data.get('title', ''))
            summary = str(data.get('description', ''))
            subscribe_count = data.get('subscriptionCount', 0)
            track_count = data.get('episodeCount', 0)
            
            # 确保数值字段是整数
            try:
                subscribe_count = int(subscribe_count) if subscribe_count else 0
            except (ValueError, TypeError):
                subscribe_count = 0
                
            try:
                track_count = int(track_count) if track_count else 0
            except (ValueError, TypeError):
                track_count = 0
                    
            return {
                'album_id': album_id,
                'album_name': album_name,
                'category': category,
                'summary': summary,
                'author_name': author_name,
                'subscribe_count': subscribe_count,
                'link_url': url,
                'track_count': track_count,
                'get_time': get_time,
                'update_time': update_time
            }
            
        except Exception as e:
            self.logger.error(f"解析播客数据时发生错误: {e}, URL: {url}")
            return self._create_empty_record(album_id, url)
        
    def _create_empty_record(self, album_id, url):
        """创建空记录"""
        return {
            'album_id': album_id,
            'album_name': '',
            'category': '',
            'summary': '',
            'author_name': '',
            'subscribe_count': 0,
            'link_url': url,
            'track_count': 0,
            'get_time': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            'update_time': ''
        }
        
    def scrape_multiple_podcasts(self, urls, delay=2):
        """
        批量抓取多个播客信息
        
        Args:
            urls (list): URL列表
            delay (int): 请求间隔时间（秒）
            
        Returns:
            list: 播客信息列表
        """
        results = []
        total = len(urls)
        
        for i, url in enumerate(urls, 1):
            self.logger.info(f"进度: {i}/{total} - 处理URL: {url}")
            
            try:
                info = self.scrape_podcast_info(url)
                if info:
                    results.append(info)
                    
                # 添加延迟避免被反爬
                if i < total:
                    time.sleep(delay)
                    
            except KeyboardInterrupt:
                self.logger.info("用户中断爬取")
                break
            except Exception as e:
                self.logger.error(f"处理URL时发生错误: {url}, {e}")
                continue
                
        self.logger.info(f"批量抓取完成，共处理 {len(results)} 个播客")
        return results
        
    def close(self):
        """关闭会话"""
        if self.session:
            self.session.close()
            self.logger.info("请求会话已关闭")
            
    def __enter__(self):
        return self
        
    def __exit__(self, exc_type, exc_val, exc_tb):
        self.close()


def main():
    """测试函数"""
    test_urls = [
        "https://www.xiaoyuzhoufm.com/podcast/65cef9e3cace72dff8d98de3",
        "https://www.xiaoyuzhoufm.com/podcast/5e2839ca418a84a0462431b7"
    ]
    
    with PodcastScraperRequests() as scraper:
        results = scraper.scrape_multiple_podcasts(test_urls)
        
        # 打印结果
        for result in results:
            print(f"播客名称: {result['album_name']}")
            print(f"作者: {result['author_name']}")
            print(f"订阅数: {result['subscribe_count']}")
            print(f"节目数: {result['track_count']}")
            print("-" * 50)


if __name__ == "__main__":
    main()


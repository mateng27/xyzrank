#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
播客爬虫核心模块
支持批量抓取小宇宙播客信息
"""

import json
import time
import logging
import pandas as pd
from datetime import datetime
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException, WebDriverException
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.chrome.service import Service
import re
import os
import sys

class PodcastScraper:
    """播客信息爬虫类"""
    
    def __init__(self, headless=True, timeout=30):
        """
        初始化爬虫
        
        Args:
            headless (bool): 是否使用无头模式
            timeout (int): 页面加载超时时间
        """
        self.timeout = timeout
        self.driver = None
        self.setup_logging()
        self.setup_driver(headless)
        
    def setup_logging(self):
        """设置日志"""
        log_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'logs')
        os.makedirs(log_dir, exist_ok=True)
        
        log_file = os.path.join(log_dir, f'scraper_{datetime.now().strftime("%Y%m%d")}.log')
        
        logging.basicConfig(
            level=logging.INFO,
            format='%(asctime)s - %(levelname)s - %(message)s',
            handlers=[
                logging.FileHandler(log_file, encoding='utf-8'),
                logging.StreamHandler(sys.stdout)
            ]
        )
        self.logger = logging.getLogger(__name__)
        
    def setup_driver(self, headless=True):
        """设置Chrome驱动"""
        try:
            chrome_options = Options()
            if headless:
                chrome_options.add_argument('--headless')
            chrome_options.add_argument('--no-sandbox')
            chrome_options.add_argument('--disable-dev-shm-usage')
            chrome_options.add_argument('--disable-gpu')
            chrome_options.add_argument('--window-size=1920,1080')
            chrome_options.add_argument('--disable-blink-features=AutomationControlled')
            chrome_options.add_experimental_option("excludeSwitches", ["enable-automation"])
            chrome_options.add_experimental_option('useAutomationExtension', False)
            chrome_options.add_argument('--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36')
            
            # 尝试自动获取匹配的驱动版本
            try:
                service = Service(ChromeDriverManager().install())
            except Exception as e:
                self.logger.warning(f"自动获取驱动失败，尝试使用系统驱动: {e}")
                # 尝试使用系统中的chromedriver
                service = Service()
            
            self.driver = webdriver.Chrome(service=service, options=chrome_options)
            self.driver.set_page_load_timeout(self.timeout)
            
            # 执行脚本隐藏webdriver特征
            self.driver.execute_script("Object.defineProperty(navigator, 'webdriver', {get: () => undefined})")
            
            self.logger.info("Chrome驱动初始化成功")
            
        except Exception as e:
            self.logger.error(f"Chrome驱动初始化失败: {e}")
            raise
            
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
            self.driver.get(url)
            
            # 等待页面加载完成
            WebDriverWait(self.driver, self.timeout).until(
                EC.presence_of_element_located((By.TAG_NAME, "body"))
            )
            
            # 等待一段时间确保JavaScript执行完成
            time.sleep(3)
            
            # 执行JavaScript获取播客数据
            script = """
            try {
                const nextData = window.__NEXT_DATA__;
                if (nextData && nextData.props && nextData.props.pageProps && nextData.props.pageProps.podcast) {
                    return nextData.props.pageProps.podcast;
                }
                return null;
            } catch (e) {
                console.error('Error extracting data:', e);
                return null;
            }
            """
            
            podcast_data = self.driver.execute_script(script)
            
            if not podcast_data:
                self.logger.warning(f"无法获取播客数据: {url}")
                return self._create_empty_record(album_id, url)
                
            # 解析播客信息
            info = self._parse_podcast_data(podcast_data, album_id, url)
            self.logger.info(f"成功抓取播客: {info['album_name']}")
            return info
            
        except TimeoutException:
            self.logger.error(f"页面加载超时: {url}")
            return self._create_empty_record(album_id, url)
        except WebDriverException as e:
            self.logger.error(f"WebDriver错误: {url}, {e}")
            return self._create_empty_record(album_id, url)
        except Exception as e:
            self.logger.error(f"抓取播客信息时发生错误: {url}, {e}")
            return self._create_empty_record(album_id, url)
            
    def _parse_podcast_data(self, data, album_id, url):
        """解析播客数据"""
        get_time = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        
        # 解析更新时间
        update_time = ''
        if data.get('latestEpisodePubDate'):
            try:
                update_time = datetime.fromisoformat(data['latestEpisodePubDate'].replace('Z', '+00:00')).strftime('%Y-%m-%d %H:%M:%S')
            except:
                update_time = data.get('latestEpisodePubDate', '')
                
        # 解析作者信息
        author_name = ''
        if data.get('podcasters'):
            authors = [p.get('nickname', '') for p in data['podcasters'] if p.get('nickname')]
            author_name = ', '.join(authors)
        
        # 解析分类信息
        category = '播客'  # 默认分类
        if data.get('topicLabels'):
            labels = [label.get('name', '') for label in data['topicLabels'] if label.get('name')]
            if labels:
                category = ', '.join(labels)
                
        return {
            'album_id': album_id,
            'album_name': data.get('title', ''),
            'category': category,
            'summary': data.get('description', ''),
            'author_name': author_name,
            'subscribe_count': data.get('subscriptionCount', 0),
            'link_url': url,
            'track_count': data.get('episodeCount', 0),
            'get_time': get_time,
            'update_time': update_time
        }
        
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
        """关闭浏览器驱动"""
        if self.driver:
            self.driver.quit()
            self.logger.info("浏览器驱动已关闭")
            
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
    
    with PodcastScraper(headless=True) as scraper:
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


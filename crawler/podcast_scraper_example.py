#!/usr/bin/env python3
# -*- coding: utf-8 -*-

"""
小宇宙播客爬虫示例
此脚本演示如何使用Python爬取小宇宙播客数据
"""

import json
import time
import random
import requests
from datetime import datetime
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

# 配置参数
MAX_RETRIES = 3  # 最大重试次数
WAIT_TIME = 10   # 页面加载等待时间(秒)
USER_AGENTS = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.114 Safari/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.114 Safari/537.36'
]

class PodcastScraper:
    """小宇宙播客爬虫类"""
    
    def __init__(self, headless=True):
        """初始化爬虫
        
        Args:
            headless: 是否使用无头模式(不显示浏览器窗口)
        """
        self.setup_driver(headless)
    
    def setup_driver(self, headless):
        """设置Selenium WebDriver
        
        Args:
            headless: 是否使用无头模式
        """
        chrome_options = Options()
        if headless:
            chrome_options.add_argument('--headless')
        
        # 添加其他必要的选项
        chrome_options.add_argument('--no-sandbox')
        chrome_options.add_argument('--disable-dev-shm-usage')
        chrome_options.add_argument(f'user-agent={random.choice(USER_AGENTS)}')
        
        # 初始化WebDriver
        self.driver = webdriver.Chrome(options=chrome_options)
        self.driver.set_page_load_timeout(30)
    
    def scrape_podcast(self, url):
        """爬取播客数据
        
        Args:
            url: 播客页面URL
            
        Returns:
            dict: 播客数据
        """
        print(f"开始爬取播客: {url}")
        
        for attempt in range(MAX_RETRIES):
            try:
                # 访问页面
                self.driver.get(url)
                
                # 等待页面加载完成
                WebDriverWait(self.driver, WAIT_TIME).until(
                    EC.presence_of_element_located((By.ID, "__NEXT_DATA__"))
                )
                
                # 提取JSON数据
                json_element = self.driver.find_element(By.ID, "__NEXT_DATA__")
                json_text = json_element.get_attribute('textContent')
                json_data = json.loads(json_text)
                
                # 从JSON中提取播客数据
                podcast_data = json_data['props']['pageProps']['podcast']
                
                # 构建结果
                result = {
                    'album_id': podcast_data['id'],
                    'album_name': podcast_data['title'],
                    'author_name': podcast_data['author']['name'],
                    'summary': podcast_data['description'],
                    'category': podcast_data['category']['name'],
                    'subscribe_count': podcast_data['subscribeCount'],
                    'track_count': podcast_data['episodeCount'],
                    'link_url': url,
                    'get_time': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                    'update_time': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
                }
                
                print(f"成功爬取播客: {result['album_name']}")
                return result
                
            except Exception as e:
                print(f"爬取失败 (尝试 {attempt+1}/{MAX_RETRIES}): {str(e)}")
                time.sleep(2)  # 等待一段时间后重试
        
        # 所有尝试都失败
        raise Exception(f"无法爬取播客数据: {url}")
    
    def scrape_audio(self, url):
        """爬取单集音频数据
        
        Args:
            url: 音频页面URL
            
        Returns:
            dict: 音频数据
        """
        print(f"开始爬取音频: {url}")
        
        for attempt in range(MAX_RETRIES):
            try:
                # 访问页面
                self.driver.get(url)
                
                # 等待页面加载完成
                WebDriverWait(self.driver, WAIT_TIME).until(
                    EC.presence_of_element_located((By.ID, "__NEXT_DATA__"))
                )
                
                # 提取JSON数据
                json_element = self.driver.find_element(By.ID, "__NEXT_DATA__")
                json_text = json_element.get_attribute('textContent')
                json_data = json.loads(json_text)
                
                # 从JSON中提取音频数据
                audio_data = json_data['props']['pageProps']['episode']
                podcast_data = json_data['props']['pageProps']['podcast']
                
                # 构建结果
                result = {
                    'track_id': audio_data['id'],
                    'title': audio_data['title'],
                    'description': audio_data['description'],
                    'duration': audio_data['duration'],
                    'play_count': audio_data['playCount'],
                    'comment_count': audio_data['commentCount'],
                    'link_url': url,
                    'audio_url': audio_data['enclosureUrl'],
                    'album_id': podcast_data['id'],
                    'podcast_name': podcast_data['title'],
                    'get_time': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                    'update_time': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
                }
                
                print(f"成功爬取音频: {result['title']}")
                return result
                
            except Exception as e:
                print(f"爬取失败 (尝试 {attempt+1}/{MAX_RETRIES}): {str(e)}")
                time.sleep(2)  # 等待一段时间后重试
        
        # 所有尝试都失败
        raise Exception(f"无法爬取音频数据: {url}")
    
    def close(self):
        """关闭WebDriver"""
        if hasattr(self, 'driver'):
            self.driver.quit()


def main():
    """主函数"""
    # 示例URL
    podcast_url = "https://www.xiaoyuzhoufm.com/podcast/5e280faf418a84a0461fc874"
    audio_url = "https://www.xiaoyuzhoufm.com/episode/6574e2e8e490c5dee5bcc0f4"
    
    try:
        # 初始化爬虫
        scraper = PodcastScraper(headless=True)
        
        # 爬取播客数据
        podcast_data = scraper.scrape_podcast(podcast_url)
        print(json.dumps(podcast_data, ensure_ascii=False, indent=2))
        
        # 爬取音频数据
        audio_data = scraper.scrape_audio(audio_url)
        print(json.dumps(audio_data, ensure_ascii=False, indent=2))
        
    except Exception as e:
        print(f"爬虫执行失败: {str(e)}")
    
    finally:
        # 关闭爬虫
        if 'scraper' in locals():
            scraper.close()


if __name__ == "__main__":
    main()
#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
定时执行调度器
支持每周执行一次爬虫程序
"""

import os
import sys
import time
import logging
import schedule
from datetime import datetime, timedelta
import threading

# 添加当前目录到Python路径
sys.path.append(os.path.dirname(__file__))

from main import PodcastCrawlerMain


class PodcastScheduler:
    """播客爬虫调度器"""
    
    def __init__(self, urls_file=None, delay=2, batch_size=10):
        """
        初始化调度器
        
        Args:
            urls_file (str): URL文件路径
            delay (int): 请求间隔时间
            batch_size (int): 批次大小
        """
        self.setup_logging()
        self.urls_file = urls_file or os.path.join(
            os.path.dirname(os.path.dirname(__file__)), 'urls.txt'
        )
        self.delay = delay
        self.batch_size = batch_size
        self.crawler = PodcastCrawlerMain(batch_size=batch_size)
        self.logger = logging.getLogger(__name__)
        self.running = False
        
    def setup_logging(self):
        """设置日志"""
        log_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'logs')
        os.makedirs(log_dir, exist_ok=True)
        
        log_file = os.path.join(log_dir, f'scheduler_{datetime.now().strftime("%Y%m%d")}.log')
        
        logging.basicConfig(
            level=logging.INFO,
            format='%(asctime)s - %(levelname)s - %(message)s',
            handlers=[
                logging.FileHandler(log_file, encoding='utf-8'),
                logging.StreamHandler(sys.stdout)
            ]
        )
        
    def run_crawl_task(self):
        """执行爬取任务"""
        try:
            self.logger.info("开始执行定时爬取任务")
            
            if not os.path.exists(self.urls_file):
                self.logger.error(f"URL文件不存在: {self.urls_file}")
                return
                
            # 执行爬取
            self.crawler.run_from_file(self.urls_file, self.delay)
            
            self.logger.info("定时爬取任务完成")
            
        except Exception as e:
            self.logger.error(f"定时爬取任务失败: {e}")
            
    def schedule_weekly(self, day_of_week='monday', time_str='09:00'):
        """
        设置每周定时任务
        
        Args:
            day_of_week (str): 星期几 (monday, tuesday, etc.)
            time_str (str): 时间 (HH:MM格式)
        """
        try:
            # 设置定时任务
            getattr(schedule.every(), day_of_week.lower()).at(time_str).do(self.run_crawl_task)
            
            self.logger.info(f"已设置每周{day_of_week} {time_str}执行爬取任务")
            
            # 显示下次执行时间
            next_run = schedule.next_run()
            if next_run:
                self.logger.info(f"下次执行时间: {next_run}")
                
        except Exception as e:
            self.logger.error(f"设置定时任务失败: {e}")
            
    def run_scheduler(self):
        """运行调度器"""
        self.running = True
        self.logger.info("调度器已启动")
        
        try:
            while self.running:
                schedule.run_pending()
                time.sleep(60)  # 每分钟检查一次
                
        except KeyboardInterrupt:
            self.logger.info("调度器被用户中断")
        except Exception as e:
            self.logger.error(f"调度器运行错误: {e}")
        finally:
            self.running = False
            self.logger.info("调度器已停止")
            
    def stop_scheduler(self):
        """停止调度器"""
        self.running = False
        
    def get_schedule_info(self):
        """获取调度信息"""
        jobs = schedule.jobs
        
        print("=" * 50)
        print("调度器状态")
        print("=" * 50)
        print(f"运行状态: {'运行中' if self.running else '已停止'}")
        print(f"URL文件: {self.urls_file}")
        print(f"请求延迟: {self.delay}秒")
        print(f"批次大小: {self.batch_size}")
        
        if jobs:
            print(f"\n定时任务 ({len(jobs)}个):")
            for i, job in enumerate(jobs, 1):
                print(f"  {i}. {job}")
                
            next_run = schedule.next_run()
            if next_run:
                print(f"\n下次执行: {next_run}")
        else:
            print("\n没有设置定时任务")
            
        print("=" * 50)
        
    def run_once(self):
        """立即执行一次爬取任务"""
        self.logger.info("手动执行爬取任务")
        self.run_crawl_task()


def main():
    """主函数"""
    import argparse
    
    parser = argparse.ArgumentParser(description='播客爬虫调度器')
    parser.add_argument('--file', '-f', help='URL文件路径')
    parser.add_argument('--delay', '-d', type=int, default=2, help='请求间隔时间（秒）')
    parser.add_argument('--batch-size', '-b', type=int, default=10, help='批次大小')
    parser.add_argument('--day', default='monday', help='执行日期 (monday, tuesday, etc.)')
    parser.add_argument('--time', default='09:00', help='执行时间 (HH:MM)')
    parser.add_argument('--run-once', action='store_true', help='立即执行一次')
    parser.add_argument('--status', '-s', action='store_true', help='显示调度器状态')
    
    args = parser.parse_args()
    
    scheduler = PodcastScheduler(
        urls_file=args.file,
        delay=args.delay,
        batch_size=args.batch_size
    )
    
    if args.status:
        scheduler.get_schedule_info()
        return
        
    if args.run_once:
        scheduler.run_once()
        return
        
    # 设置定时任务并运行
    scheduler.schedule_weekly(args.day, args.time)
    scheduler.get_schedule_info()
    
    try:
        scheduler.run_scheduler()
    except KeyboardInterrupt:
        print("\n调度器已停止")


if __name__ == "__main__":
    main()


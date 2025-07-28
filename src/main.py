#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
播客爬虫主程序
整合爬虫、数据管理、断点续爬等功能
"""

import os
import sys
import argparse
import json

# 保证可以import到云函数核心逻辑
sys.path.append(os.path.join(os.path.dirname(__file__), '../cloudfunctions/crawler'))
from crawler_core import run_crawler_and_save_csv

PROGRESS_PATH = os.path.join(os.path.dirname(__file__), '../data/crawl_progress.json')

def has_unfinished_progress():
    if not os.path.exists(PROGRESS_PATH):
        return False
    try:
        with open(PROGRESS_PATH, 'r', encoding='utf-8') as f:
            progress = json.load(f)
        total = progress.get('total_count', 0)
        completed = progress.get('completed_count', 0)
        return completed < total
    except Exception:
        return False

def main():
    parser = argparse.ArgumentParser(description='播客爬虫本地自动化入口')
    parser.add_argument('--file', '-f', default='urls.txt', help='包含URL的文件路径')
    parser.add_argument('--output', '-o', default='../public/podcast_data.csv', help='输出csv路径')
    parser.add_argument('--batch-size', '-b', type=int, default=10, help='批次大小')
    parser.add_argument('--delay', '-d', type=int, default=2, help='请求间隔时间（秒）')
    args = parser.parse_args()

    # 自动判断是否断点续爬
    resume = has_unfinished_progress()
    if resume:
        print('检测到未完成任务，自动断点续爬...')
    else:
        print('无未完成任务，将新建任务...')

    run_crawler_and_save_csv(
        output_path=args.output,
        urls_file=args.file,
        batch_size=args.batch_size,
        delay=args.delay,
        resume=resume
    )

if __name__ == "__main__":
    main()
#!/usr/bin/env python3
"""
本地运行爬虫程序的脚本
"""
import os
import sys
import shutil
import glob
import datetime

# 添加crawler目录到Python路径
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'crawler'))

from crawler_core import run_crawler_and_save_csv

if __name__ == "__main__":
    # === 自动备份 public 目录下所有 .csv 文件到 backups 目录 ===
    backup_dir = "backups"
    os.makedirs(backup_dir, exist_ok=True)
    timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    csv_files = glob.glob("public/*.csv")
    for csv_file in csv_files:
        base = os.path.basename(csv_file)
        backup_name = f"{os.path.splitext(base)[0]}_{timestamp}.csv"
        backup_path = os.path.join(backup_dir, backup_name)
        shutil.copy2(csv_file, backup_path)
        print(f"已备份: {csv_file} -> {backup_path}")
    # === 备份结束 ===
    # 设置输出路径为public目录
    output_path = "public/podcast_data.csv"
    
    # 确保public目录存在
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    
    print("开始运行爬虫程序...")
    print(f"输出路径: {output_path}")
    
    # 运行爬虫
    run_crawler_and_save_csv(
        output_path=output_path,
        urls_file='urls.txt',
        batch_size=5,  # 减小批次大小，避免请求过于频繁
        delay=3,       # 增加延迟时间
        resume=True    # 启用断点续传，默认支持批次延续
    )
    
    print("爬虫程序执行完成！") 

    # === 新增：自动将 CSV 转为 JSON，便于前端读取 ===
    import pandas as pd
    csv_path = "public/podcast_data.csv"
    json_path = "public/podcast_data.json"
    if os.path.exists(csv_path):
        df = pd.read_csv(csv_path, encoding="utf-8")
        df.to_json(json_path, orient="records", force_ascii=False, indent=2)
        print(f"已生成 JSON 数据: {json_path}") 

    # === 新增：自动将 audio_data.csv 转为 audio_data.json ===
    audio_csv_path = "public/audio_data.csv"
    audio_json_path = "public/audio_data.json"
    if os.path.exists(audio_csv_path):
        df_audio = pd.read_csv(audio_csv_path, encoding="utf-8")
        df_audio.to_json(audio_json_path, orient="records", force_ascii=False, indent=2)
        print(f"已生成 JSON 数据: {audio_json_path}") 
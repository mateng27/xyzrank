#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
数据管理模块
负责CSV文件的读写、数据更新和备份
"""

import os
import pandas as pd
import shutil
from datetime import datetime
import logging


class DataManager:
    """数据管理类"""
    
    def __init__(self, data_dir=None, backup_dir=None):
        """
        初始化数据管理器
        
        Args:
            data_dir (str): 数据目录路径
            backup_dir (str): 备份目录路径
        """
        self.base_dir = os.path.dirname(os.path.dirname(__file__))
        self.data_dir = data_dir or os.path.join(self.base_dir, 'public')
        self.backup_dir = backup_dir or os.path.join(self.base_dir, 'backups')
        
        # 确保目录存在
        os.makedirs(self.data_dir, exist_ok=True)
        os.makedirs(self.backup_dir, exist_ok=True)
        
        self.csv_file = os.path.join(self.data_dir, 'podcast_data.csv')
        self.logger = logging.getLogger(__name__)
        
    def create_backup(self):
        """创建数据备份"""
        if not os.path.exists(self.csv_file):
            self.logger.info("数据文件不存在，跳过备份")
            return None
            
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        backup_file = os.path.join(self.backup_dir, f'podcast_data_backup_{timestamp}.csv')
        
        try:
            shutil.copy2(self.csv_file, backup_file)
            self.logger.info(f"数据备份成功: {backup_file}")
            return backup_file
        except Exception as e:
            self.logger.error(f"数据备份失败: {e}")
            return None
            
    def load_existing_data(self):
        """加载现有数据"""
        if not os.path.exists(self.csv_file):
            self.logger.info("数据文件不存在，创建新的DataFrame")
            return pd.DataFrame(columns=[
                'album_id', 'album_name', 'category', 'summary', 
                'author_name', 'subscribe_count', 'link_url', 
                'track_count', 'get_time', 'update_time'
            ])
            
        try:
            df = pd.read_csv(self.csv_file, encoding='utf-8')
            self.logger.info(f"成功加载现有数据，共 {len(df)} 条记录")
            return df
        except Exception as e:
            self.logger.error(f"加载数据文件失败: {e}")
            return pd.DataFrame(columns=[
                'album_id', 'album_name', 'category', 'summary', 
                'author_name', 'subscribe_count', 'link_url', 
                'track_count', 'get_time', 'update_time'
            ])
            
    def update_data(self, new_data_list, backup=False):
        """
        更新数据
        
        Args:
            new_data_list (list): 新抓取的数据列表
            backup (bool): 是否在更新前创建备份，默认为False
            
        Returns:
            tuple: (更新数量, 新增数量)
        """
        if not new_data_list:
            self.logger.info("没有新数据需要更新")
            return 0, 0
            
        # 可选创建备份
        if backup:
            self.create_backup()
        
        # 加载现有数据
        existing_df = self.load_existing_data()
        
        # 转换新数据为DataFrame
        new_df = pd.DataFrame(new_data_list)
        
        updated_count = 0
        added_count = 0
        
        # 处理每条新数据
        for _, new_row in new_df.iterrows():
            album_id = new_row['album_id']
            
            # 检查是否已存在
            existing_mask = existing_df['album_id'] == album_id
            
            if existing_mask.any():
                # 更新现有记录
                existing_index = existing_df[existing_mask].index[0]
                
                # 只更新特定字段，保持category和summary不变
                for column in new_row.index:
                    if column in ['album_id', 'link_url', 'get_time']:
                        # 这些字段总是更新
                        existing_df.loc[existing_index, column] = new_row[column]
                    elif column in ['category', 'summary']:
                        # 这些字段不再更新，保持原值
                        continue
                    else:
                        # 其他字段如果新数据不为空则更新
                        if pd.notna(new_row[column]) and new_row[column] not in ['', 0]:
                            existing_df.loc[existing_index, column] = new_row[column]
                            
                updated_count += 1
                self.logger.info(f"更新记录: {new_row['album_name']} (ID: {album_id})")
                
            else:
                # 新增记录
                existing_df = pd.concat([existing_df, new_row.to_frame().T], ignore_index=True)
                added_count += 1
                self.logger.info(f"新增记录: {new_row['album_name']} (ID: {album_id})")
                
        # 保存更新后的数据
        try:
            existing_df.to_csv(self.csv_file, index=False, encoding='utf-8')
            self.logger.info(f"数据保存成功: 更新 {updated_count} 条，新增 {added_count} 条")
        except Exception as e:
            self.logger.error(f"数据保存失败: {e}")
            raise
            
        return updated_count, added_count
        
    def get_data_summary(self):
        """获取数据摘要"""
        if not os.path.exists(self.csv_file):
            return {"total_records": 0, "last_update": None}
            
        try:
            df = pd.read_csv(self.csv_file, encoding='utf-8')
            
            # 获取最后更新时间
            last_update = None
            if 'get_time' in df.columns and not df['get_time'].empty:
                last_update = df['get_time'].max()
                
            return {
                "total_records": len(df),
                "last_update": last_update,
                "file_path": self.csv_file
            }
        except Exception as e:
            self.logger.error(f"获取数据摘要失败: {e}")
            return {"total_records": 0, "last_update": None, "error": str(e)}
            
    def clean_old_backups(self, keep_days=30):
        """清理旧备份文件"""
        if not os.path.exists(self.backup_dir):
            return
            
        current_time = datetime.now()
        cleaned_count = 0
        
        try:
            for filename in os.listdir(self.backup_dir):
                if filename.startswith('podcast_data_backup_') and filename.endswith('.csv'):
                    file_path = os.path.join(self.backup_dir, filename)
                    file_time = datetime.fromtimestamp(os.path.getctime(file_path))
                    
                    if (current_time - file_time).days > keep_days:
                        os.remove(file_path)
                        cleaned_count += 1
                        self.logger.info(f"删除旧备份文件: {filename}")
                        
            if cleaned_count > 0:
                self.logger.info(f"清理完成，删除了 {cleaned_count} 个旧备份文件")
                
        except Exception as e:
            self.logger.error(f"清理备份文件失败: {e}")


def main():
    """测试函数"""
    # 设置日志
    logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
    
    # 创建数据管理器
    dm = DataManager()
    
    # 测试数据
    test_data = [
        {
            'album_id': 'test123',
            'album_name': '测试播客',
            'category': '科技',
            'summary': '这是一个测试播客',
            'author_name': '测试作者',
            'subscribe_count': 1000,
            'link_url': 'https://example.com/test123',
            'track_count': 10,
            'get_time': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            'update_time': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        }
    ]
    
    # 测试更新数据
    updated, added = dm.update_data(test_data)
    print(f"更新: {updated}, 新增: {added}")
    
    # 获取数据摘要
    summary = dm.get_data_summary()
    print(f"数据摘要: {summary}")


if __name__ == "__main__":
    main()
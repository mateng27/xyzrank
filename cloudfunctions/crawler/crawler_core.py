import os
import sys
import logging
import time
import uuid
from datetime import datetime

# 兼容本地和云函数的import路径
try:
    from podcast_scraper_requests import PodcastScraperRequests
    from data_manager import DataManager
    from progress_manager import ProgressManager, BatchProcessor
except ImportError:
    from .podcast_scraper_requests import PodcastScraperRequests
    from .data_manager import DataManager
    from .progress_manager import ProgressManager, BatchProcessor

def run_crawler_and_save_csv(output_path, urls_file='urls.txt', batch_size=10, delay=2, resume=False):
    """
    通用爬虫主流程，支持本地和云函数调用。
    output_path: 最终csv保存路径（本地public/或云函数/tmp/）
    urls_file: url列表文件
    batch_size: 每批处理数量
    delay: 每个请求间隔秒数
    resume: 是否断点续传
    """
    # 日志设置
    logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
    logger = logging.getLogger(__name__)

    # 读取URL
    if not os.path.exists(urls_file):
        logger.error(f"URL文件不存在: {urls_file}")
        return
    with open(urls_file, 'r', encoding='utf-8') as f:
        urls = [line.strip() for line in f if line.strip() and not line.startswith('#')]
    if not urls:
        logger.warning("没有URL需要处理")
        return

    # 初始化管理器
    data_manager = DataManager(data_dir=os.path.dirname(output_path))
    progress_manager = ProgressManager()
    batch_processor = BatchProcessor(batch_size)

    # 断点续传
    if resume:
        progress_summary = progress_manager.get_progress_summary()
        if progress_summary['has_progress']:
            logger.info("发现未完成的任务，从断点继续")
            remaining_urls = progress_manager.get_remaining_urls()
            if remaining_urls:
                urls = remaining_urls
                logger.info(f"继续处理剩余的 {len(urls)} 个URL")
            else:
                logger.info("没有剩余URL需要处理")
                return
        else:
            logger.info("没有未完成的任务，开始新任务")

    # 生成任务ID
    task_id = f"task_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{str(uuid.uuid4())[:8]}"
    logger.info(f"开始爬取任务: {task_id}, 共 {len(urls)} 个播客")

    # 分批处理
    batches = batch_processor.split_into_batches(urls)
    all_results = []
    completed_urls = []
    failed_urls = []

    try:
        with PodcastScraperRequests() as scraper:
            for batch_idx, batch_urls in enumerate(batches, 1):
                logger.info(f"处理批次 {batch_idx}/{len(batches)}, 包含 {len(batch_urls)} 个URL")
                batch_results = []
                for url in batch_urls:
                    try:
                        result = scraper.scrape_podcast_info(url)
                        if result and result.get('album_name'):
                            batch_results.append(result)
                            completed_urls.append(url)
                        else:
                            failed_urls.append(url)
                    except Exception as e:
                        logger.error(f"处理URL失败: {url}, {e}")
                        failed_urls.append(url)
                    if url != batch_urls[-1]:
                        time.sleep(delay)
                # 批次处理完成后立即合并
                if batch_results:
                    updated_count, added_count = data_manager.update_data(batch_results, backup=False)
                    logger.info(f"批次 {batch_idx} 数据更新完成: 更新 {updated_count} 条，新增 {added_count} 条")
                all_results.extend(batch_results)
                # 保存进度
                progress_manager.save_progress(task_id, urls, completed_urls, failed_urls)
                if batch_idx < len(batches):
                    time.sleep(delay)
    except KeyboardInterrupt:
        logger.info("用户中断爬取，进度已保存")
        return
    except Exception as e:
        logger.error(f"爬虫运行失败: {e}")
        return

    # 清理旧备份
    data_manager.clean_old_backups()
    logger.info(f"任务完成: 成功 {len(completed_urls)}, 失败 {len(failed_urls)}, 总计 {len(urls)}")
    if failed_urls:
        logger.warning(f"失败的URL: {failed_urls}")
    progress_manager.clear_progress()

    # 最终保存csv到output_path
    df = data_manager.load_existing_data()
    df.to_csv(output_path, index=False, encoding='utf-8')
    logger.info(f"最终数据已保存到: {output_path}") 
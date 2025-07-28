import os
from crawler_core import run_crawler_and_save_csv
# 云函数环境推荐用 tcb-python-sdk
from tcb import TcbClient

def main_handler(event, context):
    # 1. 运行爬虫，生成 /tmp/podcast_data.csv
    output_path = '/tmp/podcast_data.csv'
    run_crawler_and_save_csv(output_path)

    # 2. 上传到静态托管
    env_id = os.environ.get('SCF_NAMESPACE') or os.environ.get('TENCENTCLOUD_ENV')
    client = TcbClient(env_id=env_id)
    client.upload_file(
        cloud_path='podcast_data.csv',
        file_path=output_path
    )
    return {"msg": "success"} 
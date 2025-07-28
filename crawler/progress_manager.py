import os
import json

class ProgressManager:
    def __init__(self, progress_file='progress.json'):
        self.progress_file = progress_file
        self.progress = self._load_progress()

    def _load_progress(self):
        if os.path.exists(self.progress_file):
            with open(self.progress_file, 'r', encoding='utf-8') as f:
                try:
                    return json.load(f)
                except Exception:
                    return {}
        return {}

    def save_progress(self, task_id, all_urls, completed_urls, failed_urls):
        self.progress = {
            'task_id': task_id,
            'all_urls': all_urls,
            'completed_urls': completed_urls,
            'failed_urls': failed_urls
        }
        with open(self.progress_file, 'w', encoding='utf-8') as f:
            json.dump(self.progress, f, ensure_ascii=False, indent=2)

    def get_progress_summary(self):
        if self.progress and self.progress.get('all_urls'):
            return {
                'has_progress': True,
                'completed': len(self.progress.get('completed_urls', [])),
                'total': len(self.progress.get('all_urls', []))
            }
        return {'has_progress': False}

    def get_remaining_urls(self):
        if not self.progress or not self.progress.get('all_urls'):
            return []
        all_urls = set(self.progress['all_urls'])
        completed = set(self.progress.get('completed_urls', []))
        failed = set(self.progress.get('failed_urls', []))
        return list(all_urls - completed - failed)

    def clear_progress(self):
        self.progress = {}
        if os.path.exists(self.progress_file):
            os.remove(self.progress_file)

class BatchProcessor:
    def __init__(self, batch_size):
        self.batch_size = batch_size

    def split_into_batches(self, items):
        return [items[i:i+self.batch_size] for i in range(0, len(items), self.batch_size)] 
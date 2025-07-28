#!/bin/bash
# 自动化管理脚本

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
UPDATE_SCRIPT="$SCRIPT_DIR/update_and_upload.sh"
LOG_FILE="$SCRIPT_DIR/update_log.txt"

show_help() {
    echo "🎛️  自动化管理脚本"
    echo ""
    echo "用法: $0 [命令]"
    echo ""
    echo "命令:"
    echo "  start     - 设置定时任务（每天凌晨2点执行）"
    echo "  stop      - 停止定时任务"
    echo "  status    - 查看定时任务状态"
    echo "  test      - 测试自动化脚本"
    echo "  run       - 立即执行一次更新"
    echo "  logs      - 查看日志"
    echo "  help      - 显示此帮助信息"
    echo ""
    echo "示例:"
    echo "  $0 start    # 启动自动化"
    echo "  $0 status   # 查看状态"
    echo "  $0 logs     # 查看日志"
}

check_status() {
    echo "📋 当前定时任务状态："
    crontab -l 2>/dev/null | grep -q "update_and_upload.sh"
    if [ $? -eq 0 ]; then
        echo "✅ 定时任务已启用"
        crontab -l | grep "update_and_upload.sh"
    else
        echo "❌ 定时任务未启用"
    fi
    
    echo ""
    echo "📝 日志文件状态："
    if [ -f "$LOG_FILE" ]; then
        echo "✅ 日志文件存在"
        echo "📊 最近5条日志："
        tail -5 "$LOG_FILE" 2>/dev/null || echo "  暂无日志"
    else
        echo "❌ 日志文件不存在"
    fi
}

start_automation() {
    echo "🚀 启动自动化..."
    ./setup_cron.sh
}

stop_automation() {
    echo "🛑 停止自动化..."
    
    # 创建临时crontab文件
    TEMP_CRON=$(mktemp)
    
    # 导出当前的crontab
    crontab -l > "$TEMP_CRON" 2>/dev/null || true
    
    # 删除相关任务
    sed -i '' '/update_and_upload.sh/d' "$TEMP_CRON"
    
    # 安装新的crontab
    crontab "$TEMP_CRON"
    
    # 清理临时文件
    rm "$TEMP_CRON"
    
    echo "✅ 定时任务已停止"
}

run_now() {
    echo "⚡ 立即执行更新..."
    ./update_and_upload.sh
}

show_logs() {
    if [ -f "$LOG_FILE" ]; then
        echo "📝 日志文件内容："
        cat "$LOG_FILE"
    else
        echo "❌ 日志文件不存在"
    fi
}

# 主逻辑
case "${1:-help}" in
    start)
        start_automation
        ;;
    stop)
        stop_automation
        ;;
    status)
        check_status
        ;;
    test)
        ./test_automation.sh
        ;;
    run)
        run_now
        ;;
    logs)
        show_logs
        ;;
    help|*)
        show_help
        ;;
esac 
#!/bin/bash
# LaunchAgent管理脚本

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LAUNCH_AGENT_NAME="com.podcast.crawler"
LAUNCH_AGENT_FILE="$HOME/Library/LaunchAgents/$LAUNCH_AGENT_NAME.plist"

show_help() {
    echo "🎛️  LaunchAgent管理脚本"
    echo ""
    echo "用法: $0 [命令]"
    echo ""
    echo "命令:"
    echo "  setup     - 设置开机自启动 (LaunchAgent)"
    echo "  start     - 启动服务"
    echo "  stop      - 停止服务"
    echo "  status    - 查看服务状态"
    echo "  remove    - 移除开机自启动"
    echo "  logs      - 查看日志"
    echo "  help      - 显示此帮助信息"
    echo ""
    echo "示例:"
    echo "  $0 setup   # 设置开机自启动"
    echo "  $0 status  # 查看状态"
    echo "  $0 logs    # 查看日志"
}

setup_launchd() {
    echo "🚀 设置开机自启动..."
    ./setup_launchd.sh
}

start_service() {
    echo "▶️  启动服务..."
    if [ -f "$LAUNCH_AGENT_FILE" ]; then
        launchctl load "$LAUNCH_AGENT_FILE"
        echo "✅ 服务已启动"
    else
        echo "❌ LaunchAgent文件不存在，请先运行 setup"
    fi
}

stop_service() {
    echo "⏹️  停止服务..."
    launchctl unload "$LAUNCH_AGENT_FILE" 2>/dev/null || true
    echo "✅ 服务已停止"
}

check_status() {
    echo "📋 服务状态："
    
    # 检查LaunchAgent文件
    if [ -f "$LAUNCH_AGENT_FILE" ]; then
        echo "✅ LaunchAgent文件存在"
    else
        echo "❌ LaunchAgent文件不存在"
    fi
    
    # 检查服务状态
    if launchctl list | grep -q "$LAUNCH_AGENT_NAME"; then
        echo "✅ 服务正在运行"
        launchctl list | grep "$LAUNCH_AGENT_NAME"
    else
        echo "❌ 服务未运行"
    fi
    
    # 检查日志文件
    echo ""
    echo "📝 日志文件状态："
    if [ -f "$SCRIPT_DIR/launchd.log" ]; then
        echo "✅ 标准日志存在"
        echo "📊 最近5条日志："
        tail -5 "$SCRIPT_DIR/launchd.log" 2>/dev/null || echo "  暂无日志"
    else
        echo "❌ 标准日志不存在"
    fi
    
    if [ -f "$SCRIPT_DIR/launchd_error.log" ]; then
        echo "⚠️  错误日志存在"
        echo "📊 最近5条错误："
        tail -5 "$SCRIPT_DIR/launchd_error.log" 2>/dev/null || echo "  暂无错误"
    fi
}

remove_launchd() {
    echo "🗑️  移除开机自启动..."
    
    # 停止服务
    launchctl unload "$LAUNCH_AGENT_FILE" 2>/dev/null || true
    
    # 删除配置文件
    if [ -f "$LAUNCH_AGENT_FILE" ]; then
        rm "$LAUNCH_AGENT_FILE"
        echo "✅ LaunchAgent文件已删除"
    fi
    
    echo "✅ 开机自启动已移除"
}

show_logs() {
    echo "📝 日志文件内容："
    
    if [ -f "$SCRIPT_DIR/launchd.log" ]; then
        echo "=== 标准日志 ==="
        cat "$SCRIPT_DIR/launchd.log"
    else
        echo "❌ 标准日志文件不存在"
    fi
    
    if [ -f "$SCRIPT_DIR/launchd_error.log" ]; then
        echo ""
        echo "=== 错误日志 ==="
        cat "$SCRIPT_DIR/launchd_error.log"
    else
        echo "❌ 错误日志文件不存在"
    fi
}

# 主逻辑
case "${1:-help}" in
    setup)
        setup_launchd
        ;;
    start)
        start_service
        ;;
    stop)
        stop_service
        ;;
    status)
        check_status
        ;;
    remove)
        remove_launchd
        ;;
    logs)
        show_logs
        ;;
    help|*)
        show_help
        ;;
esac 
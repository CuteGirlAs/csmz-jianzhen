@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ========================================================
echo   鉴真台 · 长沙民政校园防骗查谣与 AI 作品打标工具
echo   正在启动本地安全后台 (内置 DeepSeek 接口与防滥用限流)...
echo ========================================================
start "" "http://localhost:3000"
node server.mjs
pause

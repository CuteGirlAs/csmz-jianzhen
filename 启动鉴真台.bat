@echo off
chcp 65001 >nul
title 鉴真台 · 校园防骗查谣与骗术案卷库
echo.
echo   正在启动鉴真台本地服务（内置本地规则引擎、校本 RAG 与双引擎核验）...
echo   启动后请打开浏览器访问：http://localhost:3000
echo.
start "" http://localhost:3000
node "%~dp0server.mjs"
pause

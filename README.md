# 鉴真台 —— 高校涉网风险核验与反诈案卷实训系统

> 长沙民政职业技术学院第六届大学生网络文化节 · **数智新技艺**赛道参赛作品  
> 定位：**高校反诈学习与核验实训工具**（不作“是否诈骗”定性判决，聚焦可疑特征拆解与官方核实引导）

---

## 核心功能

1. **涉网消息核验（文字 / 截图 OCR）**
   - 粘贴群通知、兼职话术或陌生链接，结合**本地校本反诈 RAG 知识库**与大模型快速拆解可疑特征、生成可复制的群内提醒话术。
   - 支持直接上传/粘贴截图，浏览器端基于 WebAssembly 本地 OCR 识别文字（**图片不上传服务器**）；发往大模型前自动触发正则隐私脱敏（手机号 / 身份证 / 银行卡打码）。
2. **真实骗术案卷库**
   - 内置 **20 份**高校与家庭高频涉网风险案卷，每次随机抽取 6 份展示，支持换一批与一键送入核验台复查。
3. **长辈防骗卡与慢速语音播报**
   - 将防骗要点转译为 3 句大白话，支持一键生成大字防骗海报图，并支持后端云端神经语音（`edge-tts`）与浏览器本地语音双通道慢速朗读。
4. **反诈眼力实训测试与分级证书**
   - 内置 **50 道**真假通知辨析题库，每次随机抽取 5 题，完成后按正确率动态签发 4 档电子实训证书。

---

## 快速启动（如何接入你自己的 API）

本项目为**零第三方 npm 依赖**的原生 Node.js 应用（需 Node.js 18+）。

### 1. 克隆并启动（开箱即用，无需 API Key）
```bash
git clone https://github.com/CuteGirlAs/csmz-jianzhen.git
cd csmz-jianzhen
node server.mjs
```
浏览器访问 `http://localhost:3000` 即可使用。未配置 API Key 时，系统会自动运行在**本地规则与知识库模式**，所有模块均可正常体验。

### 2. 接入你自己的 DeepSeek（或任意 OpenAI 兼容）API
复制环境变量模板并填入你自己的密钥：
```bash
cp .env.example .env
```
编辑 `.env` 文件：
```env
DEEPSEEK_API_KEY=sk-替换为你自己的API密钥
DEEPSEEK_API_URL=https://api.deepseek.com/chat/completions
DEEPSEEK_MODEL=deepseek-chat
```
保存后重新运行 `node server.mjs` 即可启用 AI 深度拆解。

> 密钥仅保存在服务端 `.env` 中（已由 `.gitignore` 屏蔽），前端不可见；同时内置单 IP 限流、输入字数限制、结果缓存与可选访问口令（`ACCESS_PIN`）。

---

## 目录结构

```text
csmz-jianzhen/
├── index.html             # 项目展示首页
├── workbench.html         # 鉴真台核心工作台（PC + 移动端自适应）
├── workbench.css          # 样式系统
├── workbench-app.js       # 前端交互、OCR、测试与海报/证书生成
├── data-bank.js           # 20 份案卷库与 50 道实训题库
├── knowledge-base.json    # 校本反诈 RAG 知识库
├── server.mjs             # 零依赖 Node 后端（AI 代理、脱敏、RAG、限流、云端 TTS）
├── .env.example           # 环境变量配置模板
├── vendor/                # 自托管字体与离线 OCR 资源（无外网依赖）
└── docs/deploy-centos.md  # Linux / Nginx 生产部署指南
```

---

## 生产部署

如需部署到 Linux 服务器（含 Nginx 反向代理、`systemd` 守护及云端 `edge-tts` 语音支持），请参考 [`docs/deploy-centos.md`](./docs/deploy-centos.md)。

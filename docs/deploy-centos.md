# 《鉴真台》CentOS 部署手册

> 目标：把 `D:\Antigravity\csmz-jianzhen` 整个目录放到一台 CentOS 服务器上跑起来，**包含本地截图 OCR**。
> 全站零 npm 依赖，服务器不需要装 tesseract、不需要 GPU、不做任何图像计算。

---

## 一、要传哪些文件（一个都不能少）

```
csmz-jianzhen/
├── index.html
├── workbench.html
├── workbench.css
├── workbench-app.js
├── server.mjs
├── knowledge-base.json      ← ★ 本地静态反诈知识库（RAG 召回必需）
├── favicon.svg
├── share.jpg                （可选，分享图）
├── .env                     ← 在服务器上新建/上传，填 DEEPSEEK_API_KEY
├── vendor/fonts/            ← ★ 字体（自托管，不再依赖 Google）共 212 KB
│   ├── fonts.css
│   ├── manrope-{400,500,600,700,800}-latin.woff2
│   └── jetbrains-mono-{400,500,600}-latin.woff2
└── vendor/ocr/              ← ★ 截图 OCR 必需，共 9.0 MB / 6 个文件
    ├── tesseract.min.js                       62,961
    ├── worker.min.js                         111,307
    ├── tesseract-core-simd-lstm.wasm.js    3,954,569
    ├── tesseract-core-simd-lstm.wasm       2,871,377
    └── lang/
        ├── chi_sim.traineddata             2,469,156
        └── chi_sim.traineddata.gz          1,730,158   ← ★ 必须保留，worker 默认请求 .gz
```

`assets/`（1 千多个素材文件）是设计阶段的素材库，首页并未引用，**可以不传**（省 200MB+）。
`docs/`、`.taste-skill/` 也不用传到服务器。

---

## 二、Node 与启动

```bash
# Node 18+ 即可（本项目零依赖，无需 npm install）
curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
dnf install -y nodejs        # CentOS 7 用 yum，但 7 已 EOL，建议 CentOS Stream 8/9

# 目录
mkdir -p /opt/jianzhen && cd /opt/jianzhen
# 上传上面「一」里的文件

# .env（密钥只在服务端，下发不到前端）
cat > .env <<'EOF'
PORT=3000
DEEPSEEK_API_KEY=sk-你的密钥
DEEPSEEK_API_URL=https://api.deepseek.com/chat/completions
DEEPSEEK_MODEL=deepseek-chat
MAX_INPUT_CHARS=800
RATE_LIMIT_PER_MIN=10
RATE_LIMIT_PER_DAY=60
CACHE_TTL_MINUTES=1440
EOF

# 试跑
node server.mjs
curl -s http://127.0.0.1:3000/api/status
```

### systemd（别用 `node server.mjs &`）

```ini
# /etc/systemd/system/jianzhen.service
[Unit]
Description=JianZhen (鉴真台)
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/jianzhen
ExecStart=/usr/bin/node server.mjs
Restart=always
RestartSec=3
User=www-data
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

```bash
systemctl daemon-reload && systemctl enable --now jianzhen
systemctl status jianzhen
```

---

## 三、Nginx 反代 + 三条关键配置

```nginx
server {
    listen 80;
    server_name your.domain.or.ip;
    # 如果放在子路径（如 /jianzhen/），务必把前端里的 vendor 相对路径与这里的 location 对齐

    # ① .wasm 必须声明 MIME —— 老版本 nginx 的 mime.types 里没有
    types {
        application/wasm wasm;
    }

    # ② 压缩与缓存：OCR 资源体积大，必须强缓存
    gzip on;
    gzip_min_length 1024;
    gzip_types application/wasm application/javascript text/css application/json application/octet-stream;

    location /vendor/ocr/ {
        expires 30d;
        add_header Cache-Control "public, max-age=2592000, immutable";
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_read_timeout 120s;   # 大模型偶发慢响应，别用默认 60s
    }
}
```

> ⚠️ **两条会直接导致 OCR 挂掉的坑**
> 1. `application/wasm` 没配 → 浏览器拒绝实例化 wasm；
> 2. `vendor/ocr/lang/chi_sim.traineddata.gz` 没上传 → 控制台报 `Network error while fetching ... .traineddata.gz`，页面提示“识别不可用”（功能降级但不会崩）。
>
> 前端三条路径（`workerPath / corePath / langPath`）已写死为相对路径 `vendor/ocr/...`，**不要改成 CDN**：服务器若在校内网且访客无外网，默认 CDN 地址会直接失败。

---

## 四、部署后自检清单

```bash
# 1. 静态资源都能取到、MIME 正确
for u in tesseract.min.js worker.min.js tesseract-core-simd-lstm.wasm \
         tesseract-core-simd-lstm.wasm.js lang/chi_sim.traineddata lang/chi_sim.traineddata.gz; do
  curl -sI "http://127.0.0.1:3000/vendor/ocr/$u" | head -2
done

# 2. 后端与密钥
curl -s http://127.0.0.1:3000/api/status
# 期望：{"ok":true,"aiReady":true,...}

# 3. 浏览器实测
# 打开 http://你的地址/workbench.html#verify
#   → 左侧应出现「懒得打字？拖一张截图进来」虚线框
#   → 拖一张短信截图进去，应显示「正在认字… xx%」→「认出来了（识别置信度 xx%）」
#   → 文字自动填进输入框并自动开始核验
```

如果 OCR 入口**不显示**：说明浏览器不支持 WebAssembly SIMD（2019 年前的浏览器）。这是设计好的降级——不会报错，用户手打文字照常能用。

---

## 五、常见问题

| 现象 | 原因 | 处理 |
|---|---|---|
| 控制台 `Response code: 404` 且路径含 `.traineddata.gz` | 只传了 `.traineddata`，没传 `.gz` | 补传 `chi_sim.traineddata.gz` |
| `Failed to execute 'compile' ... application/wasm` | nginx 未声明 wasm 类型 | 加第一节的 `types { application/wasm wasm; }` |
| OCR 一直卡在「正在加载中文字库…」 | 字库文件 404 或被反代改写了 content-type | `curl -I` 核对返回 200 + `application/gzip` |
| 页面字体变成了系统默认字体 | `vendor/fonts/` 没传，或 `fonts.css` 404 | `curl -I http://127.0.0.1:3000/vendor/fonts/fonts.css` 应为 200；并确认 `expires 30d` |
| 页面能开但 AI 分析一直本地模式 | `.env` 里密钥没填或服务器无外网 | 看 `journalctl -u jianzhen -n 50` |
| 访问慢 | 首次要下 9MB OCR 资源 | 确认 `/vendor/ocr/` 的 `expires 30d` 生效，第二次访问应为缓存命中 |
